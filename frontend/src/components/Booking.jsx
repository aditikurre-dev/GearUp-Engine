import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import API from '../api';

export default function Booking() {
    const location = useLocation();
    const navigate = useNavigate();

    const isDarkMode = localStorage.getItem('theme') === 'dark';
    
    // Capture the specific bike passed from Fleet dashboard
    const bike = location.state?.bike || {};
    
    const [username, setUsername] = useState('Guest');
    const [pickupDate, setPickupDate] = useState('');
    const [dropoffDate, setDropoffDate] = useState('');
    const [toastMessage, setToastMessage] = useState('');

    // Get today's date in YYYY-MM-DD format for min constraint
    const todayStr = (() => {
        const d = new Date();
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    })();

    const bikePrice = bike.dailyRate || bike.pricePerDay || bike.price || 0;
    const bikeTitle = `${bike.make || ''} ${bike.model || bike.name || 'Motorcycle'}`.trim();

    useEffect(() => {
        // Fetch logged-in username dynamically from localStorage
        const storedUsername = localStorage.getItem('username');
        if (storedUsername) {
            setUsername(storedUsername);
        } else {
            const storedUserObj = localStorage.getItem('user');
            if (storedUserObj) {
                try {
                    const parsed = JSON.parse(storedUserObj);
                    if (parsed.username) setUsername(parsed.username);
                } catch (e) {
                    console.error("Error parsing user storage", e);
                }
            }
        }
    }, []);

    const handleConfirmBooking = (e) => {
        e.preventDefault();
        
        if (!pickupDate || !dropoffDate) {
            setToastMessage('Please select both pick-up and drop-off dates.');
            return;
        }

        navigate('/payment', {
            state: {
                username: username,
                bikeName: bikeTitle,
                dailyRate: bikePrice,
                pickupDate: pickupDate,
                dropoffDate: dropoffDate
            }
        });
    };

        /*try {
            await API.post('/rentals/book', {
                username: username,
                bikeName: bikeTitle,
                dailyRate: bikePrice,
                pickupDate: pickupDate,
                dropoffDate: dropoffDate
            });

            setToastMessage('Booking confirmed successfully! Redirecting...');
            setTimeout(() => {
                navigate('/fleet');
            }, 2000);

        } catch (err) {
            setToastMessage(err.response?.data || 'Failed to process booking.');
        }
    };*/

    return (
        <div style={{ 
            padding: '40px', 
            fontFamily: 'Arial, sans-serif', 
            maxWidth: '520px', 
            margin: '0 auto', 
            position: 'relative',
            backgroundColor: isDarkMode ? '#090d16' : '#f8f9fa',
            minHeight: '85vh',
            color: isDarkMode ? '#f8fafc' : '#333333',
            transition: 'background-color 0.3s ease, color 0.3s ease'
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

            <h2 style={{ color: isDarkMode ? '#ffffff' : '#1e293b', fontWeight: '800', marginBottom: '5px' }}>
                Processing Booking
            </h2>
            <p style={{ fontSize: '13px', color: isDarkMode ? '#cbd5e1' : '#666666', marginBottom: '20px' }}>
                Review your vehicle and schedule your reservation details below.
            </p>

            {/* Information Summary Box */}
            <div style={{ 
                background: isDarkMode ? '#1e293b' : '#ffffff', 
                padding: '20px', 
                borderRadius: '10px', 
                border: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}`, 
                marginBottom: '20px', 
                lineHeight: '1.8',
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                color: isDarkMode ? '#f8fafc' : '#495057'
            }}>
                <p><strong>Rider Name:</strong> <span style={{ color: isDarkMode ? '#38bdf8' : '#0f172a' }}>{username}</span></p>
                <p><strong>Bike:</strong> {bikeTitle}</p>
                <p><strong>Daily Rate:</strong> <span style={{ color: isDarkMode ? '#34d399' : '#059669', fontWeight: 'bold' }}>₹{bikePrice}</span></p>
            </div>

            <form onSubmit={handleConfirmBooking} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '5px', fontWeight: 'bold', color: isDarkMode ? '#f1f5f9' : '#333333' }}>
                        Pick-up Date:
                    </label>
                    <input 
                        type="date" 
                        value={pickupDate} 
                        min={todayStr}
                        onChange={(e) => {
                            setPickupDate(e.target.value);
                            if (dropoffDate && e.target.value > dropoffDate) {
                                setDropoffDate('');
                            }
                        }}
                        required 
                        style={{ 
                            width: '100%', 
                            padding: '11px', 
                            boxSizing: 'border-box', 
                            borderRadius: '6px', 
                            border: `1px solid ${isDarkMode ? '#475569' : '#cbd5e1'}`,
                            backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
                            color: isDarkMode ? '#f8fafc' : '#333333',
                            fontSize: '14px'
                        }}
                    />
                </div>

                <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '5px', fontWeight: 'bold', color: isDarkMode ? '#f1f5f9' : '#333333' }}>
                        Drop-off Date:
                    </label>
                    <input 
                        type="date" 
                        value={dropoffDate} 
                        min={pickupDate || todayStr} 
                        onChange={(e) => setDropoffDate(e.target.value)} 
                        required 
                        style={{ 
                            width: '100%', 
                            padding: '11px', 
                            boxSizing: 'border-box', 
                            borderRadius: '6px', 
                            border: `1px solid ${isDarkMode ? '#475569' : '#cbd5e1'}`,
                            backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
                            color: isDarkMode ? '#f8fafc' : '#333333',
                            fontSize: '14px'
                        }}
                    />
                </div>

                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                    <button 
                        type="submit" 
                        style={{ 
                            flex: 1, 
                            padding: '12px', 
                            backgroundColor: '#10b981', 
                            color: 'white', 
                            border: 'none', 
                            borderRadius: '6px', 
                            cursor: 'pointer', 
                            fontWeight: 'bold',
                            boxShadow: '0 4px 10px rgba(16,185,129,0.3)'
                        }}
                    >
                        Confirm Booking
                    </button>
                    <button 
                        type="button" 
                        onClick={() => navigate('/fleet')}
                        style={{ 
                            flex: 1, 
                            padding: '12px', 
                            backgroundColor: isDarkMode ? '#334155' : '#64748b', 
                            color: 'white', 
                            border: 'none', 
                            borderRadius: '6px', 
                            cursor: 'pointer', 
                            fontWeight: 'bold' 
                        }}
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
}