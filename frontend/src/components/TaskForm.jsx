import { useState } from 'react';

function TaskForm({ initialTask = null, onSubmit, onCancel, submitting }) {
    const [title, setTitle] = useState(initialTask?.title || '');
    const [description, setDescription] = useState(initialTask?.description || '');
    const [priority, setPriority] = useState(initialTask?.priority || 'MEDIUM');
    const [status, setStatus] = useState(initialTask?.status || 'PENDING');
    const [dueDate, setDueDate] = useState(
        initialTask?.dueDate ? initialTask.dueDate.slice(0, 10) : ''
    );
    const [validationError, setValidationError] = useState('');

    const isEditing = Boolean(initialTask);

    async function handleSubmit(event) {
        event.preventDefault();
        if (!title.trim()) {
            setValidationError('O título da tarefa é obrigatório.');
            return;
        }

        setValidationError('');

        const payload = {
            title: title.trim(),
            description: description.trim(),
            priority,
            status,
            dueDate: dueDate || null,
        };

        const saved = await onSubmit(payload);
        if (saved && !isEditing) {
            setTitle('');
            setDescription('');
            setPriority('MEDIUM');
            setStatus('PENDING');
            setDueDate('');
        }
    }

    return (
        <div className="card shadow-sm mb-4">
            <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h4 className="h5 mb-0">
                        {isEditing ? 'Editar tarefa' : 'Nova tarefa'}
                    </h4>
                    {isEditing && onCancel && (
                        <button
                            type="button"
                            className="btn btn-outline-secondary btn-sm"
                            onClick={onCancel}
                        >
                            Cancelar edição
                        </button>
                    )}
                </div>

                {validationError && (
                    <div className="alert alert-danger py-2">{validationError}</div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="row g-3">
                        <div className="col-md-6">
                            <label htmlFor="task-title" className="form-label">
                                Título *
                            </label>
                            <input
                                id="task-title"
                                type="text"
                                className="form-control"
                                placeholder="Ex.: Estudar React e Express"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                            />
                        </div>

                        <div className="col-md-2">
                            <label htmlFor="task-priority" className="form-label">
                                Prioridade *
                            </label>
                            <select
                                id="task-priority"
                                className="form-select"
                                value={priority}
                                onChange={(e) => setPriority(e.target.value)}
                                required
                            >
                                <option value="LOW">Baixa</option>
                                <option value="MEDIUM">Média</option>
                                <option value="HIGH">Alta</option>
                            </select>
                        </div>

                        <div className="col-md-2">
                            <label htmlFor="task-status" className="form-label">
                                Status *
                            </label>
                            <select
                                id="task-status"
                                className="form-select"
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                required
                            >
                                <option value="PENDING">Pendente</option>
                                <option value="IN_PROGRESS">Em andamento</option>
                                <option value="COMPLETED">Concluída</option>
                            </select>
                        </div>

                        <div className="col-md-2">
                            <label htmlFor="task-due-date" className="form-label">
                                Vencimento
                            </label>
                            <input
                                id="task-due-date"
                                type="date"
                                className="form-control"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                            />
                        </div>

                        <div className="col-12">
                            <label htmlFor="task-description" className="form-label">
                                Descrição
                            </label>
                            <textarea
                                id="task-description"
                                className="form-control"
                                rows="2"
                                placeholder="Detalhes opcionais sobre a tarefa"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="mt-3 d-flex gap-2">
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={submitting}
                        >
                            {submitting
                                ? 'Salvando...'
                                : isEditing
                                  ? 'Salvar alterações'
                                  : 'Criar tarefa'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default TaskForm;
