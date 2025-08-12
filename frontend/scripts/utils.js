import { apiFetch } from "./api";

export const createElement = (tag, text) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    return el;
};

export const getAllTables = async () => {
    const response = await apiFetch('/queries/getTables', {
        method: 'POST',
    });

    /** @type {Array} */
    const res = response.results;

    let tables = [];

    for (const table of res) {
        tables.push(Object.values(table)[0])
    }

    return tables;
}

export const loadAllTables = async () => { 
    try {
        const response = await getAllTables();

        const tablesList = document.getElementById('tables-list');

        // Reset table
        tablesList.innerHTML = '';

        response.forEach((table) => {
            const li = createElement('li');
            /** @type { HTMLAnchorElement } */
            const a = createElement('a', table);

            a.href = `/table?name=${table.toLowerCase().trim()}`

            li.appendChild(a);
            tablesList.appendChild(li);
        });
    } catch (err) {
        console.error(err)
    }
}