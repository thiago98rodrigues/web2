import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import Navbar from '../components/Navbar';
import { getCurrentUser, getTasks, logoutUser } from '../services/api';
import { PRIORITY_META, STATUS_META } from '../utils/taskLabels';

function Dashboard() {
    const navigate = useNavigate();
    const location = useLocation();
    const initialUser = location.state?.user || null;

    const [user, setUser] = useState(initialUser);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;

        async function loadDashboard() {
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

        loadDashboard();
        return () => {
            active = false;
        };
    }, [navigate]);

    const total = tasks.length;
    const pendingCount = tasks.filter((t) => t.status === 'PENDING').length;
    const inProgressCount = tasks.filter((t) => t.status === 'IN_PROGRESS').length;
    const completedCount = tasks.filter((t) => t.status === 'COMPLETED').length;
    const recentTasks = tasks.slice(0, 5);

    return (
        <div className="pb-4">
            <Navbar user={user} />

            {error && <div className="alert alert-danger">{error}</div>}

            {loading ? (
                <p className="text-center text-muted mt-5">Carregando resumo...</p>
            ) : (
                <>
                    <div className="card shadow-sm mb-4">
                        <div className="card-body d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
                            <div>
                                <h2 className="h4 mb-1">
                                    Olá{user ? `, ${user.name}` : ''}
                                </h2>
                                {user && (
                                    <p className="text-muted small mb-0">{user.email}</p>
                                )}
                            </div>
                            <Link to="/tasks" className="btn btn-primary">
                                Gerenciar tarefas
                            </Link>
                        </div>
                    </div>

                    <div className="row g-3 mb-4">
                        <div className="col-6 col-md-3">
                            <div className="card shadow-sm text-center">
                                <div className="card-body">
                                    <p className="text-muted small mb-1">Total</p>
                                    <h3 className="h2 mb-0">{total}</h3>
                                </div>
                            </div>
                        </div>
                        <div className="col-6 col-md-3">
                            <div className="card shadow-sm text-center">
                                <div className="card-body">
                                    <p className="text-muted small mb-1">Pendentes</p>
                                    <h3 className="h2 mb-0">{pendingCount}</h3>
                                </div>
                            </div>
                        </div>
                        <div className="col-6 col-md-3">
                            <div className="card shadow-sm text-center">
                                <div className="card-body">
                                    <p className="text-muted small mb-1">Em andamento</p>
                                    <h3 className="h2 mb-0">{inProgressCount}</h3>
                                </div>
                            </div>
                        </div>
                        <div className="col-6 col-md-3">
                            <div className="card shadow-sm text-center">
                                <div className="card-body">
                                    <p className="text-muted small mb-1">Concluídas</p>
                                    <h3 className="h2 mb-0">{completedCount}</h3>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="card shadow-sm">
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h4 className="h5 mb-0">Tarefas recentes</h4>
                                <Link to="/tasks" className="small text-decoration-none">
                                    Ver todas
                                </Link>
                            </div>

                            {recentTasks.length === 0 ? (
                                <p className="text-muted mb-0">
                                    Você ainda não possui tarefas cadastradas.{' '}
                                    <Link to="/tasks">Criar primeira tarefa</Link>.
                                </p>
                            ) : (
                                <ul className="list-group list-group-flush">
                                    {recentTasks.map((task) => {
                                        const priorityInfo =
                                            PRIORITY_META[task.priority] || PRIORITY_META.MEDIUM;
                                        const statusInfo =
                                            STATUS_META[task.status] || STATUS_META.PENDING;

                                        return (
                                            <li
                                                key={task._id}
                                                className="list-group-item px-0 d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2"
                                            >
                                                <Link
                                                    to={`/tasks/${task._id}`}
                                                    className="text-decoration-none text-dark fw-medium"
                                                >
                                                    {task.title}
                                                </Link>
                                                <div className="d-flex gap-2">
                                                    <span className={`badge ${priorityInfo.badgeClass}`}>
                                                        {priorityInfo.label}
                                                    </span>
                                                    <span className={`badge ${statusInfo.badgeClass}`}>
                                                        {statusInfo.label}
                                                    </span>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

export default Dashboard;
