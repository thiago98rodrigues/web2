const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const TOKEN_STORAGE_KEY = 'taskflow_token';

function getToken() {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY);
}

function setToken(token) {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
}

function clearToken() {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
}

async function apiFetch(path, options = {}) {
    const token = getToken();
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    let response;
    try {
        response = await fetch(`${API_URL}${path}`, {
            ...options,
            headers,
        });
    } catch {
        throw new Error('Não foi possível conectar ao servidor. Verifique se a API está ativa.');
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        if (response.status === 401 && token && !path.startsWith('/auth/login')) {
            clearToken();
        }
        const error = new Error(data.error || 'Erro ao comunicar com o servidor.');
        error.status = response.status;
        throw error;
    }

    return data;
}

// Autenticação
async function registerUser({ name, email, password }) {
    return apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
    });
}

async function loginUser({ email, password }) {
    const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });

    if (data.token) {
        setToken(data.token);
    }

    return data;
}

async function getCurrentUser() {
    return apiFetch('/auth/me', { method: 'GET' });
}

function logoutUser() {
    clearToken();
}

// Tarefas
async function getTasks() {
    return apiFetch('/tasks', { method: 'GET' });
}

async function getTaskById(taskId) {
    return apiFetch(`/tasks/${taskId}`, { method: 'GET' });
}

async function createTask(payload) {
    return apiFetch('/tasks', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

async function updateTask(taskId, payload) {
    return apiFetch(`/tasks/${taskId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
}

async function deleteTask(taskId) {
    return apiFetch(`/tasks/${taskId}`, { method: 'DELETE' });
}

// Subtarefas
async function addSubtask(taskId, payload) {
    return apiFetch(`/tasks/${taskId}/subtasks`, {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

async function updateSubtask(taskId, subtaskId, payload) {
    return apiFetch(`/tasks/${taskId}/subtasks/${subtaskId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
}

async function deleteSubtask(taskId, subtaskId) {
    return apiFetch(`/tasks/${taskId}/subtasks/${subtaskId}`, {
        method: 'DELETE',
    });
}

export {
    API_URL,
    getToken,
    setToken,
    clearToken,
    registerUser,
    loginUser,
    getCurrentUser,
    logoutUser,
    getTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask,
    addSubtask,
    updateSubtask,
    deleteSubtask,
};
