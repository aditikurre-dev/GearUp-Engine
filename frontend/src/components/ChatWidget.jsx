import React, { useState, useEffect, useRef } from 'react';
import API from '../api';

export default function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { sender: 'bot', text: 'Hi there! 👋 Welcome to RideHelp Support. What can we help you with today? Please select a topic below:' }
    ]);
    const [inputText, setInputText] = useState('');
    const [selectedTopic, setSelectedTopic] = useState('');
    const [selectedBike, setSelectedBike] = useState('');
    const [bookings, setBookings] = useState([]);
    
    const messagesEndRef = useRef(null);
    const currentUser = localStorage.getItem('username');
    const isDarkMode = localStorage.getItem('theme') === 'dark';

    // Fetch user's bookings to associate with a bike if needed
    useEffect(() => {
        if (currentUser) {
            API.get(`/rentals/user-bookings?username=${currentUser}`)
                .then(res => setBookings(res.data))
                .catch(err => console.error("Error fetching user bookings for chat", err));
        }
    }, [currentUser]);

    // Poll for admin notifications/messages (like cancellation or refund/complaint updates)
    useEffect(() => {
        if (!currentUser) return;
        const chatKey = `chat_notifications_${currentUser}`;
        
        const checkNotifications = () => {
            const savedNotifs = JSON.parse(localStorage.getItem(chatKey) || '[]');
            if (savedNotifs.length > 0) {
                // Append unique bot notifications to the chat
                setMessages(prev => {
                    const existingTexts = new Set(prev.map(m => m.text));
                    const newNotifsToAdd = savedNotifs.filter(n => !existingTexts.has(n.text));
                    if (newNotifsToAdd.length > 0) {
                        return [...prev, ...newNotifsToAdd];
                    }
                    return prev;
                });
            }
        };

        checkNotifications();
        const interval = setInterval(checkNotifications, 3000);
        return () => clearInterval(interval);
    }, [currentUser]);

    // Auto-scroll to bottom of chat
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isOpen]);

    // Handle Quick Help Topic Click
    const handleTopicClick = (topic) => {
        const newMessages = [...messages, { sender: 'user', text: topic }];
        
        let botResponse = '';
        if (topic === 'Cancel Booking') {
            botResponse = 'Got it. Could you please share the reason regarding your "Cancel Booking" request?';
        } else if (topic === 'Refund Pending') {
            botResponse = 'Got it. Could you please share the reason regarding your "Refund Pending" request?';
        } else if (topic === 'Bike Complaint') {
            botResponse = 'Got it. Could you please share the reason regarding your "Bike Complaint" request?';
        } else if (topic === 'Other Queries') {
            // 🌟 Correctly outputs "How may I help you?" when Other Queries is selected
            botResponse = 'How may I help you?';
        }

        setMessages([...newMessages, { sender: 'bot', text: botResponse }]);
        setSelectedTopic(topic);
    };

    // Handle sending user input text
    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!inputText.trim()) return;

        const userText = inputText;
        const newMessages = [...messages, { sender: 'user', text: userText }];
        setMessages(newMessages);
        setInputText('');

        if (selectedTopic) {
            try {
                // Find active or first available bike name if applicable
                const bikeName = bookings.length > 0 ? bookings[0].bikeName : 'General / None';

                // Submit request to backend/admin queue
                await API.post('/rentals/user/support-request', {
                    username: currentUser || 'Guest',
                    topic: selectedTopic,
                    bikeName: bikeName,
                    userProblem: userText, // Passes the custom text written by the user
                    timestamp: new Date().toISOString()
                });

                setMessages([
                    ...newMessages,
                    { sender: 'bot', text: 'Connecting you to an admin executive... Please hold on for a moment! 🔄' }
                ]);
                setSelectedTopic(''); // Reset topic state after submission
            } catch (err) {
                console.error("Error submitting support request", err);
                setMessages([
                    ...newMessages,
                    { sender: 'bot', text: 'Sorry, we encountered an issue submitting your request. Please try again.' }
                ]);
            }
        }
    };

    return (
        <div style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 9998, fontFamily: 'sans-serif' }}>
            {/* Chat Trigger Button */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    style={{
                        backgroundColor: '#0284c7', color: 'white', border: 'none',
                        borderRadius: '50px', padding: '12px 20px', fontWeight: 'bold',
                        cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', display: 'flex', alignItems: 'center', gap: '8px'
                    }}
                >
                    💬 Live Support
                </button>
            )}

            {/* Chat Box Drawer */}
            {isOpen && (
                <div style={{
                    width: '360px', height: '500px', backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
                    borderRadius: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.2)', display: 'flex',
                    flexDirection: 'column', overflow: 'hidden', border: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}`
                }}>
                    {/* Chat Header */}
                    <div style={{ backgroundColor: '#0284c7', color: 'white', padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <h4 style={{ margin: 0, fontSize: '16px' }}>RideHelp Support</h4>
                            <span style={{ fontSize: '11px', opacity: 0.9 }}>Typically replies instantly</span>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            style={{ background: 'none', border: 'none', color: 'white', fontSize: '18px', cursor: 'pointer', fontWeight: 'bold' }}
                        >
                            ✕
                        </button>
                    </div>

                    {/* Messages Container */}
                    <div style={{ flex: 1, padding: '16px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px', backgroundColor: isDarkMode ? '#0f172a' : '#f8f9fa' }}>
                        {messages.map((msg, index) => (
                            <div
                                key={index}
                                style={{
                                    maxWidth: '80%',
                                    padding: '10px 14px',
                                    borderRadius: '8px',
                                    fontSize: '13px',
                                    lineHeight: '1.4',
                                    alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                                    backgroundColor: msg.sender === 'user' ? '#0284c7' : (isDarkMode ? '#334155' : '#e2e8f0'),
                                    color: msg.sender === 'user' ? 'white' : (isDarkMode ? '#f8fafc' : '#1e293b')
                                }}
                            >
                                {msg.text}
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Chat Input */}
                    <form onSubmit={handleSendMessage} style={{ padding: '10px', display: 'flex', gap: '8px', borderTop: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}`, backgroundColor: isDarkMode ? '#1e293b' : '#ffffff' }}>
                        <input
                            type="text"
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            placeholder="Type your reason or query here..."
                            style={{
                                flex: 1, padding: '8px 12px', borderRadius: '6px',
                                border: `1px solid ${isDarkMode ? '#475569' : '#cbd5e1'}`,
                                backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
                                color: isDarkMode ? '#f8fafc' : '#333333', fontSize: '13px', outline: 'none'
                            }}
                        />
                        <button
                            type="submit"
                            style={{
                                backgroundColor: '#0284c7', color: 'white', border: 'none',
                                borderRadius: '6px', padding: '8px 14px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px'
                            }}
                        >
                            Send
                        </button>
                    </form>

                    {/* Quick Help Topic Buttons Footer */}
                    <div style={{ padding: '10px', borderTop: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}`, backgroundColor: isDarkMode ? '#1e293b' : '#f1f3f5' }}>
                        <div style={{ fontSize: '11px', fontWeight: 'bold', marginBottom: '6px', textAlign: 'center', color: isDarkMode ? '#94a3b8' : '#666' }}>
                            QUICK HELP TOPICS
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                            <button onClick={() => handleTopicClick('Cancel Booking')} style={{ padding: '6px', fontSize: '11px', cursor: 'pointer', borderRadius: '4px', border: '1px solid #dc3545', background: 'transparent', color: '#dc3545', fontWeight: 'bold' }}>
                                🚫 Cancel Booking
                            </button>
                            <button onClick={() => handleTopicClick('Refund Pending')} style={{ padding: '6px', fontSize: '11px', cursor: 'pointer', borderRadius: '4px', border: '1px solid #0284c7', background: 'transparent', color: '#0284c7', fontWeight: 'bold' }}>
                                💰 Refund Pending
                            </button>
                            <button onClick={() => handleTopicClick('Bike Complaint')} style={{ padding: '6px', fontSize: '11px', cursor: 'pointer', borderRadius: '4px', border: '1px solid #d97706', background: 'transparent', color: '#d97706', fontWeight: 'bold' }}>
                                ⚠️ Bike Complaint
                            </button>
                            <button onClick={() => handleTopicClick('Other Queries')} style={{ padding: '6px', fontSize: '11px', cursor: 'pointer', borderRadius: '4px', border: '1px solid #9333ea', background: 'transparent', color: '#9333ea', fontWeight: 'bold' }}>
                                ❓ Other Queries
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}