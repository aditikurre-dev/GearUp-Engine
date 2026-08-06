import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';

export default function ForgotPassword() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [toastMessage, setToastMessage] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);

    const isDarkMode = localStorage.getItem('theme') === 'dark';

    // 🌟 Auto-disappearing toast popup timer (dismisses after 3.5 seconds)
    useEffect(() => {
        if (toastMessage) {
            const timer = setTimeout(() => {
                setToastMessage('');
            }, 3500);
            return () => clearTimeout(timer);
        }
    }, [toastMessage]);

    const handleContinue = async (e) => {
        e.preventDefault();

        if (!username || !email) {
            setToastMessage('Please enter both username and email.');
            setIsSuccess(false);
            return;
        }

        try {
            const response = await API.post('/auth/verify-email', { 
                username: username.trim(), 
                email: email.trim() 
            });
            
            if (response.status === 200) {
                setToastMessage('Reset-password link sent in your email.');
                setIsSuccess(true);
                setUsername('');
                setEmail('');
            }
        } catch (err) {
            console.error("Account lookup error:", err);
            setToastMessage(err.response?.data || 'No account found matching this username and email.');
            setIsSuccess(false);
        }
    };

    const inputStyles = {
        width: '100%', padding: '14px', boxSizing: 'border-box', borderRadius: '8px', 
        border: `1px solid ${isDarkMode ? '#475569' : '#cbd5e1'}`,
        backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
        color: isDarkMode ? '#f8fafc' : '#333333', fontSize: '15px',
        outline: 'none'
    };

    return (
        <div style={{ 
            display: 'flex', justifyContent: 'center', alignItems: 'center', 
            minHeight: '85vh', backgroundColor: isDarkMode ? '#090d16' : '#f8f9fa', 
            fontFamily: 'Arial, sans-serif', padding: '20px' 
        }}>
            {toastMessage && (
                <div style={{
                    position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)',
                    backgroundColor: isSuccess ? '#10b981' : '#dc3545', color: 'white', padding: '12px 24px', 
                    borderRadius: '6px', fontWeight: 'bold', zIndex: 9999, boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                    animation: 'fadeInOut 0.3s ease-in-out'
                }}>
                    {toastMessage}
                </div>
            )}

            <div style={{ 
                backgroundColor: isDarkMode ? '#1e293b' : '#ffffff', 
                padding: '40px', borderRadius: '12px', width: '100%', maxWidth: '460px',
                border: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}`,
                boxShadow: '0 8px 24px rgba(0,0,0,0.1)'
            }}>
                <h2 style={{ color: isDarkMode ? '#ffffff' : '#1e293b', marginBottom: '8px', fontWeight: '800', fontSize: '26px' }}>
                    Find your account
                </h2>
                <p style={{ fontSize: '14px', color: isDarkMode ? '#cbd5e1' : '#666666', marginBottom: '25px', lineHeight: '1.5' }}>
                    Enter your username and registered email to locate your account.
                </p>

                <form onSubmit={handleContinue} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '13px', marginBottom: '6px', fontWeight: 'bold', color: isDarkMode ? '#f1f5f9' : '#333333' }}>
                            Username:
                        </label>
                        <input 
                            type="text" 
                            placeholder="Enter your username"
                            value={username} 
                            onChange={(e) => setUsername(e.target.value)} 
                            required 
                            style={inputStyles}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '13px', marginBottom: '6px', fontWeight: 'bold', color: isDarkMode ? '#f1f5f9' : '#333333' }}>
                            Email ID:
                        </label>
                        <input 
                            type="email" 
                            placeholder="Enter your registered email"
                            value={email} 
                            onChange={(e) => setEmail(e.target.value)} 
                            required 
                            style={inputStyles}
                        />
                    </div>

                    <button 
                        type="submit" 
                        style={{ 
                            width: '100%', padding: '14px', backgroundColor: '#0284c7', color: 'white', 
                            border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', 
                            fontSize: '16px', boxShadow: '0 4px 10px rgba(2,132,199,0.3)',
                            transition: 'background-color 0.2s'
                        }}
                    >
                        Continue
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '25px', fontSize: '14px', color: isDarkMode ? '#cbd5e1' : '#666666' }}>
                    Remember your password? <Link to="/login" style={{ color: '#38bdf8', textDecoration: 'none', fontWeight: 'bold' }}>Sign in</Link>
                </div>
            </div>
        </div>
    );
}