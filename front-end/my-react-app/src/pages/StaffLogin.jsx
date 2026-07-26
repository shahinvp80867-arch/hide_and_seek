import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/green_logo.png';

function StaffLogin({ onLoginSuccess }) {
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000/api'}/staff-login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });

      const data = await response.json();

      if (response.ok) {
        // Store JWT Tokens & User Object securely
        localStorage.setItem('access_token', data.access);
        localStorage.setItem('refresh_token', data.refresh);
        localStorage.setItem('currentUser', JSON.stringify(data.user));

        if (onLoginSuccess) onLoginSuccess(data.user);
        
        // Redirect according to user role
        if (data.user.role === 'Manager') {
          navigate('/manager-dashboard');
        } else if (data.user.role === 'Assessor') {
          navigate('/register');
        } else if (data.user.role === 'Mentor') {
          navigate('/view-logs');
        } else {
          navigate('/view-basic-students');
        }
      } else {
        setErrorMsg(data.error || 'Invalid credentials.');
      }
    } catch (error) {
      console.error(error);
      setErrorMsg('Network error. Ensure the Django server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container" style={{ minHeight: '100vh', backgroundColor: '#f8fafc', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px' }}>
      <div style={{ width: '100%', maxWidth: '420px', background: 'white', borderRadius: '24px', padding: '40px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.05), 0 8px 10px -6px rgba(0,0,0,0.01)', border: '1px solid #e2e8f0', textAlign: 'center' }}>
        
        <img src={logo} alt="Hide & Seek Logo" style={{ height: '75px', objectFit: 'contain', marginBottom: '15px' }} />
        <h1 style={{ margin: '0 0 6px 0', fontSize: '24px', color: '#0f172a', fontWeight: '800' }}>Staff Portal Login</h1>
        <p style={{ margin: '0 0 30px 0', color: '#64748b', fontSize: '13px' }}>Welcome back! Sign in to access your dashboard.</p>

        <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Username or Email</label>
            <input 
              type="text" 
              name="username" 
              value={credentials.username} 
              onChange={handleChange} 
              required 
              placeholder="e.g. manager or staff@hidenseek.com" 
              style={{ width: '100%', padding: '12px 15px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box', outline: 'none' }} 
            />
          </div>

          <div style={{ marginBottom: '25px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '600', color: '#475569' }}>Password</label>
            <input 
              type="password" 
              name="password" 
              value={credentials.password} 
              onChange={handleChange} 
              required 
              placeholder="Enter password..." 
              style={{ width: '100%', padding: '12px 15px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box', outline: 'none' }} 
            />
          </div>

          <button type="submit" disabled={loading} style={{ width: '100%', padding: '14px', backgroundColor: '#0ba355', color: 'white', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '700', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(11, 163, 85, 0.3)' }}>
            {loading ? 'Authenticating...' : 'Sign In to Portal'}
          </button>
        </form>

        {errorMsg && (
          <div style={{ marginTop: '20px', padding: '12px', borderRadius: '10px', fontSize: '13px', fontWeight: '600', backgroundColor: '#fee2e2', color: '#991b1b', textAlign: 'center' }}>
            {errorMsg}
          </div>
        )}

        <div style={{ marginTop: '30px', paddingTop: '20px', borderTop: '1px solid #f1f5f9' }}>
          <span style={{ fontSize: '13px', color: '#64748b' }}>New staff member? </span>
          <button type="button" onClick={() => navigate('/staff-register')} style={{ background: 'none', border: 'none', color: '#2563eb', fontWeight: '700', cursor: 'pointer', fontSize: '13px' }}>
            Register New Account
          </button>
        </div>

      </div>
    </div>
  );
}

export default StaffLogin;

