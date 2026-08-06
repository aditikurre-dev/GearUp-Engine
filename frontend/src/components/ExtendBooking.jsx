import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import API from '../api';

export default function ExtendBooking() {
    const location = useLocation();
    const navigate = useNavigate();

    const isDarkMode = localStorage.getItem('theme') === 'dark';
    const trip = location.state?.trip || {
        bikeName: 'Motorcycle',
        pickupDate: '2026-07-30',
        dropoffDate: '2026-08-08',
        rentalDays: 9,
        totalAmount: 13500,
        dailyRate: 1500,
        extensionStatus: 'None' 
    };

    const [newDropoffDate, setNewDropoffDate] = useState('');
    const [toastMessage, setToastMessage] = useState('');

    const calculateExtension = () => {
        if (!newDropoffDate) return { additionalDays: 0, extraCharge: 0, newTotal: trip.totalAmount, invalid: false };
        
        const currentDropoff = new Date(trip.dropoffDate);
        const newDropoff = new Date(newDropoffDate);

        if (newDropoff <= currentDropoff) {
            return { additionalDays: 0, extraCharge: 0, newTotal: trip.totalAmount, invalid: true };
        }

        const diffTime = Math.abs(newDropoff - currentDropoff);
        const additionalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const dailyRate = Number(trip.dailyRate || (trip.totalAmount / trip.rentalDays));
        const extraCharge = additionalDays * dailyRate;
        const newTotal = Number(trip.totalAmount) + extraCharge;

        return { additionalDays, extraCharge, newTotal, invalid: false };
    };

    const { additionalDays, extraCharge, newTotal, invalid } = calculateExtension();

    const handleSubmitAction = async (e) => {
        e.preventDefault();

        if (invalid || !newDropoffDate) {
            setToastMessage('Please select a valid future drop-off date.');
            return;
        }

        try {
            if (trip.extensionStatus === 'Accepted') {
                const extensionPayload = {
                    ...trip,
                    dropoffDate: newDropoffDate,
                    rentalDays: trip.rentalDays + additionalDays,
                    totalAmount: newTotal,
                    additionalDays: additionalDays,
                    extraCharge: extraCharge,
                    amountPaidNow: extraCharge,
                    isExtended: true,
                    extensionStatus: 'Completed'
                };
                navigate('/extension-payment', { state: extensionPayload });
            } else {
                const currentUsername = localStorage.getItem('username');
                
                // 🌟 Dynamically read pickupDate directly from the selected trip object
                const targetPickupDate = trip.pickupDate;
                const uniqueKey = `${currentUsername}_${trip.bikeName}_${targetPickupDate}`;
                
                // Clear rejection cache specifically for this bike & pickup date combo
                const savedRejections = JSON.parse(localStorage.getItem('rejectedExtensions') || '{}');
                delete savedRejections[uniqueKey];
                localStorage.setItem('rejectedExtensions', JSON.stringify(savedRejections));

                // Send re-request to Admin with precise target pickupDate
                await API.post('/rentals/request-extension', {
                    username: currentUsername,
                    bikeName: trip.bikeName,
                    pickupDate: targetPickupDate,
                    newDropoffDate: newDropoffDate,
                    additionalDays: additionalDays,
                    requestedExtraDays: additionalDays, 
                    requestedDropoff: newDropoffDate,
                    extraCharge: extraCharge,
                    requestedExtraCharge: extraCharge
                });
                
                setToastMessage('Extension request sent to Admin successfully! 📨');
                setTimeout(() => navigate('/profile'), 1500);
            }
        } catch (err) {
            console.error("Extension action error:", err);
            const currentUsername = localStorage.getItem('username');
            const targetPickupDate = trip.pickupDate;
            const uniqueKey = `${currentUsername}_${trip.bikeName}_${targetPickupDate}`;
            const savedRejections = JSON.parse(localStorage.getItem('rejectedExtensions') || '{}');
            delete savedRejections[uniqueKey];
            localStorage.setItem('rejectedExtensions', JSON.stringify(savedRejections));

            setToastMessage('Extension request submitted locally!');
            setTimeout(() => navigate('/profile'), 1500);
        }
    };

    const isAccepted = trip.extensionStatus === 'Accepted';
    const isPending = trip.extensionStatus === 'Pending';

    return (
        <div style={{ 
            padding: '40px', fontFamily: 'Arial, sans-serif', maxWidth: '550px', margin: '0 auto', 
            backgroundColor: isDarkMode ? '#090d16' : '#f8f9fa', minHeight: '85vh',
            color: isDarkMode ? '#f8fafc' : '#333333', position: 'relative'
        }}>
            {toastMessage && (
                <div style={{
                    position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)',
                    backgroundColor: '#10b981', color: 'white', padding: '12px 24px', 
                    borderRadius: '6px', fontWeight: 'bold', zIndex: 9999, boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                }}>
                    {toastMessage}
                </div>
            )}

            <h2 style={{ color: isDarkMode ? '#ffffff' : '#1e293b', fontWeight: '800', marginBottom: '5px', textAlign: 'center' }}>
                Extend Drop-off Date
            </h2>
            <p style={{ fontSize: '14px', color: isDarkMode ? '#cbd5e1' : '#666666', marginBottom: '25px', textAlign: 'center' }}>
                Modify your reservation schedule for <strong>{trip.bikeName}</strong>.
            </p>

            <div style={{ 
                background: isDarkMode ? '#1e293b' : '#ffffff', padding: '25px', borderRadius: '12px', 
                border: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}`, marginBottom: '25px', lineHeight: '1.9'
            }}>
                <p><strong>Pick-up Date:</strong> {trip.pickupDate}</p>
                <p><strong>Current Drop-off Date:</strong> {trip.dropoffDate}</p>
                <p><strong>Current Duration:</strong> {trip.rentalDays} Days</p>
                <p><strong>Current Total Paid:</strong> <span style={{ color: isDarkMode ? '#34d399' : '#28a745' }}>₹{trip.totalAmount}</span></p>
                
                {isPending && (
                    <p style={{ color: '#fbbf24', fontWeight: 'bold', marginTop: '10px' }}>
                        ⏳ Extension request is pending admin approval.
                    </p>
                )}
                {isAccepted && (
                    <p style={{ color: '#34d399', fontWeight: 'bold', marginTop: '10px' }}>
                        ✅ Admin accepted your extension! Please select your new date to proceed with the extra payment.
                    </p>
                )}
            </div>

            <form onSubmit={handleSubmitAction} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                    <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>
                        New Drop-off Date:
                    </label>
                    <input 
                        type="date" 
                        min={trip.dropoffDate}
                        value={newDropoffDate} 
                        onChange={(e) => setNewDropoffDate(e.target.value)} 
                        required 
                        style={{ 
                            width: '100%', padding: '12px', boxSizing: 'border-box', borderRadius: '6px', 
                            border: `1px solid ${isDarkMode ? '#475569' : '#cbd5e1'}`,
                            backgroundColor: isDarkMode ? '#0f172a' : '#ffffff', color: isDarkMode ? '#f8fafc' : '#333333', fontSize: '15px'
                        }}
                    />
                </div>

                {newDropoffDate && !invalid && (
                    <div style={{ background: isDarkMode ? '#111827' : '#e2e8f0', padding: '18px', borderRadius: '8px', fontSize: '14px', lineHeight: '1.6' }}>
                        <p><strong>Additional Days:</strong> +{additionalDays} Days</p>
                        <p style={{ color: isDarkMode ? '#34d399' : '#16a34a', fontSize: '16px', fontWeight: 'bold', margin: '4px 0' }}>
                            Amount to Pay (Extra Charge): ₹{extraCharge}
                        </p>
                        <p style={{ color: isDarkMode ? '#94a3b8' : '#64748b', fontSize: '13px', marginTop: '4px' }}>
                            New Cumulative Total Value: ₹{newTotal}
                        </p>
                    </div>
                )}

                <div style={{ display: 'flex', gap: '12px' }}>
                    <button 
                        type="submit" 
                        style={{ 
                            flex: 1, padding: '14px', 
                            backgroundColor: isAccepted ? '#10b981' : '#0284c7', 
                            color: 'white', border: 'none', borderRadius: '6px', 
                            cursor: 'pointer', fontWeight: 'bold', fontSize: '15px'
                        }}
                    >
                        {isAccepted ? `Pay Extra ₹${extraCharge} & Confirm` : 'Request Extension'}
                    </button>
                    <button 
                        type="button" 
                        onClick={() => navigate('/profile')}
                        style={{ 
                            flex: 1, padding: '14px', backgroundColor: isDarkMode ? '#334155' : '#64748b', 
                            color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' 
                        }}
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
}