import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div style={{ padding: '40px', fontFamily: 'sans-serif' }}>
      <h1>Dashboard</h1>
      <p>
        Welcome, <strong>{user?.firstName} {user?.lastName}</strong> &nbsp;·&nbsp;
        <em>{user?.role}</em>
      </p>
      <button onClick={handleLogout} style={{ marginTop: '20px', padding: '8px 16px', cursor: 'pointer' }}>
        Logout
      </button>
    </div>
  );
};

export default Dashboard;