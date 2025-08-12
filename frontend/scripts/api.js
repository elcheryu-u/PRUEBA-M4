const API_URL = 'http://localhost:3000/api';

const apiFetch = async (endpoint, options = {}) => {
    const headers = {
        'Content-Type': 'application/json',
    };
    const response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem('token');
            window.navigate('/login');
            throw new Error('Sesión expirada. Por favor, inicia sesión nuevamente.');
        }
        throw new Error('API error: ' + (await response.text()));
    };
    return response.json();
};

export { apiFetch };