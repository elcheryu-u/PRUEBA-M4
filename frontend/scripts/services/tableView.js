import { apiFetch } from "../api";

export default async function tableViewCallback() {
    const params = new URLSearchParams(window.location.search);
    /** @type {String} */
    const tableName = params.get('name');

    if (!tableName) window.navigate('/');

    const tableTitle = document.querySelectorAll('.entity-name');
    
    tableTitle.forEach(element => {
        element.textContent = tableName;
    })

    const tableHead = document.getElementById('tableHead');
    const tableBody = document.getElementById('tableBody');
    const crudForm = document.getElementById('crudForm');
    const createBtn = document.getElementById('createBtn');
    const uploadBtn = document.getElementById('uploadBtn');

    let currentEntity = tableName;
    let schema = [];
    let editingId = null;

    const loadSchema = async (table) => {
        try {
            schema = await apiFetch(`/entities/${table}/schema`);
        } catch (err) {
            console.error('Error loading schema:', err);
            alert('Error al cargar el esquema de la tabla');
        }
    };

    const renderTable = (data) => {
        tableHead.innerHTML = '<tr>' + schema.map(field => `<th>${field.name}</th>`).join('') + '<th>Acciones</th></tr>';

        console.log(schema)

        tableBody.innerHTML = data.map(item => {
            const cells = schema.map(field => `<td>${item[field.name] || ''}</td>`).join('');
            return `<tr>${cells}<td><button data-field="${schema[0].name}"  data-action="edit" data-id="${item[schema[0].name]}">Editar</button> <button data-action="delete" data-field="${schema[0].name}" data-id="${item[schema[0].name]}">Eliminar</button></td></tr>`;
        }).join('');
    };

    const renderForm = (data = {}) => {
        crudForm.innerHTML = schema.filter(field => field.key !== 'PRI').map(field => `
            <label>${field.name}: <input name="${field.name}" value="${data[field.name] || ''}" type="${field.type.includes('int') ? 'number' : 'text'}"></label>
        `).join('') + `<button type="submit">${editingId ? 'Actualizar' : 'Crear'}</button> <button type="button" id="cancelEdit">Cancelar</button>`;
    };

    const loadData = async () => {
        if (!currentEntity) return;
        try {
            const data = await apiFetch(`/entities/${currentEntity}`);
            renderTable(data);
        } catch (err) {
            alert('Error al cargar datos: ' + err.message);
        }
    };

    if (currentEntity) {
        await loadSchema(currentEntity);
        loadData();
    } else {
        tableHead.innerHTML = '';
        tableBody.innerHTML = '';
        crudForm.innerHTML = '';
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formData = Object.fromEntries(new FormData(crudForm));
        try {
            if (editingId) {
                await apiFetch(`/entities/${currentEntity}/${editingId}/${schema[0].name}`, { method: 'PUT', body: JSON.stringify(formData) });
            } else {
                await apiFetch(`/entities/${currentEntity}`, { method: 'POST', body: JSON.stringify(formData) });
            }
            editingId = null;
            renderForm();
            loadData();
        } catch (err) {
            alert('Error al guardar: ' + err.message);
        }
    };

    const handleAction = async (e) => {
        console.log(e.target.dataset)
        if (e.target.dataset.action === 'edit') {
            editingId = e.target.dataset.id;
            const item = await apiFetch(`/entities/${currentEntity}/${editingId}/${e.target.dataset.field}`);
            renderForm(item);
        } else if (e.target.dataset.action === 'delete') {
            if (confirm('¿Eliminar?')) {
                await apiFetch(`/entities/${currentEntity}/${e.target.dataset.id}/${e.target.dataset.field}`, { method: 'DELETE' });
                loadData();
            }
        }
    };

    crudForm.addEventListener('submit', handleSubmit);

    createBtn.addEventListener('click', () => {
        if (!currentEntity) return alert('Por favor, selecciona una entidad primero');
        editingId = null;
        renderForm();
    });

    document.addEventListener('click', (e) => {
        if (e.target.id === 'cancelEdit') {
            editingId = null;
            renderForm();
        }
        if (e.target.dataset.action) handleAction(e);
    });

    uploadBtn.addEventListener('click', async () => {
        if (!currentEntity) {
            alert('Por favor, selecciona una entidad primero');
            return;
        }
        const file = document.getElementById('csvFile').files[0];
        if (!file) {
            alert('Por favor, selecciona un archivo CSV');
            return;
        }
        console.log('Uploading CSV to:', `http://localhost:3000/api/csv/${currentEntity}`);
        uploadBtn.disabled = true;
        const formData = new FormData();
        formData.append('file', file);
        try {
            const response = await fetch(`http://localhost:3000/api/csv/${currentEntity}`, {
                method: 'POST',
                body: formData,
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            const result = await response.json();
            if (!response.ok) {
                if (response.status === 401) {
                    localStorage.removeItem('token');
                    window.navigate('/login');
                    throw new Error('Sesión expirada. Por favor, inicia sesión nuevamente.');
                }
                throw new Error(result.error || 'Error al subir el CSV');
            }
            alert(result.message);
            loadData();
        } catch (err) {
            console.error('Upload error:', err);
            alert('Error al subir el CSV: ' + err.message);
        } finally {
            uploadBtn.disabled = false;
        }
    });
}