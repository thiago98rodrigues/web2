import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import Navbar from '../components/Navbar';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import {
    createTask,
    deleteTask,
    getCurrentUser,
    getTasks,
    logoutUser,
    updateTask,
} from '../services/api';

function Tasks() {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [editingTask, setEditingTask] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [error, setError] = useState('');

    function handleAuthRedirect() {
        logoutUser();
        navigate('/login', { replace: true });
    }

    useEffect(() => {
        let active = true;

        async function loadData() {
            try {
                const [userData, taskList] = await Promise.all([
                    getCurrentUser(),
                    getTasks(),
                ]);
                if (active) {
                    setUser(userData);
                    setTasks(taskList);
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

        loadData();
        return () => {
            active = false;
        };
    }, [navigate]);

    async function handleSaveTask(payload) {
        setError('');
        setSubmitting(true);

        try {
            if (editingTask) {
                const updated = await updateTask(editingTask._id, payload);
                setTasks((prev) =>
                    prev.map((item) => (item._id === updated._id ? updated : item))
                );
                setEditingTask(null);
            } else {
                const created = await createTask(payload);
                setTasks((prev) => [created, ...prev]);
            }
            return true;
        } catch (err) {
            if (err.status === 401) {
                handleAuthRedirect();
                return false;
            }
            setError(err.message);
            return false;
        } finally {
            setSubmitting(false);
        }
    }

    async function handleDeleteTask(task) {
        if (!window.confirm(`Deseja excluir a tarefa "${task.title}"?`)) {
            return;
        }

        setError('');
        setDeletingId(task._id);

        try {
            await deleteTask(task._id);
            setTasks((prev) => prev.filter((item) => item._id !== task._id));
            if (editingTask?._id === task._id) {
                setEditingTask(null);
            }
        } catch (err) {
            if (err.status === 401) {
                handleAuthRedirect();
                return;
            }
            setError(err.message);
        } finally {
            setDeletingId(null);
        }
    }

    return (
        <div className="pb-4">
            <Navbar user={user} />

            <h2 className="h4 mb-3">Minhas Tarefas</h2>

            {error && <div className="alert alert-danger">{error}</div>}

            <TaskForm
                key={editingTask?._id || 'new'}
                initialTask={editingTask}
                onSubmit={handleSaveTask}
                onCancel={() => setEditingTask(null)}
                submitting={submitting}
            />

            {loading ? (
                <p className="text-center text-muted mt-4">Carregando tarefas...</p>
            ) : tasks.length === 0 ? (
                <div className="card shadow-sm">
                    <div className="card-body text-center text-muted py-4">
                        Nenhuma tarefa cadastrada ainda. Use o formulário acima para criar sua primeira tarefa.
                    </div>
                </div>
            ) : (
                <div className="row row-cols-1 row-cols-md-2 g-3">
                    {tasks.map((task) => (
                        <div className="col" key={task._id}>
                            <TaskCard
                                task={task}
                                onEdit={setEditingTask}
                                onDelete={handleDeleteTask}
                                deletingId={deletingId}
                            />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Tasks;
