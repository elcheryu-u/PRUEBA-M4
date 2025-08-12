import { apiFetch } from "./api";

document.getElementById('uploadBtn').addEventListener('click', async () => {
    const file = document.getElementById('csvFile').files[0];

    if (!file) return alert('No file');

    const formData = new FormData();
    formData.append('file', file);

    try {
        await fetch('http://localhost:3000/api/csv/upload', {
            method: 'POST',
            body: formData,
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}`}
        });
        alert('Uploaded');
    } catch (err) {
        alert(err.message);
    }
});