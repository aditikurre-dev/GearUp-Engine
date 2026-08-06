import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

export default function Profile() {
    const [username, setUsername] = useState('');
    const [trips, setTrips] = useState([]);
    const [error, setError] = useState('');
    const [profileImage, setProfileImage] = useState('');
    const fileInputRef = useRef(null);
    const navigate = useNavigate();

    const isDarkMode = localStorage.getItem('theme') === 'dark';
    
    useEffect(() => {
        const storedUsername = localStorage.getItem('username');
        const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';

        if (!isLoggedIn || !storedUsername) {
            setError('Please log in to view your profile and active trips.');
            return;
        }

        setUsername(storedUsername);

        // 🌟 Load unique profile image keyed specifically to the logged-in username
        const uniqueUserImage = localStorage.getItem(`profileImage_${storedUsername}`);
        if (uniqueUserImage) {
            setProfileImage(uniqueUserImage);
        } else {
            setProfileImage(''); 
        }

        API.get(`/rentals/trips?username=${storedUsername}`)
            .then(response => {
                let userTrips = response.data;
                const savedRejections = JSON.parse(localStorage.getItem('rejectedExtensions') || '{}');
                const savedAcceptances = JSON.parse(localStorage.getItem('acceptedExtensions') || '{}');
                const completedPayments = JSON.parse(localStorage.getItem('completedExtensionPayments') || '{}');
                
                userTrips = userTrips.map(trip => {
                    const key = `${trip.username || storedUsername}_${trip.bikeName}_${trip.pickupDate}`;
                    
                    if (trip.extensionStatus === 'Rejected' || savedRejections[key]) {
                        trip.extensionRequested = false;
                        trip.extensionStatus = 'Rejected';
                        savedRejections[key] = true;
                        localStorage.setItem('rejectedExtensions', JSON.stringify(savedRejections));
                        delete completedPayments[key];
                        localStorage.setItem('completedExtensionPayments', JSON.stringify(completedPayments));
                        delete savedAcceptances[key];
                        localStorage.setItem('acceptedExtensions', JSON.stringify(savedAcceptances));
                    } 
                    else if (completedPayments[key] && !trip.extensionRequested) {
                        trip.extensionRequested = false;
                        trip.extensionStatus = 'Paid';
                        trip.isExtended = true;
                        delete savedAcceptances[key];
                        localStorage.setItem('acceptedExtensions', JSON.stringify(savedAcceptances));
                    } 
                    else if (savedAcceptances[key]) {
                        trip.extensionRequested = false;
                        trip.extensionStatus = 'Accepted';
                        delete savedRejections[key];
                        localStorage.setItem('rejectedExtensions', JSON.stringify(savedRejections));
                    }
                    else if (trip.extensionRequested && trip.extensionStatus === 'Pending') {
                        delete savedRejections[key];
                        localStorage.setItem('rejectedExtensions', JSON.stringify(savedRejections));
                        delete completedPayments[key];
                        localStorage.setItem('completedExtensionPayments', JSON.stringify(completedPayments));
                    }
                    
                    return trip;
                });

                setTrips(userTrips);
            })
            .catch(err => {
                console.error("Failed to fetch trips", err);
                setError('Failed to load your bookings.');
            });
    }, []);

    // 🌟 Handle uploading/changing user-specific profile picture
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result;
                setProfileImage(base64String);
                // Save strictly under this specific username key to prevent avatar sharing
                localStorage.setItem(`profileImage_${username}`, base64String);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleExtend = (trip) => {
        const currentUsername = localStorage.getItem('username');
        const uniqueKey = `${currentUsername}_${trip.bikeName}_${trip.pickupDate}`;
        
        const completedPayments = JSON.parse(localStorage.getItem('completedExtensionPayments') || '{}');
        delete completedPayments[uniqueKey];
        localStorage.setItem('completedExtensionPayments', JSON.stringify(completedPayments));

        const savedRejections = JSON.parse(localStorage.getItem('rejectedExtensions') || '{}');
        delete savedRejections[uniqueKey];
        localStorage.setItem('rejectedExtensions', JSON.stringify(savedRejections));

        navigate('/extend-booking', { state: { trip } });
    };

    const handleConfirmAndPay = (trip) => {
        const uniqueKey = `${username}_${trip.bikeName}_${trip.pickupDate}`;
        
        const additionalDays = trip.requestedExtraDays || 1;
        const extraCharge = trip.requestedExtraCharge || (additionalDays * (trip.dailyRate || 1000));
        
        const allHistories = JSON.parse(localStorage.getItem('adminExtensionHistories') || '{}');
        if (!allHistories[uniqueKey]) {
            allHistories[uniqueKey] = [];
        }
        allHistories[uniqueKey].push({ charge: extraCharge, days: additionalDays });
        localStorage.setItem('adminExtensionHistories', JSON.stringify(allHistories));

        const completedPayments = JSON.parse(localStorage.getItem('completedExtensionPayments') || '{}');
        completedPayments[uniqueKey] = true;
        localStorage.setItem('completedExtensionPayments', JSON.stringify(completedPayments));

        const dropoffDate = trip.requestedDropoff || trip.dropoffDate;
        const totalAmount = Number(trip.totalAmount || 0) + extraCharge;

        navigate('/extension-payment', { 
            state: {
                username: username,
                bikeName: trip.bikeName,
                dailyRate: trip.dailyRate || (trip.totalAmount / (trip.rentalDays || 1)),
                pickupDate: trip.pickupDate,
                dropoffDate: dropoffDate,
                rentalDays: (trip.rentalDays || 0) + additionalDays,
                additionalDays: additionalDays,
                extraCharge: extraCharge,
                amountPaidNow: extraCharge,
                totalAmount: totalAmount,
                isExtended: true,
                extensionStatus: 'Completed'
            } 
        });
    };

    if (error) {
        return (
            <div style={{ padding: '40px', fontFamily: 'Arial, sans-serif', textAlign: 'center', backgroundColor: isDarkMode ? '#090d16' : '#f8f9fa', minHeight: '80vh', color: isDarkMode ? '#f8fafc' : '#333333' }}>
                <h2>My Dashboard & Bookings</h2>
                <p style={{ color: '#ef4444', marginTop: '15px', fontWeight: 'bold' }}>{error}</p>
            </div>
        );
    }

   return (
        <div style={{ padding: '40px', fontFamily: 'Arial, sans-serif', maxWidth: '900px', margin: '0 auto', backgroundColor: isDarkMode ? '#090d16' : '#f8f9fa', minHeight: '80vh', color: isDarkMode ? '#f8fafc' : '#333333', transition: 'background-color 0.3s ease, color 0.3s ease' }}>
            
            {/* User Profile Header section with unique user-scoped image */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '30px', backgroundColor: isDarkMode ? '#1e293b' : '#ffffff', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                <div style={{ position: 'relative', cursor: 'pointer' }} onClick={() => fileInputRef.current?.click()}>
                    <img 
                        src={profileImage || 'https://via.placeholder.com/90?text=No+Photo'} 
                        alt="Profile" 
                        style={{ width: '90px', height: '90px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #0284c7' }}
                    />
                    <div style={{ position: 'absolute', bottom: 0, right: 0, backgroundColor: '#0284c7', color: 'white', borderRadius: '50%', padding: '4px 8px', fontSize: '10px' }}>📷</div>
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleImageChange} 
                        accept="image/*" 
                        style={{ display: 'none' }} 
                    />
                </div>
                <div>
                    <h2 style={{ color: isDarkMode ? '#ffffff' : '#1e293b', fontWeight: '800', margin: '0 0 5px 0' }}>My Dashboard & Bookings</h2>
                    <p style={{ color: isDarkMode ? '#cbd5e1' : '#555555', margin: 0 }}>Welcome back, <strong style={{ color: isDarkMode ? '#38bdf8' : '#0f172a' }}>{username}</strong>!</p>
                    <span style={{ fontSize: '12px', color: '#64748b', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => fileInputRef.current?.click()}>Change Profile Picture</span>
                </div>
            </div>

            <h3 style={{ color: isDarkMode ? '#f1f5f9' : '#1e293b', marginBottom: '15px' }}>Booking History ({trips.length})</h3>

            {trips.length === 0 ? (
                <p style={{ color: isDarkMode ? '#94a3b8' : '#666666', marginTop: '15px' }}>You haven't booked any bikes yet.</p>
            ) : (
                <div style={{ overflowX: 'auto', marginTop: '15px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', backgroundColor: isDarkMode ? '#1e293b' : '#ffffff', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', borderRadius: '10px', overflow: 'hidden', border: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}` }}>
                        <thead>
                            <tr style={{ backgroundColor: isDarkMode ? '#0f172a' : '#f1f3f5', borderBottom: `2px solid ${isDarkMode ? '#334155' : '#dee2e6'}`, color: isDarkMode ? '#f8fafc' : '#333333' }}>
                                <th style={{ padding: '14px 18px' }}>Bike Name</th>
                                <th style={{ padding: '14px 18px' }}>Pick-up Date</th>
                                <th style={{ padding: '14px 18px' }}>Drop-off Date</th>
                                <th style={{ padding: '14px 18px' }}>Duration</th>
                                <th style={{ padding: '14px 18px' }}>Total Paid</th>
                                <th style={{ padding: '14px 18px' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {trips.map((trip, index) => {
                                const isCompleted = trip.status === 'Completed';
                                const isPaidExtension = trip.extensionStatus === 'Paid';
                                const isAcceptedExtension = trip.extensionStatus === 'Accepted';
                                const isRejectedExtension = trip.extensionStatus === 'Rejected';
                                const isPendingExtension = trip.extensionRequested && trip.extensionStatus === 'Pending' && !isRejectedExtension;
                                const extDays = trip.additionalDays || trip.requestedExtraDays || trip.extraDays;

                                return (
                                    <tr key={index} style={{ borderBottom: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}`, color: isDarkMode ? '#cbd5e1' : '#495057', backgroundColor: isDarkMode ? '#1e293b' : '#ffffff' }}>
                                        <td style={{ padding: '14px 18px', fontWeight: 'bold', color: isDarkMode ? '#38bdf8' : '#0f172a' }}>{trip.bikeName}</td>
                                        <td style={{ padding: '14px 18px' }}>{trip.pickupDate}</td>
                                        <td style={{ padding: '14px 18px' }}>{trip.dropoffDate}</td>
                                        
                                        <td style={{ padding: '14px 18px' }}>
                                            <div>{trip.rentalDays} {trip.rentalDays === 1 ? 'Day' : 'Days'}</div>
                                            {trip.isExtended && (
                                                <span style={{ 
                                                    display: 'inline-block', marginTop: '4px', fontSize: '11px', 
                                                    backgroundColor: isDarkMode ? '#334155' : '#e2e3e5', 
                                                    color: isDarkMode ? '#f8fafc' : '#383d41', 
                                                    padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' 
                                                }}>
                                                    Extended {extDays ? `(+${extDays})` : ''}
                                                </span>
                                            )}
                                            {isPendingExtension && extDays && !trip.isExtended && (
                                                <span style={{ 
                                                    display: 'block', marginTop: '4px', fontSize: '11px', 
                                                    color: '#fbbf24', fontWeight: 'bold' 
                                                }}>
                                                    Extended Request (+{extDays})
                                                </span>
                                            )}
                                        </td>
                                        
                                        <td style={{ padding: '14px 18px', color: isDarkMode ? '#34d399' : '#28a745', fontWeight: 'bold' }}>₹{trip.totalAmount}</td>
                                        <td style={{ padding: '14px 18px' }}>
                                            {isCompleted ? (
                                                <span style={{ display: 'inline-block', fontSize: '12px', backgroundColor: isDarkMode ? '#064e3b' : '#d1fae5', color: isDarkMode ? '#34d399' : '#065f46', padding: '6px 12px', borderRadius: '6px', fontWeight: 'bold' }}>Completed ✅</span>
                                            ) : isPaidExtension ? (
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-start' }}>
                                                    <span style={{ display: 'inline-block', fontSize: '12px', backgroundColor: isDarkMode ? '#064e3b' : '#d1fae5', color: isDarkMode ? '#34d399' : '#065f46', padding: '6px 10px', borderRadius: '6px', fontWeight: 'bold' }}>Extension Paid ✅</span>
                                                    <button onClick={() => handleExtend(trip)} style={{ padding: '8px 14px', backgroundColor: isDarkMode ? '#334155' : '#e2e8f0', color: isDarkMode ? '#ffffff' : '#1e293b', border: `1px solid ${isDarkMode ? '#475569' : '#cbd5e1'}`, borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>Extend Date</button>
                                                </div>
                                            ) : isAcceptedExtension ? (
                                                <button onClick={() => handleConfirmAndPay(trip)} style={{ padding: '8px 14px', backgroundColor: '#10b981', color: '#ffffff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}>Confirm & Pay</button>
                                            ) : isRejectedExtension ? (
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-start' }}>
                                                    <span style={{ fontSize: '12px', color: '#ef4444', fontWeight: 'bold' }}>Extension Rejected ❌</span>
                                                    <button onClick={() => handleExtend(trip)} style={{ padding: '8px 14px', backgroundColor: isDarkMode ? '#334155' : '#e2e8f0', color: isDarkMode ? '#ffffff' : '#1e293b', border: `1px solid ${isDarkMode ? '#475569' : '#cbd5e1'}`, borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>Extend Date</button>
                                                </div>
                                            ) : isPendingExtension ? (
                                                <span style={{ display: 'inline-block', fontSize: '12px', backgroundColor: isDarkMode ? '#78350f' : '#fef3c7', color: isDarkMode ? '#fbbf24' : '#92400e', padding: '6px 12px', borderRadius: '6px', fontWeight: 'bold' }}>Extended request updating... ⏳</span>
                                            ) : (
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-start' }}>
                                                    <button onClick={() => handleExtend(trip)} style={{ padding: '8px 14px', backgroundColor: isDarkMode ? '#334155' : '#e2e8f0', color: isDarkMode ? '#ffffff' : '#1e293b', border: `1px solid ${isDarkMode ? '#475569' : '#cbd5e1'}`, borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>Extend Date</button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}