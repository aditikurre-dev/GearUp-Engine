import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api';

export default function AdminDashboard() {
    const [bookings, setBookings] = useState([]);
    const [toastMessage, setToastMessage] = useState('');
    const [supportRequests, setSupportRequests] = useState([]);
    
    // Track disabled/processed support request keys
    const [disabledRequests, setDisabledRequests] = useState(() => {
        return JSON.parse(localStorage.getItem('disabledSupportReqs') || '{}');
    });

    const navigate = useNavigate();

    const isDarkMode = localStorage.getItem('theme') === 'dark';
    const currentUser = localStorage.getItem('username');
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';

    useEffect(() => {
        if (!isLoggedIn || currentUser?.toLowerCase() !== 'admin') {
            navigate('/login');
            return;
        }

        fetchBookings();
    }, [isLoggedIn, currentUser, navigate]);

    useEffect(() => {
        if (toastMessage) {
            const timer = setTimeout(() => setToastMessage(''), 3000);
            return () => clearTimeout(timer);
        }
    }, [toastMessage]);

    useEffect(() => {
        fetchSupportRequests();
        const interval = setInterval(fetchSupportRequests, 5000); // Poll every 5s for live updates
        return () => clearInterval(interval);
    }, []);

    const fetchSupportRequests = async () => {
        try {
            const response = await API.get('/rentals/admin/support-requests');
            setSupportRequests(response.data);
        } catch (err) {
            console.error("Error fetching support requests", err);
        }
    };

    const fetchBookings = () => {
        API.get('/rentals/admin/bookings')
            .then(response => {
                let fetchedBookings = response.data;
                const savedRejections = JSON.parse(localStorage.getItem('rejectedExtensions') || '{}');
                const savedAcceptances = JSON.parse(localStorage.getItem('acceptedExtensions') || '{}');
                const allExtensionHistories = JSON.parse(localStorage.getItem('adminExtensionHistories') || '{}');
                
                fetchedBookings = fetchedBookings.map(b => {
                    const key = `${b.username}_${b.bikeName}_${b.pickupDate}`;
                    
                    if (allExtensionHistories[key]) {
                        b.extensionHistory = allExtensionHistories[key];
                    }

                    if (savedRejections[key]) {
                        b.extensionRequested = false;
                        b.extensionStatus = 'Rejected';
                    } else if (savedAcceptances[key]) {
                        b.extensionRequested = false;
                        b.extensionStatus = 'Accepted';
                    }
                    return b;
                });

                setBookings(fetchedBookings);
            })
            .catch(err => {
                console.error("Failed to load admin bookings", err);
            });
    };

    const handleDropoff = async (index) => {
        try {
            await API.post('/rentals/admin/complete-booking', { index });
            setToastMessage('Booking marked as Completed! ✅');
            
            const updated = [...bookings];
            updated[index].status = 'Completed';
            setBookings(updated);
        } catch (err) {
            console.error("Drop-off error:", err);
            const updated = [...bookings];
            updated[index].status = 'Completed';
            setBookings(updated);
            setToastMessage('Booking marked as Completed! ✅');
        }
    };

    // 🌟 Handle Accept Extension
    const handleAcceptExtension = (booking, index) => {
        const key = `${booking.username}_${booking.bikeName}_${booking.pickupDate}`;
        const savedAcceptances = JSON.parse(localStorage.getItem('acceptedExtensions') || '{}');
        savedAcceptances[key] = true;
        localStorage.setItem('acceptedExtensions', JSON.stringify(savedAcceptances));

        const savedRejections = JSON.parse(localStorage.getItem('rejectedExtensions') || '{}');
        delete savedRejections[key];
        localStorage.setItem('rejectedExtensions', JSON.stringify(savedRejections));

        // Notify user via chat notifications
        const chatKey = `chat_notifications_${booking.username}`;
        const existingNotifs = JSON.parse(localStorage.getItem(chatKey) || '[]');
        existingNotifs.push({
            sender: 'bot',
            text: `✅ Your extension request for ${booking.bikeName} has been accepted by admin!`
        });
        localStorage.setItem(chatKey, JSON.stringify(existingNotifs));

        const updated = [...bookings];
        updated[index].extensionRequested = false;
        updated[index].extensionStatus = 'Accepted';
        setBookings(updated);
        setToastMessage(`Extension accepted for ${booking.username}! ✅`);
    };

    // 🌟 Handle Reject Extension (Logs rejection in history list)
    const handleRejectExtension = (booking, index) => {
        const key = `${booking.username}_${booking.bikeName}_${booking.pickupDate}`;
        const savedRejections = JSON.parse(localStorage.getItem('rejectedExtensions') || '{}');
        savedRejections[key] = true;
        localStorage.setItem('rejectedExtensions', JSON.stringify(savedRejections));

        const savedAcceptances = JSON.parse(localStorage.getItem('acceptedExtensions') || '{}');
        delete savedAcceptances[key];
        localStorage.setItem('acceptedExtensions', JSON.stringify(savedAcceptances));

        const extraCharge = booking.requestedExtraCharge || booking.extraCharge || booking.additionalCharge || 0;
        const extraDays = booking.requestedExtraDays || booking.additionalDays || booking.extraDays || 0;

        // Log rejection into admin extension history list
        const allHistories = JSON.parse(localStorage.getItem('adminExtensionHistories') || '{}');
        if (!allHistories[key]) {
            allHistories[key] = [];
        }
        allHistories[key].push({ charge: extraCharge, days: extraDays, status: 'Rejected' });
        localStorage.setItem('adminExtensionHistories', JSON.stringify(allHistories));

        // Notify user via chat notifications
        const chatKey = `chat_notifications_${booking.username}`;
        const existingNotifs = JSON.parse(localStorage.getItem(chatKey) || '[]');
        existingNotifs.push({
            sender: 'bot',
            text: `❌ Your extension request for ${booking.bikeName} has been rejected by admin.`
        });
        localStorage.setItem(chatKey, JSON.stringify(existingNotifs));

        const updated = [...bookings];
        updated[index].extensionRequested = false;
        updated[index].extensionStatus = 'Rejected';
        updated[index].extensionHistory = allHistories[key];
        setBookings(updated);
        setToastMessage(`Extension rejected for ${booking.username}. ❌`);
    };

    const getRequestKey = (req, idx) => `${req.username}_${req.bikeName}_${req.topic}_${idx}`;

    const handleAdminCancelBooking = async (req, idx) => {
        const reqKey = getRequestKey(req, idx);
        try {
            const bookingIndex = bookings.findIndex(
                b => b.username === req.username && b.bikeName === req.bikeName && b.status !== 'Completed'
            );

            if (bookingIndex !== -1) {
                await handleDropoff(bookingIndex);
            }

            const chatKey = `chat_notifications_${req.username}`;
            const existingNotifs = JSON.parse(localStorage.getItem(chatKey) || '[]');
            existingNotifs.push({
                sender: 'bot',
                text: `⚠️ Your booking of bike: ${req.bikeName} has been canceled by admin.`
            });
            localStorage.setItem(chatKey, JSON.stringify(existingNotifs));

            const updatedDisabled = { ...disabledRequests, [reqKey]: true };
            setDisabledRequests(updatedDisabled);
            localStorage.setItem('disabledSupportReqs', JSON.stringify(updatedDisabled));

            setToastMessage(`Booking for ${req.bikeName} canceled & user notified! ✅`);
        } catch (err) {
            console.error("Admin cancel booking error:", err);
            setToastMessage('Failed to cancel booking.');
        }
    };

    const handleRefundResponse = (req, idx) => {
        const reqKey = getRequestKey(req, idx);
        try {
            const chatKey = `chat_notifications_${req.username}`;
            const existingNotifs = JSON.parse(localStorage.getItem(chatKey) || '[]');
            
            existingNotifs.push({
                sender: 'bot',
                text: 'Your refund will receive you soon'
            });
            
            localStorage.setItem(chatKey, JSON.stringify(existingNotifs));

            const updatedDisabled = { ...disabledRequests, [reqKey]: true };
            setDisabledRequests(updatedDisabled);
            localStorage.setItem('disabledSupportReqs', JSON.stringify(updatedDisabled));

            setToastMessage(`Refund update sent to ${req.username}! ✅`);
        } catch (err) {
            console.error("Refund response error:", err);
            setToastMessage('Failed to send refund update.');
        }
    };

    const handleBikeComplaintResponse = (req, idx) => {
        const reqKey = getRequestKey(req, idx);
        try {
            const chatKey = `chat_notifications_${req.username}`;
            const existingNotifs = JSON.parse(localStorage.getItem(chatKey) || '[]');
            
            existingNotifs.push({
                sender: 'bot',
                text: 'Sorry for inconvenience, will look into it'
            });
            
            localStorage.setItem(chatKey, JSON.stringify(existingNotifs));

            const updatedDisabled = { ...disabledRequests, [reqKey]: true };
            setDisabledRequests(updatedDisabled);
            localStorage.setItem('disabledSupportReqs', JSON.stringify(updatedDisabled));

            setToastMessage(`Complaint response sent to ${req.username}! ✅`);
        } catch (err) {
            console.error("Bike complaint response error:", err);
            setToastMessage('Failed to send complaint response.');
        }
    };

    const handleOtherQueryResponse = (req, idx) => {
        const reqKey = getRequestKey(req, idx);
        try {
            const chatKey = `chat_notifications_${req.username}`;
            const existingNotifs = JSON.parse(localStorage.getItem(chatKey) || '[]');
            
            existingNotifs.push({
                sender: 'bot',
                text: 'Sorry for inconvenience, will look into it'
            });
            
            localStorage.setItem(chatKey, JSON.stringify(existingNotifs));

            const updatedDisabled = { ...disabledRequests, [reqKey]: true };
            setDisabledRequests(updatedDisabled);
            localStorage.setItem('disabledSupportReqs', JSON.stringify(updatedDisabled));

            setToastMessage(`Resolution sent to ${req.username}! ✅`);
        } catch (err) {
            console.error("Other query response error:", err);
            setToastMessage('Failed to send response.');
        }
    };

    if (!isLoggedIn || currentUser?.toLowerCase() !== 'admin') {
        return null;
    }

    return (
        <div style={{ 
            width: '100%',
            minHeight: '100vh',
            margin: 0,
            padding: '40px 30px',
            boxSizing: 'border-box',
            backgroundColor: isDarkMode ? '#090d16' : '#f8f9fa',
            color: isDarkMode ? '#f8fafc' : '#333333', 
            transition: 'background-color 0.3s ease, color 0.3s ease',
            position: 'relative'
        }}>
            {toastMessage && (
                <div style={{
                    position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)',
                    backgroundColor: '#10b981', color: 'white', padding: '12px 24px', 
                    borderRadius: '6px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', 
                    fontWeight: 'bold', zIndex: 9999, fontSize: '14px', textAlign: 'center'
                }}>
                    {toastMessage}
                </div>
            )}

            <div style={{ marginBottom: '30px', textAlign: 'center' }}>
                <h2 style={{ color: isDarkMode ? '#ffffff' : '#1e293b', fontWeight: '800', marginBottom: '5px' }}>
                    🔒 Admin Control Panel
                </h2>
                <p style={{ color: isDarkMode ? '#cbd5e1' : '#555555', fontSize: '14px' }}>
                    Welcome, <strong>{currentUser}</strong>. Managing active system bookings, extensions, and trip drop-offs.
                </p>
            </div>

            {/* LIVE SUPPORT TICKETS SECTION */}
            <div style={{ marginBottom: '35px' }}>
                <h3 style={{ color: isDarkMode ? '#f1f5f9' : '#1e293b', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    💬 Live Chat Support Requests ({supportRequests.length})
                </h3>

                {supportRequests.length === 0 ? (
                    <div style={{
                        padding: '16px', borderRadius: '8px', 
                        backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
                        border: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}`,
                        color: isDarkMode ? '#94a3b8' : '#666666', fontSize: '14px'
                    }}>
                        No active support queries from chat at the moment.
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '15px' }}>
                        {supportRequests.map((req, idx) => {
                            const reqKey = getRequestKey(req, idx);
                            const isActionDisabled = disabledRequests[reqKey];

                            return (
                                <div key={idx} style={{
                                    padding: '16px', borderRadius: '10px',
                                    backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
                                    border: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}`,
                                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                                    display: 'flex', flexDirection: 'column', gap: '10px'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{
                                            backgroundColor: '#0284c7', color: 'white', padding: '3px 8px',
                                            borderRadius: '4px', fontSize: '11px', fontWeight: 'bold'
                                        }}>
                                            {req.topic}
                                        </span>
                                        <span style={{ fontSize: '11px', color: isDarkMode ? '#94a3b8' : '#888888' }}>
                                            {new Date(req.timestamp).toLocaleTimeString()}
                                        </span>
                                    </div>
                                    <div style={{ fontSize: '14px', fontWeight: 'bold', color: isDarkMode ? '#f8fafc' : '#1e293b' }}>
                                        Rider: {req.username}
                                    </div>
                                    <div style={{ fontSize: '13px', color: isDarkMode ? '#cbd5e1' : '#475569' }}>
                                        Selected Bike: <strong style={{ color: isDarkMode ? '#38bdf8' : '#0284c7' }}>{req.bikeName}</strong>
                                    </div>

                                    {req.userProblem && (
                                        <div style={{ 
                                            fontSize: '13px', 
                                            backgroundColor: isDarkMode ? '#0f172a' : '#f8f9fa', 
                                            padding: '8px 10px', 
                                            borderRadius: '6px', 
                                            border: `1px dashed ${isDarkMode ? '#475569' : '#cbd5e1'}`,
                                            color: isDarkMode ? '#e2e8f0' : '#333333' 
                                        }}>
                                            <strong>Query:</strong> {req.userProblem}
                                        </div>
                                    )}

                                    {req.topic === 'Cancel Booking' && req.bikeName !== 'General / None' && (
                                        <button
                                            onClick={() => handleAdminCancelBooking(req, idx)}
                                            disabled={isActionDisabled}
                                            style={{
                                                marginTop: '4px', padding: '8px 12px', 
                                                backgroundColor: isActionDisabled ? '#64748b' : '#dc3545',
                                                color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold',
                                                cursor: isActionDisabled ? 'not-allowed' : 'pointer', fontSize: '12px', textAlign: 'center',
                                                opacity: isActionDisabled ? 0.7 : 1
                                            }}
                                        >
                                            {isActionDisabled ? 'Cancelled & Handled ✓' : 'Cancel Booking & Drop-off'}
                                        </button>
                                    )}

                                    {req.topic === 'Refund Pending' && (
                                        <button
                                            onClick={() => handleRefundResponse(req, idx)}
                                            disabled={isActionDisabled}
                                            style={{
                                                marginTop: '4px', padding: '8px 12px', 
                                                backgroundColor: isActionDisabled ? '#64748b' : '#0284c7',
                                                color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold',
                                                cursor: isActionDisabled ? 'not-allowed' : 'pointer', fontSize: '12px', textAlign: 'center',
                                                opacity: isActionDisabled ? 0.7 : 1
                                            }}
                                        >
                                            {isActionDisabled ? 'Refund Update Sent ✓' : 'Send Refund Update'}
                                        </button>
                                    )}

                                    {req.topic === 'Bike Complaint' && (
                                        <button
                                            onClick={() => handleBikeComplaintResponse(req, idx)}
                                            disabled={isActionDisabled}
                                            style={{
                                                marginTop: '4px', padding: '8px 12px', 
                                                backgroundColor: isActionDisabled ? '#64748b' : '#0284c7',
                                                color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold',
                                                cursor: isActionDisabled ? 'not-allowed' : 'pointer', fontSize: '12px', textAlign: 'center',
                                                opacity: isActionDisabled ? 0.7 : 1
                                            }}
                                        >
                                            {isActionDisabled ? 'Response Sent ✓' : 'Send Resolution Update'}
                                        </button>
                                    )}

                                    {req.topic === 'Other Queries' && (
                                        <button
                                            onClick={() => handleOtherQueryResponse(req, idx)}
                                            disabled={isActionDisabled}
                                            style={{
                                                marginTop: '4px', padding: '8px 12px', 
                                                backgroundColor: isActionDisabled ? '#64748b' : '#0284c7',
                                                color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold',
                                                cursor: isActionDisabled ? 'not-allowed' : 'pointer', fontSize: '12px', textAlign: 'center',
                                                opacity: isActionDisabled ? 0.7 : 1
                                            }}
                                        >
                                            {isActionDisabled ? 'Response Sent ✓' : 'Send Resolution Update'}
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <h3 style={{ color: isDarkMode ? '#f1f5f9' : '#1e293b', marginBottom: '15px' }}>
                Active System Bookings ({bookings.length})
            </h3>

            {bookings.length === 0 ? (
                <p style={{ color: isDarkMode ? '#94a3b8' : '#666666' }}>No active bookings found in the system.</p>
            ) : (
                <div style={{ overflowX: 'auto', width: '100%' }}>
                    <table style={{ 
                        width: '100%', borderCollapse: 'collapse', textAlign: 'left', 
                        backgroundColor: isDarkMode ? '#1e293b' : '#ffffff', 
                        borderRadius: '10px', overflow: 'hidden',
                        border: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}`,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
                    }}>
                        <thead>
                            <tr style={{ backgroundColor: isDarkMode ? '#0f172a' : '#f1f3f5', color: isDarkMode ? '#f8fafc' : '#333333' }}>
                                <th style={{ padding: '14px 16px' }}>Rider Username</th>
                                <th style={{ padding: '14px 16px' }}>Bike Booked</th>
                                <th style={{ padding: '14px 16px' }}>Pick-up Date</th>
                                <th style={{ padding: '14px 16px' }}>Drop-off Date</th>
                                <th style={{ padding: '14px 16px' }}>Duration</th>
                                <th style={{ padding: '14px 16px' }}>Extension Charge</th>
                                <th style={{ padding: '14px 16px' }}>Total Amount</th>
                                <th style={{ padding: '14px 16px', textAlign: 'center' }}>Action / Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bookings.map((b, idx) => {
                                const isCompleted = b.status === 'Completed';
                                const extraCharge = b.requestedExtraCharge || b.extraCharge || b.additionalCharge;
                                const extraDays = b.requestedExtraDays || b.additionalDays || b.extraDays;

                                return (
                                    <tr key={idx} style={{ borderBottom: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}` }}>
                                        <td style={{ padding: '14px 16px', fontWeight: 'bold' }}>
                                            <Link 
                                                to={`/rider-details/${b.username}`} 
                                                state={{ username: b.username }}
                                                style={{ color: isDarkMode ? '#38bdf8' : '#0284c7', textDecoration: 'none', fontWeight: 'bold' }}
                                            >
                                                {b.username}
                                            </Link>
                                        </td>
                                        <td style={{ padding: '14px 16px' }}>{b.bikeName}</td>
                                        <td style={{ padding: '14px 16px' }}>{b.pickupDate}</td>
                                        <td style={{ padding: '14px 16px' }}>{b.dropoffDate}</td>
                                        <td style={{ padding: '14px 16px' }}>{b.rentalDays} Days</td>
                                        <td style={{ padding: '14px 16px', fontWeight: 'bold' }}>
                                            {b.extensionHistory && b.extensionHistory.length > 0 ? (
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                    {b.extensionHistory.map((item, hIdx) => (
                                                        <span key={hIdx} style={{ color: item.status === 'Rejected' ? '#dc3545' : '#28a745', fontSize: '13px', textDecoration: item.status === 'Rejected' ? 'line-through' : 'none' }}>
                                                            {item.status === 'Rejected' ? `❌ Rejected: +₹${item.charge} (${item.days} Days)` : `+₹${item.charge} (${item.days} Days)`}
                                                        </span>
                                                    ))}
                                                </div>
                                            ) : (b.extensionRequested || extraCharge) ? (
                                                <span style={{ color: '#d97706' }}>
                                                    +₹{extraCharge || 0} {extraDays ? `(${extraDays} Days)` : ''}
                                                </span>
                                            ) : (
                                                '—'
                                            )}
                                        </td>
                                        <td style={{ padding: '14px 16px', color: '#28a745', fontWeight: 'bold' }}>₹{b.totalAmount}</td>
                                        <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                                            {isCompleted ? (
                                                <span style={{ backgroundColor: '#d1fae5', color: '#065f46', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold' }}>
                                                    Completed ✅
                                                </span>
                                            ) : b.extensionStatus === 'Accepted' ? (
                                                <span style={{ backgroundColor: '#d1fae5', color: '#065f46', padding: '6px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold' }}>
                                                    Extension Accepted ✅
                                                </span>
                                            ) : b.extensionStatus === 'Rejected' ? (
                                                <span style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '6px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold' }}>
                                                    Extension Rejected ❌
                                                </span>
                                            ) : (b.extensionRequested || extraCharge) ? (
                                                <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                                                    <button 
                                                        onClick={() => handleAcceptExtension(b, idx)}
                                                        style={{ padding: '6px 10px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '11px' }}
                                                    >
                                                        Accept
                                                    </button>
                                                    <button 
                                                        onClick={() => handleRejectExtension(b, idx)}
                                                        style={{ padding: '6px 10px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '11px' }}
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            ) : (
                                                <button 
                                                    onClick={() => handleDropoff(idx)}
                                                    style={{ padding: '8px 14px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}
                                                >
                                                    Drop-off
                                                </button>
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