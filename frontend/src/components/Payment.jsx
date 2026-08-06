import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import API from '../api';

export default function Payment() {
    const location = useLocation();
    const navigate = useNavigate();

    const isDarkMode = localStorage.getItem('theme') === 'dark';

    // Grab data passed strictly from Booking component
    const paymentData = location.state || {
        username: localStorage.getItem('username') || 'Guest',
        bikeName: 'Motorcycle Standard',
        dailyRate: 1000,
        pickupDate: '',
        dropoffDate: ''
    };

    const [toastMessage, setToastMessage] = useState('');

    const calculateSummary = () => {
        if (!paymentData.pickupDate || !paymentData.dropoffDate) return { totalDays: 1, totalAmount: paymentData.dailyRate };
        
        const start = new Date(paymentData.pickupDate);
        const end = new Date(paymentData.dropoffDate);
        const diffTime = Math.abs(end - start);
        const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
        const totalAmount = totalDays * Number(paymentData.dailyRate);

        return { totalDays, totalAmount };
    };

    const { totalDays, totalAmount } = calculateSummary();

    const handlePayNow = async (e) => {
        e.preventDefault();

        try {
            const payload = {
                username: paymentData.username,
                bikeName: paymentData.bikeName,
                dailyRate: paymentData.dailyRate,
                pickupDate: paymentData.pickupDate,
                dropoffDate: paymentData.dropoffDate,
                totalAmount: totalAmount,
                rentalDays: totalDays
            };

            await API.post('/rentals/book', payload);
            navigate('/payment-success', { state: payload });

        } catch (err) {
            console.error("Payment & booking error:", err);
            setToastMessage('Payment failed. Please try again.');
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
                Payment & Booking Summary
            </h2>
            <p style={{ fontSize: '14px', color: isDarkMode ? '#cbd5e1' : '#666666', marginBottom: '25px', textAlign: 'center' }}>
                Verify your trip details and complete payment.
            </p>

            <div style={{ 
                background: isDarkMode ? '#1e293b' : '#ffffff', padding: '25px', borderRadius: '12px', 
                border: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}`, marginBottom: '30px', lineHeight: '1.9'
            }}>
                <p><strong>Rider Username:</strong> <span style={{ color: isDarkMode ? '#38bdf8' : '#0f172a' }}>{paymentData.username}</span></p>
                <p><strong>Selected Bike:</strong> {paymentData.bikeName}</p>
                <p><strong>Daily Rate:</strong> ₹{paymentData.dailyRate}</p>
                <p><strong>Pick-up Date:</strong> {paymentData.pickupDate}</p>
                <p><strong>Drop-off Date:</strong> {paymentData.dropoffDate}</p>
                <p><strong>Rental Duration:</strong> {totalDays} {totalDays === 1 ? 'Day' : 'Days'}</p>
                
                <hr style={{ border: '0', borderTop: `1px solid ${isDarkMode ? '#334155' : '#ccc'}`, margin: '15px 0' }} />
                
                <p style={{ fontSize: '18px' }}>
                    <strong>Total Amount:</strong> <span style={{ color: isDarkMode ? '#34d399' : '#28a745', fontWeight: 'bold' }}>₹{totalAmount}</span>
                </p>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
                <button 
                    onClick={handlePayNow}
                    style={{ 
                        flex: 1, padding: '14px', backgroundColor: '#10b981', color: 'white', 
                        border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px'
                    }}
                >
                    Pay Now
                </button>
                <button 
                    type="button" 
                    onClick={() => navigate('/booking')}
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