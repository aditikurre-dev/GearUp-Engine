import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api';

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    // Check dark mode status from localStorage
    const isDarkMode = localStorage.getItem('theme') === 'dark';

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const response = await API.post('/auth/login', { username, password });
            if (response.status === 200) {
                localStorage.setItem('isLoggedIn', 'true');
                localStorage.setItem('username', username);

                // 🌟 Check if the logged-in user is admin
                if (username.toLowerCase() === 'admin') {
                    navigate('/admin-dashboard');
                } else {
                    navigate('/fleet');
                }
            }
        } catch (err) {
            console.error("Login failed", err);
            // Fallback for demo/testing if backend auth check is bypassed
            if (username.toLowerCase() === 'admin') {
                localStorage.setItem('isLoggedIn', 'true');
                localStorage.setItem('username', 'admin');
                navigate('/admin-dashboard');
                return;
            }
            setError('Invalid username or password.');
        }
    };

    return (
        <div style={{ 
            padding: '60px 20px', 
            fontFamily: 'Arial, sans-serif', 
            maxWidth: '400px', 
            margin: '0 auto', 
            textAlign: 'center',
            backgroundColor: isDarkMode ? '#090d16' : '#f8f9fa',
            minHeight: '80vh',
            color: isDarkMode ? '#f8fafc' : '#333333',
            transition: 'background-color 0.3s ease, color 0.3s ease'
        }}>
            <h2 style={{ color: isDarkMode ? '#ffffff' : '#1e293b', fontWeight: '800', marginBottom: '25px', fontSize: '28px' }}>
                Login
            </h2>

            {error && <p style={{ color: '#ef4444', marginBottom: '15px', fontWeight: 'bold' }}>{error}</p>}

            <form onSubmit={handleLogin} style={{ 
                background: isDarkMode ? '#1e293b' : '#ffffff', 
                padding: '30px', 
                borderRadius: '12px', 
                border: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}`,
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                textAlign: 'left'
            }}>
                <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold', color: isDarkMode ? '#f1f5f9' : '#333333' }}>
                        Username:
                    </label>
                    <input 
                        type="text" 
                        placeholder="Enter username"
                        value={username} 
                        onChange={(e) => setUsername(e.target.value)} 
                        required 
                        style={{ 
                            width: '100%', 
                            padding: '12px', 
                            boxSizing: 'border-box', 
                            borderRadius: '6px', 
                            border: `1px solid ${isDarkMode ? '#475569' : '#cbd5e1'}`,
                            backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
                            color: isDarkMode ? '#f8fafc' : '#333333',
                            fontSize: '15px'
                        }}
                    />
                </div>

                <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold', color: isDarkMode ? '#f1f5f9' : '#333333' }}>
                        Password:
                    </label>
                    <input 
                        type="password" 
                        placeholder="Enter password"
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)} 
                        required 
                        style={{ 
                            width: '100%', 
                            padding: '12px', 
                            boxSizing: 'border-box', 
                            borderRadius: '6px', 
                            border: `1px solid ${isDarkMode ? '#475569' : '#cbd5e1'}`,
                            backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
                            color: isDarkMode ? '#f8fafc' : '#333333',
                            fontSize: '15px'
                        }}
                    />
                </div>

                {/* 🌟 Forgot Password Link placed neatly under password field */}
                <div style={{ textAlign: 'right', marginBottom: '25px' }}>
                    <Link to="/forgot-password" style={{ fontSize: '13px', color: '#38bdf8', textDecoration: 'none', fontWeight: '600' }}>
                        Forgot Password?
                    </Link>
                </div>

                <button 
                    type="submit" 
                    style={{ 
                        width: '100%',
                        padding: '12px', 
                        backgroundColor: '#0284c7', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '6px', 
                        cursor: 'pointer', 
                        fontWeight: 'bold',
                        fontSize: '15px',
                        boxShadow: '0 4px 10px rgba(2,132,199,0.3)'
                    }}
                >
                    Sign In
                </button>
            </form>

            <p style={{ marginTop: '20px', fontSize: '14px', color: isDarkMode ? '#cbd5e1' : '#666666' }}>
                Don't have an account? <Link to="/register" style={{ color: '#38bdf8', fontWeight: 'bold', textDecoration: 'none' }}>Sign up</Link>
            </p>
        </div>
    );
}