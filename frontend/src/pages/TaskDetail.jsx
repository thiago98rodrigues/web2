import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import Navbar from '../components/Navbar';
import SubtaskList from '../components/SubtaskList';
import TaskForm from '../components/TaskForm';
import {
    getCurrentUser,
    getTaskById,
    logoutUser,
    updateTask,
} from '../services/api';
import { PRIORITY_META, STATUS_META, formatDateBr } from '../utils/taskLabels';

function TaskDetail() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [task, setTask] = useState(null);
    const [showEditForm, setShowEditForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    function handleAuthRedirect() {
        logoutUser();
        navigate('/login', { replace: true });
    }

    useEffect(() => {
        let active = true;

        async function loadDetail() {
            try {
                const [userData, taskData] = await Promise.all([
                    getCurrentUser(),
                    getTaskById(id),
                ]);
                if (active) {
                    setUser(userData);
                    setTask(taskData);
                }
            } catch (err) {
                if (err.status === 401) {
                    logoutUser();
                    navigate('/login', { replace: true });
                    return;
                }
                if (active) {
                    setError(err.message);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadDetail();
        return () => {
            active = false;
        };
    }, [id, navigate]);

    async function handleUpdateTask(payload) {
        setError('');
        setSaving(true);

        try {
            const updated = await updateTask(task._id, payload);
            setTask(updated);
            setShowEditForm(false);
            return true;
        } catch (err) {
            if (err.status === 401) {
                handleAuthRedirect();
                return false;
            }
            setError(err.message);
            return false;
        } finally {
            setSaving(false);
        }
    }

    function handleSubtasksChange(updatedSubtasks) {
        setTask((prev) => ({
            ...prev,
            subtasks: updatedSubtasks,
        }));
    }

    const priorityInfo = task ? PRIORITY_META[task.priority] || PRIORITY_META.MEDIUM : null;
    const statusInfo = task ? STATUS_META[task.status] || STATUS_META.PENDING : null;
    const dueDateLabel = task ? formatDateBr(task.dueDate) : '';

    return (
        <div className="pb-4">
            <Navbar user={user} />

            <div className="mb-3">
                <Link to="/tasks" className="btn btn-outline-secondary btn-sm">
                    Voltar para tarefas
                </Link>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            {loading ? (
                <p className="text-center text-muted mt-5">Carregando tarefa...</p>
            ) : !task ? (
                <div className="card shadow-sm">
                    <div className="card-body text-center text-muted py-4">
                        Tarefa não encontrada.
                    </div>
                </div>
            ) : (
                <>
                    <div className="card shadow-sm mb-4">
                        <div className="card-body">
                            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-start gap-2 mb-3">
                                <div>
                                    <h2 className="h4 mb-2">{task.title}</h2>
                                    <div className="d-flex flex-wrap align-items-center gap-2">
                                        <span className={`badge ${priorityInfo.badgeClass}`}>
                                            Prioridade: {priorityInfo.label}
                                        </span>
                                        <span className={`badge ${statusInfo.badgeClass}`}>
                                            Status: {statusInfo.label}
                                        </span>
                                        {dueDateLabel && (
                                            <span className="text-muted small">
                                                Vencimento: {dueDateLabel}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    className="btn btn-outline-secondary btn-sm"
                                    onClick={() => setShowEditForm((prev) => !prev)}
                                >
                                    {showEditForm ? 'Fechar edição' : 'Editar tarefa'}
                                </button>
                            </div>

                            {task.description ? (
                                <p className="mb-0 text-muted">{task.description}</p>
                            ) : (
                                <p className="mb-0 text-muted small fst-italic">
                                    Sem descrição informada.
                                </p>
                            )}
                        </div>
                    </div>

                    {showEditForm && (
                        <TaskForm
                            key={task._id}
                            initialTask={task}
                            onSubmit={handleUpdateTask}
                            onCancel={() => setShowEditForm(false)}
                            submitting={saving}
                        />
                    )}

                    <SubtaskList
                        taskId={task._id}
                        subtasks={task.subtasks || []}
                        onSubtasksChange={handleSubtasksChange}
                        onAuthError={handleAuthRedirect}
                    />
                </>
            )}
        </div>
    );
}

export default TaskDetail;
