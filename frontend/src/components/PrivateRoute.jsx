import { Navigate } from 'react-router';
import { getToken } from '../services/api';

function PrivateRoute({ children }) {
    const token = getToken();

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

export default PrivateRoute;
