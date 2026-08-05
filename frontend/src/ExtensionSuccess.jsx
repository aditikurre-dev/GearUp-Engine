import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export default function ExtensionSuccess() {
    const location = useLocation();
    const navigate = useNavigate();
    const isDarkMode = localStorage.getItem('theme') === 'dark';

    const data = location.state || {
        username: localStorage.getItem('username') || 'Guest',
        bikeName: 'Motorcycle',
        dailyRate: 1000,
        pickupDate: '',
        dropoffDate: '',
        additionalDays: 1,
        extraCharge: 0,
        totalAmount: 0
    };

    return (
        <div style={{ 
            padding: '40px', fontFamily: 'Arial, sans-serif', maxWidth: '550px', 
            margin: '0 auto', textAlign: 'center', backgroundColor: isDarkMode ? '#090d16' : '#f8f9fa',
            minHeight: '85vh', color: isDarkMode ? '#f8fafc' : '#333333'
        }}>
            <div style={{ fontSize: '50px', color: '#10b981', marginBottom: '10px' }}>✓</div>
            <h2 style={{ color: isDarkMode ? '#ffffff' : '#1e293b', fontWeight: '800', marginBottom: '5px' }}>
                Extension Payment Successful!
            </h2>
            <p style={{ fontSize: '14px', color: isDarkMode ? '#cbd5e1' : '#666666', marginBottom: '25px' }}>
                Your booking extension has been successfully confirmed. Thank you!
            </p>

            <div style={{ 
                background: isDarkMode ? '#1e293b' : '#ffffff', padding: '25px', borderRadius: '12px', 
                border: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}`, marginBottom: '30px', 
                textAlign: 'left', lineHeight: '1.9', boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
            }}>
                <p><strong>Rider Username:</strong> <span style={{ color: isDarkMode ? '#38bdf8' : '#0f172a' }}>{data.username}</span></p>
                <p><strong>Selected Bike:</strong> {data.bikeName}</p>
                <p><strong>Daily Rate:</strong> ₹{data.dailyRate}</p>
                <p><strong>Pick-up Date:</strong> {data.pickupDate}</p>
                <p><strong>New Drop-off Date:</strong> {data.dropoffDate}</p>
                <p><strong>Extended Days Duration:</strong> {data.additionalDays} {data.additionalDays === 1 ? 'Day' : 'Days'}</p>
                
                <hr style={{ border: '0', borderTop: `1px solid ${isDarkMode ? '#334155' : '#ccc'}`, margin: '15px 0' }} />
                
                <p style={{ color: isDarkMode ? '#94a3b8' : '#64748b', fontSize: '14px', margin: '0' }}>
                    New Cumulative Trip Value: ₹{data.totalAmount}
                </p>
                <p style={{ fontSize: '18px', marginTop: '6px' }}>
                    <strong>Extra Amount Paid:</strong> <span style={{ color: isDarkMode ? '#34d399' : '#16a34a', fontWeight: 'bold' }}>₹{data.extraCharge}</span>
                </p>
            </div>

            <button 
                onClick={() => navigate('/profile')}
                style={{ 
                    width: '100%', padding: '14px', backgroundColor: '#0284c7', color: 'white', 
                    border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px',
                    boxShadow: '0 4px 10px rgba(2,132,199,0.3)'
                }}
            >
                Back to Dashboard & Bookings
            </button>
        </div>
    );
}