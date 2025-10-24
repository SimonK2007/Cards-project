import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const FriendManagement = () => {
    const [friends, setFriends] = useState([]);
    const [requests, setRequests] = useState([]);
    const [searchEmail, setSearchEmail] = useState('');
    const [searchResult, setSearchResult] = useState(null);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchFriends();
        fetchRequests();
    }, []);

    const fetchFriends = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_URL}/friends`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setFriends(response.data);
        } catch (err) {
            console.error('Fehler beim Laden der Freunde:', err);
        }
    };

    const fetchRequests = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_URL}/friends/requests`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setRequests(response.data);
        } catch (err) {
            console.error('Fehler beim Laden der Anfragen:', err);
        }
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        setMessage('');
        setSearchResult(null);
        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                `${API_URL}/friends/search`,
                { email: searchEmail },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setSearchResult(response.data);
        } catch (err) {
            setMessage('❌ Benutzer nicht gefunden');
        } finally {
            setLoading(false);
        }
    };

    const sendFriendRequest = async (friendId) => {
        try {
            const token = localStorage.getItem('token');
            await axios.post(
                `${API_URL}/friends/request`,
                { friend_id: friendId },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setMessage('✅ Freundschaftsanfrage gesendet!');
            setSearchResult(null);
            setSearchEmail('');

            setTimeout(() => {
                setMessage('');
            }, 3000);
        } catch (err) {
            setMessage('❌ ' + (err.response?.data?.error || 'Fehler beim Senden'));
        }
    };

    const acceptRequest = async (requestId) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(
                `${API_URL}/friends/accept/${requestId}`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setMessage('✅ Freundschaftsanfrage akzeptiert!');

            // Refresh both lists
            fetchFriends();
            fetchRequests();

            setTimeout(() => {
                setMessage('');
            }, 3000);
        } catch (err) {
            setMessage('❌ Fehler beim Akzeptieren');
        }
    };

    return (
        <div className="friend-management">
            <h2>👥 Freunde Verwalten</h2>

            {message && (
                <div className={message.includes('✅') ? 'success-message' : 'error-message'}>
                    {message}
                </div>
            )}

            {/* Pending Friend Requests Section */}
            {requests.length > 0 && (
                <div className="requests-section">
                    <h3>📨 Freundschaftsanfragen ({requests.length})</h3>
                    <div className="requests-list">
                        {requests.map(request => (
                            <div key={request.id} className="request-card">
                                <div className="request-avatar">
                                    {request.username.charAt(0).toUpperCase()}
                                </div>
                                <div className="request-info">
                                    <strong>{request.username}</strong>
                                    <small>{request.email}</small>
                                </div>
                                <button
                                    onClick={() => acceptRequest(request.id)}
                                    className="btn-accept"
                                >
                                    ✅ Akzeptieren
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Search Section */}
            <div className="search-section">
                <h3>🔍 Benutzer Suchen</h3>
                <form onSubmit={handleSearch}>
                    <div className="search-form">
                        <input
                            type="email"
                            placeholder="Email-Adresse eingeben"
                            value={searchEmail}
                            onChange={(e) => setSearchEmail(e.target.value)}
                            required
                        />
                        <button type="submit" disabled={loading} className="btn-primary">
                            {loading ? 'Suche...' : 'Suchen'}
                        </button>
                    </div>
                </form>

                {searchResult && (
                    <div className="search-result">
                        <div className="user-card">
                            <div className="user-info">
                                <strong>{searchResult.username}</strong>
                                <small>{searchResult.email}</small>
                            </div>
                            <button
                                onClick={() => sendFriendRequest(searchResult.id)}
                                className="btn-primary"
                            >
                                ➕ Freund hinzufügen
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Friends List Section */}
            <div className="friends-list-section">
                <h3>Meine Freunde ({friends.length})</h3>
                {friends.length === 0 ? (
                    <div className="empty-state">
                        <p>🤷 Noch keine Freunde.</p>
                        <p>Suchen Sie nach Benutzern per Email und fügen Sie sie hinzu!</p>
                    </div>
                ) : (
                    <div className="friends-grid">
                        {friends.map(friend => (
                            <div key={friend.id} className="friend-card">
                                <div className="friend-avatar">
                                    {friend.username.charAt(0).toUpperCase()}
                                </div>
                                <div className="friend-info">
                                    <strong>{friend.username}</strong>
                                    <small>{friend.email}</small>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default FriendManagement;
