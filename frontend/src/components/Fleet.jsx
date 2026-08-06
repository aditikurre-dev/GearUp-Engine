import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

export default function Fleet() {
    const [bikes, setBikes] = useState([]);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    // Check dark mode and admin status from localStorage
    const isDarkMode = localStorage.getItem('theme') === 'dark';
    const currentUser = localStorage.getItem('username');
    const isAdmin = currentUser?.toLowerCase() === 'admin';

    const fetchFleet = () => {
        API.get('/rentals/fleet')
            .then(response => {
                setBikes(response.data);
            })
            .catch(err => {
                setError('Unauthorized or failed to load fleet. Please log in first.');
            });
    };

    useEffect(() => {
        fetchFleet();

        // 🌟 Auto-refresh fleet data whenever window/tab comes back into focus (e.g., after admin drop-off)
        const handleFocus = () => fetchFleet();
        window.addEventListener('focus', handleFocus);
        return () => window.removeEventListener('focus', handleFocus);
    }, []);

    const handleBookNow = (bike) => {
        if (isAdmin) return;

        const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
        if (!isLoggedIn) {
            navigate('/login', { 
                state: { message: 'Please log in first to book your ride.' } 
            });
        } else {
            navigate('/booking', { state: { bike } });
        }
    };
    
    return (
        <div style={{ 
            padding: '40px', 
            fontFamily: 'Arial, sans-serif', 
            backgroundColor: isDarkMode ? '#090d16' : '#f8f9fa', 
            minHeight: '80vh',
            color: isDarkMode ? '#f8fafc' : '#333333',
            transition: 'background-color 0.3s ease, color 0.3s ease'
        }}>
            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                <h2 style={{ 
                    color: isDarkMode ? '#ffffff' : '#1e293b', 
                    fontWeight: '800', 
                    marginBottom: '8px' 
                }}>
                    Available Motorcycle Fleet
                </h2>
                {isAdmin && (
                    <p style={{ fontSize: '13px', color: '#38bdf8', fontWeight: 'bold' }}>
                        [Admin View: Fleet Inventory Management]
                    </p>
                )}
            </div>
            
            {error && <p style={{ color: '#ef4444', fontWeight: 'bold' }}>{error}</p>}
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginTop: '20px' }}>
                {bikes.map(bike => {
                    const isOutOfStock = bike.availableQuantity <= 0;
                    return (
                        <div key={bike.id} style={{ 
                            backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
                            border: `1px solid ${isDarkMode ? '#334155' : '#cbd5e1'}`, 
                            padding: '25px', 
                            borderRadius: '10px',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                            color: isDarkMode ? '#f8fafc' : '#333333'
                        }}>
                            <h3 style={{ color: isDarkMode ? '#38bdf8' : '#0f172a', marginBottom: '12px' }}>
                                {bike.make} {bike.model}
                            </h3>
                            <p style={{ marginBottom: '8px', color: isDarkMode ? '#cbd5e1' : '#475569' }}>
                                Daily Rate: <strong style={{ color: isDarkMode ? '#34d399' : '#059669' }}>₹{bike.dailyRate}</strong>
                            </p>
                            <p style={{ marginBottom: isAdmin ? '0px' : '20px', color: isDarkMode ? '#cbd5e1' : '#475569' }}>
                                Available Quantity: <strong style={{ color: isDarkMode ? '#38bdf8' : '#0f172a' }}>{bike.availableQuantity}</strong>
                            </p>
                            
                            {!isAdmin && (
                                <button 
                                    onClick={() => handleBookNow(bike)}
                                    disabled={isOutOfStock}
                                    style={{ 
                                        width: '100%',
                                        padding: '10px 16px', 
                                        backgroundColor: isOutOfStock ? '#475569' : '#0284c7', 
                                        color: 'white', 
                                        border: 'none', 
                                        borderRadius: '6px', 
                                        cursor: isOutOfStock ? 'not-allowed' : 'pointer',
                                        fontWeight: 'bold',
                                        boxShadow: isOutOfStock ? 'none' : '0 4px 10px rgba(2,132,199,0.3)'
                                    }}
                                >
                                    {isOutOfStock ? 'Out of Stock' : 'Book Now'}
                                </button>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}