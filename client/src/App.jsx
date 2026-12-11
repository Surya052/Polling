import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from 'antd';
import PollPage from './pages/PollPage.jsx';
import AdminLogin from './pages/AdminLogin.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

const Guard = ({ children }) => (localStorage.getItem('adminToken') ? children : <Navigate to="/admin/login" />);

export default function App() {
  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f7fa' }}>
      <Layout.Content style={{ padding: 24, maxWidth: 900, width: '100%', margin: '0 auto' }}>
        <Routes>
          <Route path="/poll/:id" element={<PollPage />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<Guard><AdminDashboard /></Guard>} />
          <Route path="*" element={<Navigate to="/admin" />} />
        </Routes>
      </Layout.Content>
    </Layout>
  );
}
