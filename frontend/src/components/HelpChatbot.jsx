import React, { useState, useRef, useEffect } from 'react';
import API from '../api';

export default function HelpChatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { sender: 'bot', text: 'Hi there! 👋 Welcome to RideHelp Support. What can we help you with today? Please select a topic below:' }
    ]);
    const [selectedTopic, setSelectedTopic] = useState(null);
    const [waitingForReason, setWaitingForReason] = useState(false);
    const [userBikes, setUserBikes] = useState([]);
    const [inputMessage, setInputMessage] = useState('');
    const chatEndRef = useRef(null);
    const isDarkMode = localStorage.getItem('theme') === 'dark';

    const currentUser = localStorage.getItem('username') || 'Anuj';

    // 🌟 Poll localStorage to receive automated admin cancellation notifications in real-time
    useEffect(() => {
        const checkAdminMessages = () => {
            const chatKey = `chat_notifications_${currentUser}`;
            const storedNotifs = JSON.parse(localStorage.getItem(chatKey) || '[]');
            if (storedNotifs.length > 0) {
                setMessages(prev => [...prev, ...storedNotifs]);
                localStorage.removeItem(chatKey); // Clear after pulling
                setIsOpen(true); // Open chat automatically when admin takes action
            }
        };

        const interval = setInterval(checkAdminMessages, 2000);
        return () => clearInterval(interval);
    }, [currentUser]);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
        }
    }, [messages, isOpen, userBikes]);

    const handleOptionSelect = (option) => {
        const userMessage = { sender: 'user', text: option };
        setSelectedTopic(option);
        setUserBikes([]); 
        setWaitingForReason(true);

        setMessages((prev) => [
            ...prev,
            userMessage,
            { sender: 'bot', text: `Got it. Could you please share the reason regarding your "${option}" request?` }
        ]);
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!inputMessage.trim()) return;

        const userText = inputMessage;
        const newMessages = [...messages, { sender: 'user', text: userText }];
        setMessages(newMessages);
        setInputMessage('');

        if (waitingForReason) {
            setWaitingForReason(false);

            try {
                const response = await API.get(`/rentals/trips?username=${currentUser}`);
                const activeTrips = response.data.filter(trip => trip.status !== 'Completed');

                if (activeTrips && activeTrips.length > 0) {
                    const bikeNames = activeTrips.map(trip => trip.bikeName);
                    setUserBikes(bikeNames);
                    setMessages((prev) => [
                        ...prev,
                        { sender: 'bot', text: 'Please select the specific bike related to this request from the options below:' }
                    ]);
                } else {
                    setUserBikes([]);
                    await sendSupportToBackend(selectedTopic, 'General / None', userText);
                    setMessages((prev) => [
                        ...prev,
                        { sender: 'bot', text: `No active bike bookings found. Connecting to admin...` },
                        { sender: 'bot', text: 'Connecting you to an admin executive... Please hold on for a moment! 🔄' }
                    ]);
                    setSelectedTopic(null);
                }
            } catch (err) {
                console.error("Failed to fetch user trips:", err);
                setUserBikes(['Royal Enfield Hunter 350', 'Royal Enfield Classic 350 Reborn']); 
                setMessages((prev) => [
                    ...prev,
                    { sender: 'bot', text: 'Please select the specific bike related to this request:' }
                ]);
            }
        }
    };

    const handleBikeSelect = async (bikeName) => {
        const userMessage = { sender: 'user', text: bikeName };
        const currentTopic = selectedTopic;
        setUserBikes([]); 
        setSelectedTopic(null);

        const actionPhrase = currentTopic ? currentTopic.toLowerCase() : 'support';

        try {
            await API.post('/rentals/support/request', {
                username: currentUser,
                topic: currentTopic,
                bikeName: bikeName,
                reason: "User requested assistance via AI chat"
            });
        } catch (err) {
            console.error("Failed to sync support request with admin dashboard", err);
        }

        setMessages((prev) => [
            ...prev,
            userMessage,
            { sender: 'bot', text: `Selected bike: ${bikeName} to ${actionPhrase}` },
            { sender: 'bot', text: 'Connecting you to an admin executive... Please hold on for a moment! 🔄' }
        ]);
    };

    const sendSupportToBackend = async (topic, bike, reason) => {
        try {
            await API.post('/rentals/support/request', {
                username: currentUser,
                topic: topic,
                bikeName: bike,
                reason: reason
            });
        } catch (err) {
            console.error("Error posting support request", err);
        }
    };

    return (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 99999, fontFamily: 'system-ui, -apple-system, sans-serif' }}>
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    style={{
                        backgroundColor: '#0284c7', color: 'white', border: 'none',
                        borderRadius: '30px', padding: '14px 20px',
                        fontSize: '15px', fontWeight: '700', cursor: 'pointer', 
                        boxShadow: '0 4px 14px rgba(2, 132, 199, 0.4)',
                        display: 'flex', alignItems: 'center', gap: '8px'
                    }}
                >
                    💬 Live Chat
                </button>
            )}

            {isOpen && (
                <div style={{
                    width: '380px', height: '540px',
                    backgroundColor: isDarkMode ? '#121212' : '#ffffff',
                    borderRadius: '16px', boxShadow: '0 12px 40px rgba(0,0,0,0.2)',
                    display: 'flex', flexDirection: 'column', overflow: 'hidden',
                    border: `1px solid ${isDarkMode ? '#2c2c2c' : '#f0f0f0'}`
                }}>
                    <div style={{
                        backgroundColor: '#0284c7', color: 'white', padding: '16px 20px',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                    }}>
                        <div>
                            <h4 style={{ margin: 0, fontSize: '16px', fontWeight: '700' }}>RideHelp Support</h4>
                            <span style={{ fontSize: '11px', opacity: 0.9 }}>Typically replies instantly</span>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', width: '30px', height: '30px', borderRadius: '50%', cursor: 'pointer' }}
                        >
                            ✕
                        </button>
                    </div>

                    <div style={{
                        flex: 1, padding: '16px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px',
                        backgroundColor: isDarkMode ? '#181818' : '#f8f8f8'
                    }}>
                        {messages.map((msg, index) => (
                            <div key={index} style={{
                                alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                                backgroundColor: msg.sender === 'user' ? '#0284c7' : (isDarkMode ? '#2a2a2a' : '#ffffff'),
                                color: msg.sender === 'user' ? '#ffffff' : (isDarkMode ? '#e0e0e0' : '#1c1c1c'),
                                padding: '12px 16px', borderRadius: msg.sender === 'user' ? '14px 14px 2px 14px' : '14px 14px 14px 2px', 
                                maxWidth: '82%', fontSize: '13.5px', lineHeight: '1.5', whiteSpace: 'pre-line'
                            }}>
                                {msg.text}
                            </div>
                        ))}
                        <div ref={chatEndRef} />
                    </div>

                    {userBikes.length > 0 && (
                        <div style={{
                            padding: '12px 16px', backgroundColor: isDarkMode ? '#1a1a1a' : '#f0f9ff',
                            borderTop: `1px solid ${isDarkMode ? '#2c2c2c' : '#bae6fd'}`,
                            display: 'flex', flexDirection: 'column', gap: '6px'
                        }}>
                            <span style={{ fontSize: '11px', color: '#0284c7', fontWeight: '700' }}>Select your booked bike:</span>
                            {userBikes.map((bike, idx) => (
                                <button key={idx} onClick={() => handleBikeSelect(bike)} style={{
                                    padding: '8px 12px', backgroundColor: '#0284c7', color: 'white',
                                    border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', textAlign: 'left'
                                }}>
                                    🏍️ {bike}
                                </button>
                            ))}
                        </div>
                    )}

                    {waitingForReason && (
                        <form onSubmit={handleSendMessage} style={{
                            padding: '12px 16px', backgroundColor: isDarkMode ? '#121212' : '#ffffff',
                            borderTop: `1px solid ${isDarkMode ? '#2c2c2c' : '#eeeeee'}`,
                            display: 'flex', gap: '8px', alignItems: 'center'
                        }}>
                            <input
                                type="text"
                                placeholder="Type your reason here..."
                                value={inputMessage}
                                onChange={(e) => setInputMessage(e.target.value)}
                                autoFocus
                                style={{
                                    flex: 1, padding: '10px 14px', borderRadius: '8px',
                                    border: `1px solid ${isDarkMode ? '#333333' : '#e0e0e0'}`,
                                    backgroundColor: isDarkMode ? '#1e1e1e' : '#f4f4f4',
                                    color: isDarkMode ? '#ffffff' : '#1c1c1c', fontSize: '13.5px', outline: 'none'
                                }}
                            />
                            <button type="submit" style={{ padding: '10px 16px', backgroundColor: '#0284c7', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}>
                                Send
                            </button>
                        </form>
                    )}

                    <div style={{
                        padding: '12px 16px 16px 16px', backgroundColor: isDarkMode ? '#121212' : '#ffffff',
                        borderTop: `1px solid ${isDarkMode ? '#2c2c2c' : '#f9f9f9'}`,
                        display: 'flex', flexDirection: 'column', gap: '8px'
                    }}>
                        <span style={{ fontSize: '11px', color: isDarkMode ? '#888888' : '#999999', fontWeight: '600', textTransform: 'uppercase' }}>
                            Quick Help Topics
                        </span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                            <button onClick={() => handleOptionSelect('Cancel Booking')} style={chipStyle(isDarkMode)}>🚫 Cancel Booking</button>
                            <button onClick={() => handleOptionSelect('Refund Pending')} style={chipStyle(isDarkMode)}>💰 Refund Pending</button>
                            <button onClick={() => handleOptionSelect('Bike Complaint')} style={chipStyle(isDarkMode)}>⚠️ Bike Complaint</button>
                            <button onClick={() => handleOptionSelect('Other Queries')} style={chipStyle(isDarkMode)}>❓ Other Queries</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

const chipStyle = (isDarkMode) => ({
    padding: '7px 12px',
    backgroundColor: isDarkMode ? '#1f1f1f' : '#f0f9ff',
    color: '#0284c7',
    border: `1px solid ${isDarkMode ? '#333333' : '#bae6fd'}`,
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    textAlign: 'center'
});