import { Link, useLocation, useNavigate } from 'react-router';
import { logoutUser } from '../services/api';

function Navbar({ user }) {
    const navigate = useNavigate();
    const location = useLocation();

    function handleLogout() {
        logoutUser();
        navigate('/login', { replace: true });
    }

    const isDashboard = location.pathname === '/';
    const isTasks = location.pathname.startsWith('/tasks');

    return (
        <nav className="navbar navbar-expand-sm navbar-light bg-white rounded shadow-sm px-3 my-3">
            <div className="container-fluid px-0">
                <Link className="navbar-brand fw-bold text-primary" to="/">
                    TaskFlow
                </Link>

                <div className="d-flex align-items-center gap-3 flex-wrap">
                    <div className="navbar-nav flex-row gap-2">
                        <Link
                            className={`nav-link px-2 ${isDashboard ? 'fw-semibold text-primary' : ''}`}
                            to="/"
                        >
                            Dashboard
                        </Link>
                        <Link
                            className={`nav-link px-2 ${isTasks ? 'fw-semibold text-primary' : ''}`}
                            to="/tasks"
                        >
                            Tarefas
                        </Link>
                    </div>

                    {user && (
                        <span className="text-muted small d-none d-md-inline">
                            {user.name}
                        </span>
                    )}

                    <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={handleLogout}
                    >
                        Sair
                    </button>
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
