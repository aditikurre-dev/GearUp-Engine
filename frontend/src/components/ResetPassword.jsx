import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import API from '../api';

export default function ResetPassword() {
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);
    const [passwordErrors, setPasswordErrors] = useState([]);
    
    const location = useLocation();
    const navigate = useNavigate();
    const isDarkMode = localStorage.getItem('theme') === 'dark';

    // Extract email and username from query parameters
    const queryParams = new URLSearchParams(location.search);
    const email = queryParams.get('email');
    const username = queryParams.get('username');

    // 🌟 Password Complexity Validation Handler
    const handlePasswordChange = (e) => {
        const val = e.target.value;
        setNewPassword(val);

        let errors = [];
        if (val.length < 8) errors.push('At least 8 characters long');
        if (!/(?=.*[A-Z])/.test(val)) errors.push('At least one capital letter (A-Z)');
        if (!/(?=.*[a-z])/.test(val)) errors.push('At least one lowercase letter (a-z)');
        if (!/(?=.*\d)/.test(val)) errors.push('At least one number (0-9)');
        if (!/(?=.*[@#$%^&+=!])/.test(val)) errors.push('At least one symbol (@#$%^&+=!)');

        setPasswordErrors(errors);
    };

    const handleUpdatePassword = async (e) => {
        e.preventDefault();

        if (passwordErrors.length > 0) {
            setMessage('Please meet all password strength requirements.');
            setIsSuccess(false);
            return;
        }

        if (newPassword !== confirmPassword) {
            setMessage('Passwords do not match ❌');
            setIsSuccess(false);
            return;
        }

        try {
            const response = await API.post('/auth/forgot-password', { 
                username,
                email, 
                newPassword 
            });

            if (response.status === 200) {
                setMessage('Password updated successfully! Redirecting to login...');
                setIsSuccess(true);
                setTimeout(() => {
                    navigate('/login');
                }, 2000);
            }
        } catch (err) {
            console.error("Password update error:", err);
            setMessage(err.response?.data || 'Failed to update password.');
            setIsSuccess(false);
        }
    };

    const inputStyles = {
        width: '100%', padding: '14px', boxSizing: 'border-box', borderRadius: '8px', 
        border: `1px solid ${isDarkMode ? '#475569' : '#cbd5e1'}`,
        backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
        color: isDarkMode ? '#f8fafc' : '#333333', fontSize: '15px', outline: 'none'
    };

    return (
        <div style={{ 
            display: 'flex', justifyContent: 'center', alignItems: 'center', 
            minHeight: '85vh', backgroundColor: isDarkMode ? '#090d16' : '#f8f9fa', 
            fontFamily: 'Arial, sans-serif', padding: '20px' 
        }}>
            <div style={{ 
                backgroundColor: isDarkMode ? '#1e293b' : '#ffffff', 
                padding: '40px', borderRadius: '12px', width: '100%', maxWidth: '460px',
                border: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}`,
                boxShadow: '0 8px 24px rgba(0,0,0,0.1)'
            }}>
                <h2 style={{ color: isDarkMode ? '#ffffff' : '#1e293b', marginBottom: '8px', fontWeight: '800', fontSize: '26px' }}>
                    Reset Password
                </h2>
                <p style={{ fontSize: '14px', color: isDarkMode ? '#cbd5e1' : '#666666', marginBottom: '25px', lineHeight: '1.5' }}>
                    Enter a new password for username <strong>{username || 'user'}</strong> ({email || 'email'}).
                </p>

                {message && (
                    <div style={{
                        backgroundColor: isSuccess ? '#10b981' : '#dc3545', color: 'white', padding: '10px 16px', 
                        borderRadius: '6px', fontWeight: 'bold', marginBottom: '20px', fontSize: '14px', textAlign: 'center'
                    }}>
                        {message}
                    </div>
                )}

                <form onSubmit={handleUpdatePassword} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '13px', marginBottom: '6px', fontWeight: 'bold', color: isDarkMode ? '#f1f5f9' : '#333333' }}>
                            New Password:
                        </label>
                        <input 
                            type="password" 
                            placeholder="Enter new password"
                            value={newPassword} 
                            onChange={handlePasswordChange} 
                            required 
                            style={inputStyles}
                        />
                        {newPassword && (
                            <div style={{ marginTop: '6px' }}>
                                <p style={{ fontSize: '12px', fontWeight: 'bold', margin: '0 0 4px 0', color: passwordErrors.length === 0 ? '#34d399' : '#ef4444' }}>
                                    {passwordErrors.length === 0 ? 'Strong Password ✅' : 'Password requirements:'}
                                </p>
                                {passwordErrors.length > 0 && (
                                    <ul style={{ color: '#ef4444', fontSize: '11px', margin: '0', paddingLeft: '16px' }}>
                                        {passwordErrors.map((err, index) => <li key={index}>{err}</li>)}
                                    </ul>
                                )}
                            </div>
                        )}
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '13px', marginBottom: '6px', fontWeight: 'bold', color: isDarkMode ? '#f1f5f9' : '#333333' }}>
                            Confirm Password:
                        </label>
                        <input 
                            type="password" 
                            placeholder="Re-enter new password"
                            value={confirmPassword} 
                            onChange={(e) => setConfirmPassword(e.target.value)} 
                            required 
                            style={inputStyles}
                        />
                        {confirmPassword && newPassword !== confirmPassword && (
                            <p style={{ color: '#ef4444', fontSize: '12px', margin: '4px 0 0 0' }}>Passwords do not match ❌</p>
                        )}
                        {confirmPassword && newPassword === confirmPassword && (
                            <p style={{ color: '#34d399', fontSize: '12px', margin: '4px 0 0 0' }}>Passwords match ✅</p>
                        )}
                    </div>

                    <button 
                        type="submit" 
                        style={{ 
                            width: '100%', padding: '14px', backgroundColor: '#0284c7', color: 'white', 
                            border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', 
                            fontSize: '16px', boxShadow: '0 4px 10px rgba(2,132,199,0.3)'
                        }}
                    >
                        Update Password
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '25px', fontSize: '14px', color: isDarkMode ? '#cbd5e1' : '#666666' }}>
                    Remember your password? <Link to="/login" style={{ color: '#38bdf8', textDecoration: 'none', fontWeight: 'bold' }}>Sign in</Link>
                </div>
            </div>
        </div>
    );
}