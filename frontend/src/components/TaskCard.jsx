import { Link } from 'react-router';
import {
    PRIORITY_META,
    STATUS_META,
    formatDateBr,
    getSubtaskProgress,
} from '../utils/taskLabels';

function TaskCard({ task, onEdit, onDelete, deletingId }) {
    const priorityInfo = PRIORITY_META[task.priority] || PRIORITY_META.MEDIUM;
    const statusInfo = STATUS_META[task.status] || STATUS_META.PENDING;
    const dueDateLabel = formatDateBr(task.dueDate);
    const { total, completed, percent } = getSubtaskProgress(task.subtasks);

    return (
        <div className="card shadow-sm h-100">
            <div className="card-body d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <h5 className="card-title mb-0">{task.title}</h5>
                    <span className={`badge ${priorityInfo.badgeClass}`}>
                        {priorityInfo.label}
                    </span>
                </div>

                <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                    <span className={`badge ${statusInfo.badgeClass}`}>
                        {statusInfo.label}
                    </span>
                    {dueDateLabel && (
                        <span className="text-muted small">
                            Vencimento: {dueDateLabel}
                        </span>
                    )}
                </div>

                {task.description && (
                    <p className="card-text text-muted small mb-3">
                        {task.description}
                    </p>
                )}

                <div className="mt-auto">
                    <div className="mb-3">
                        {total > 0 ? (
                            <>
                                <div className="d-flex justify-content-between small text-muted mb-1">
                                    <span>Subtarefas</span>
                                    <span>
                                        {completed}/{total} concluídas
                                    </span>
                                </div>
                                <div className="progress" style={{ height: '6px' }}>
                                    <div
                                        className="progress-bar bg-success"
                                        role="progressbar"
                                        style={{ width: `${percent}%` }}
                                        aria-valuenow={percent}
                                        aria-valuemin="0"
                                        aria-valuemax="100"
                                    />
                                </div>
                            </>
                        ) : (
                            <span className="text-muted small">Sem subtarefas</span>
                        )}
                    </div>

                    <div className="d-flex flex-wrap gap-2">
                        <Link
                            to={`/tasks/${task._id}`}
                            className="btn btn-outline-primary btn-sm"
                        >
                            Subtarefas
                        </Link>
                        <button
                            type="button"
                            className="btn btn-outline-secondary btn-sm"
                            onClick={() => onEdit(task)}
                        >
                            Editar
                        </button>
                        <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            disabled={deletingId === task._id}
                            onClick={() => onDelete(task)}
                        >
                            {deletingId === task._id ? 'Excluindo...' : 'Excluir'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default TaskCard;
