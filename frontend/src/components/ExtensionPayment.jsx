import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import API from '../api';

export default function ExtensionPayment() {
    const location = useLocation();
    const navigate = useNavigate();

    const isDarkMode = localStorage.getItem('theme') === 'dark';

    // Grab extension payload sent from ExtendBooking page
    const extensionData = location.state || {
        username: localStorage.getItem('username') || 'Guest',
        bikeName: 'Motorcycle',
        dailyRate: 1000,
        pickupDate: '',
        dropoffDate: '',
        additionalDays: 1,
        extraCharge: 0,
        totalAmount: 0
    };

    const [toastMessage, setToastMessage] = useState('');

    const handleExtensionPayment = async (e) => {
        e.preventDefault();

        try {
            await API.post('/rentals/extend', extensionData);
            navigate('/extension-success', { state: extensionData });
        } catch (err) {
            console.error("Extension payment error:", err);
            setToastMessage('Extension payment failed. Please try again.');
        }
    };

    return (
        <div style={{ 
            padding: '40px', fontFamily: 'Arial, sans-serif', maxWidth: '550px', 
            margin: '0 auto', position: 'relative', backgroundColor: isDarkMode ? '#090d16' : '#f8f9fa',
            minHeight: '85vh', color: isDarkMode ? '#f8fafc' : '#333333'
        }}>
            {toastMessage && (
                <div style={{
                    position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)',
                    backgroundColor: '#dc3545', color: 'white', padding: '12px 24px', 
                    borderRadius: '6px', fontWeight: 'bold', zIndex: 9999, boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                }}>
                    {toastMessage}
                </div>
            )}

            <h2 style={{ color: isDarkMode ? '#ffffff' : '#1e293b', fontWeight: '800', marginBottom: '5px', textAlign: 'center' }}>
                Extension Payment Summary
            </h2>
            <p style={{ fontSize: '14px', color: isDarkMode ? '#cbd5e1' : '#666666', marginBottom: '25px', textAlign: 'center' }}>
                Verify your extended trip details and complete payment.
            </p>

            <div style={{ 
                background: isDarkMode ? '#1e293b' : '#ffffff', padding: '25px', borderRadius: '12px', 
                border: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}`, marginBottom: '30px', lineHeight: '1.9',
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
            }}>
                <p><strong>Rider Username:</strong> <span style={{ color: isDarkMode ? '#38bdf8' : '#0f172a' }}>{extensionData.username}</span></p>
                <p><strong>Selected Bike:</strong> {extensionData.bikeName}</p>
                <p><strong>Daily Rate:</strong> ₹{extensionData.dailyRate}</p>
                <p><strong>Pick-up Date:</strong> {extensionData.pickupDate}</p>
                <p><strong>New Drop-off Date:</strong> {extensionData.dropoffDate}</p>
                <p><strong>Extended Days Duration:</strong> {extensionData.additionalDays} {extensionData.additionalDays === 1 ? 'Day' : 'Days'}</p>
                
                <hr style={{ border: '0', borderTop: `1px solid ${isDarkMode ? '#334155' : '#ccc'}`, margin: '15px 0' }} />
                
                <div>
                    <p style={{ color: isDarkMode ? '#94a3b8' : '#64748b', fontSize: '14px', margin: '0' }}>
                        New Cumulative Trip Value: ₹{extensionData.totalAmount}
                    </p>
                    <p style={{ fontSize: '18px', marginTop: '6px' }}>
                        <strong>Extended Date Charge:</strong> <span style={{ color: isDarkMode ? '#34d399' : '#16a34a', fontWeight: 'bold' }}>₹{extensionData.extraCharge}</span>
                    </p>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
                <button 
                    onClick={handleExtensionPayment}
                    style={{ 
                        flex: 1, padding: '14px', backgroundColor: '#10b981', color: 'white', 
                        border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px',
                        boxShadow: '0 4px 10px rgba(16,185,129,0.3)'
                    }}
                >
                    Pay ₹{extensionData.extraCharge} & Confirm
                </button>
                <button 
                    type="button" 
                    onClick={() => navigate('/profile')}
                    style={{ 
                        flex: 1, padding: '14px', backgroundColor: isDarkMode ? '#334155' : '#64748b', 
                        color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px'
                    }}
                >
                    Cancel
                </button>
            </div>
        </div>
    );
}