import { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const ProtectedRoute = () => {
    const auth = useContext(AuthContext);

    if (auth?.isLoading) {
        return <div>Loading...</div>; // Or a spinner
    }

    return auth?.token ? <Outlet /> : <Navigate to="/" />;
};

export default ProtectedRoute;
