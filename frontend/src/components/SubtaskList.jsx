import { useState } from 'react';
import { addSubtask, deleteSubtask, updateSubtask } from '../services/api';
import { getSubtaskProgress } from '../utils/taskLabels';

function SubtaskList({ taskId, subtasks = [], onSubtasksChange, onAuthError }) {
    const [newTitle, setNewTitle] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editingTitle, setEditingTitle] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [busyId, setBusyId] = useState(null);
    const [error, setError] = useState('');

    const { total, completed, percent } = getSubtaskProgress(subtasks);

    function handleApiError(err) {
        if (err.status === 401 && onAuthError) {
            onAuthError();
            return;
        }
        setError(err.message);
    }

    async function handleAdd(event) {
        event.preventDefault();
        if (!newTitle.trim()) {
            setError('Informe o título da subtarefa.');
            return;
        }

        setError('');
        setSubmitting(true);

        try {
            const created = await addSubtask(taskId, { title: newTitle.trim() });
            onSubtasksChange([...subtasks, created]);
            setNewTitle('');
        } catch (err) {
            handleApiError(err);
        } finally {
            setSubmitting(false);
        }
    }

    async function handleToggleStatus(subtask) {
        const nextStatus = subtask.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
        setError('');
        setBusyId(subtask.id);

        try {
            const updated = await updateSubtask(taskId, subtask.id, { status: nextStatus });
            onSubtasksChange(
                subtasks.map((item) => (item.id === subtask.id ? updated : item))
            );
        } catch (err) {
            handleApiError(err);
        } finally {
            setBusyId(null);
        }
    }

    function startEditing(subtask) {
        setError('');
        setEditingId(subtask.id);
        setEditingTitle(subtask.title);
    }

    function cancelEditing() {
        setEditingId(null);
        setEditingTitle('');
    }

    async function handleSaveTitle(subtaskId) {
        if (!editingTitle.trim()) {
            setError('O título da subtarefa é obrigatório.');
            return;
        }

        setError('');
        setBusyId(subtaskId);

        try {
            const updated = await updateSubtask(taskId, subtaskId, {
                title: editingTitle.trim(),
            });
            onSubtasksChange(
                subtasks.map((item) => (item.id === subtaskId ? updated : item))
            );
            cancelEditing();
        } catch (err) {
            handleApiError(err);
        } finally {
            setBusyId(null);
        }
    }

    async function handleDelete(subtask) {
        if (!window.confirm(`Deseja excluir a subtarefa "${subtask.title}"?`)) {
            return;
        }

        setError('');
        setBusyId(subtask.id);

        try {
            await deleteSubtask(taskId, subtask.id);
            onSubtasksChange(subtasks.filter((item) => item.id !== subtask.id));
        } catch (err) {
            handleApiError(err);
        } finally {
            setBusyId(null);
        }
    }

    return (
        <div className="card shadow-sm">
            <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-2">
                    <h4 className="h5 mb-0">Subtarefas</h4>
                    <span className="text-muted small">
                        {completed} de {total} concluídas ({percent}%)
                    </span>
                </div>

                {total > 0 && (
                    <div className="progress mb-3" style={{ height: '8px' }}>
                        <div
                            className="progress-bar bg-success"
                            role="progressbar"
                            style={{ width: `${percent}%` }}
                            aria-valuenow={percent}
                            aria-valuemin="0"
                            aria-valuemax="100"
                        />
                    </div>
                )}

                {error && <div className="alert alert-danger py-2">{error}</div>}

                <form onSubmit={handleAdd} className="mb-3">
                    <label htmlFor="subtask-title" className="form-label">
                        Nova subtarefa
                    </label>
                    <div className="input-group">
                        <input
                            id="subtask-title"
                            type="text"
                            className="form-control"
                            placeholder="Descreva uma etapa da tarefa"
                            value={newTitle}
                            onChange={(e) => setNewTitle(e.target.value)}
                            required
                        />
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={submitting}
                        >
                            {submitting ? 'Adicionando...' : 'Adicionar'}
                        </button>
                    </div>
                </form>

                {subtasks.length === 0 ? (
                    <p className="text-muted mb-0">
                        Nenhuma subtarefa cadastrada para esta tarefa.
                    </p>
                ) : (
                    <ul className="list-group list-group-flush">
                        {subtasks.map((subtask) => {
                            const isCompleted = subtask.status === 'COMPLETED';
                            const isBusy = busyId === subtask.id;
                            const isEditing = editingId === subtask.id;

                            return (
                                <li
                                    key={subtask.id}
                                    className="list-group-item px-0 d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2"
                                >
                                    {isEditing ? (
                                        <div className="d-flex flex-grow-1 gap-2">
                                            <input
                                                type="text"
                                                className="form-control form-control-sm"
                                                value={editingTitle}
                                                onChange={(e) => setEditingTitle(e.target.value)}
                                                aria-label="Editar título da subtarefa"
                                                required
                                            />
                                            <button
                                                type="button"
                                                className="btn btn-success btn-sm"
                                                disabled={isBusy}
                                                onClick={() => handleSaveTitle(subtask.id)}
                                            >
                                                Salvar
                                            </button>
                                            <button
                                                type="button"
                                                className="btn btn-outline-secondary btn-sm"
                                                disabled={isBusy}
                                                onClick={cancelEditing}
                                            >
                                                Cancelar
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="form-check mb-0">
                                                <input
                                                    id={`subtask-${subtask.id}`}
                                                    type="checkbox"
                                                    className="form-check-input"
                                                    checked={isCompleted}
                                                    disabled={isBusy}
                                                    onChange={() => handleToggleStatus(subtask)}
                                                />
                                                <label
                                                    htmlFor={`subtask-${subtask.id}`}
                                                    className={`form-check-label ${
                                                        isCompleted
                                                            ? 'text-decoration-line-through text-muted'
                                                            : ''
                                                    }`}
                                                >
                                                    {subtask.title}
                                                </label>
                                            </div>

                                            <div className="d-flex align-items-center gap-2">
                                                <span
                                                    className={`badge ${
                                                        isCompleted
                                                            ? 'bg-success-subtle text-success-emphasis border border-success-subtle'
                                                            : 'bg-light text-dark border'
                                                    }`}
                                                >
                                                    {isCompleted ? 'Concluída' : 'Pendente'}
                                                </span>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary btn-sm"
                                                    disabled={isBusy}
                                                    onClick={() => startEditing(subtask)}
                                                >
                                                    Editar
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-danger btn-sm"
                                                    disabled={isBusy}
                                                    onClick={() => handleDelete(subtask)}
                                                >
                                                    Excluir
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </div>
    );
}

export default SubtaskList;
