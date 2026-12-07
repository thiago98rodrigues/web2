import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { clearToken, getCurrentUser, getToken, loginUser } from '../services/api';

function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const successMessage = location.state?.message || '';

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    if (getToken()) {
        return <Navigate to="/" replace />;
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');
        setLoading(true);

        try {
            await loginUser({ email, password });
            const user = await getCurrentUser();
            navigate('/', { replace: true, state: { user } });
        } catch (err) {
            clearToken();
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="row justify-content-center mt-5">
            <div className="col-md-5">
                <div className="card shadow-sm">
                    <div className="card-body p-4">
                        <h2 className="text-center mb-4">Entrar no TaskFlow</h2>

                        {successMessage && (
                            <div className="alert alert-success">{successMessage}</div>
                        )}

                        {error && (
                            <div className="alert alert-danger">{error}</div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="mb-3">
                                <label htmlFor="email" className="form-label">
                                    E-mail *
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    className="form-control"
                                    placeholder="seu@email.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label htmlFor="password" className="form-label">
                                    Senha *
                                </label>
                                <input
                                    id="password"
                                    type="password"
                                    className="form-control"
                                    placeholder="Digite sua senha"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary w-100"
                                disabled={loading}
                            >
                                {loading ? 'Entrando...' : 'Entrar'}
                            </button>
                        </form>

                        <p className="text-center mt-3 mb-0">
                            Não tem conta? <Link to="/register">Cadastre-se</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;
