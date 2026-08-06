import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export default function PaymentSuccess() {
    const location = useLocation();
    const navigate = useNavigate();

    // Check dark mode status from localStorage
    const isDarkMode = localStorage.getItem('theme') === 'dark';

    // Grab payment & booking details passed via state
    const paymentData = location.state || {
        username: 'Guest',
        bikeName: 'Motorcycle',
        dailyRate: 0,
        pickupDate: '',
        dropoffDate: '',
        rentalDays: 1,
        totalAmount: 0
    };

    return (
        <div style={{ 
            padding: '40px', 
            fontFamily: 'Arial, sans-serif', 
            maxWidth: '550px', 
            margin: '0 auto', 
            textAlign: 'center',
            backgroundColor: isDarkMode ? '#090d16' : '#f8f9fa',
            minHeight: '80vh',
            color: isDarkMode ? '#f8fafc' : '#333333',
            transition: 'background-color 0.3s ease, color 0.3s ease'
        }}>
            <div style={{ fontSize: '50px', color: '#10b981', marginBottom: '10px' }}>
                ✓
            </div>
            <h2 style={{ color: isDarkMode ? '#34d399' : '#10b981', fontWeight: '800', marginBottom: '8px' }}>
                Payment Successful!
            </h2>
            <p style={{ fontSize: '15px', color: isDarkMode ? '#cbd5e1' : '#666666', marginBottom: '30px' }}>
                Your booking has been confirmed. Thank you for riding with us!
            </p>

            {/* Information Summary Box */}
            <div style={{ 
                background: isDarkMode ? '#1e293b' : '#ffffff', 
                padding: '25px', 
                borderRadius: '12px', 
                border: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}`, 
                marginBottom: '30px', 
                textAlign: 'left',
                lineHeight: '1.8',
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                color: isDarkMode ? '#f8fafc' : '#495057'
            }}>
                <p><strong>Rider Username:</strong> <span style={{ color: isDarkMode ? '#38bdf8' : '#0f172a' }}>{paymentData.username}</span></p>
                <p><strong>Selected Bike:</strong> {paymentData.bikeName}</p>
                <p><strong>Daily Rate:</strong> ₹{paymentData.dailyRate}</p>
                <p><strong>Pick-up Date:</strong> {paymentData.pickupDate}</p>
                <p><strong>Drop-off Date:</strong> {paymentData.dropoffDate}</p>
                <p><strong>Rental Duration:</strong> {paymentData.rentalDays} {paymentData.rentalDays === 1 ? 'Day' : 'Days'}</p>
                
                <hr style={{ border: '0', borderTop: `1px solid ${isDarkMode ? '#334155' : '#ccc'}`, margin: '15px 0' }} />
                
                <p style={{ fontSize: '18px' }}>
                    <strong>Paid Amount:</strong> <span style={{ color: isDarkMode ? '#34d399' : '#28a745', fontWeight: 'bold' }}>₹{paymentData.totalAmount}</span>
                </p>
            </div>

            <button 
                onClick={() => navigate('/fleet')}
                style={{ 
                    width: '100%',
                    padding: '14px', 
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
                Back to Fleet Dashboard
            </button>
        </div>
    );
}