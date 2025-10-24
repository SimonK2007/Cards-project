import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const CreateCard = ({ onCardCreated }) => {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [friends, setFriends] = useState([]);
    const [selectedFriends, setSelectedFriends] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchFriends();
    }, []);

    const fetchFriends = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_URL}/friends`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setFriends(response.data);
        } catch (err) {
            console.error('Fetch friends error:', err);
        }
    };

    const handleFriendSelection = (friendId) => {
        setSelectedFriends(prev =>
            prev.includes(friendId)
                ? prev.filter(id => id !== friendId)
                : [...prev, friendId]
        );
    };

    const handleSelectAll = () => {
        if (selectedFriends.length === friends.length) {
            setSelectedFriends([]);
        } else {
            setSelectedFriends(friends.map(f => f.id));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (selectedFriends.length === 0) {
            setError('Bitte wählen Sie mindestens einen Freund aus');
            return;
        }

        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            await axios.post(
                `${API_URL}/cards`,
                {
                    title,
                    content,
                    recipient_ids: selectedFriends
                },
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            setSuccess('✅ Card erfolgreich versendet!');
            setTitle('');
            setContent('');
            setSelectedFriends([]);

            if (onCardCreated) {
                setTimeout(() => {
                    onCardCreated();
                }, 1500);
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Fehler beim Versenden');
        } finally {
            setLoading(false);
        }
    };

    if (friends.length === 0) {
        return (
            <div className="empty-state">
                <h2>👥 Keine Freunde</h2>
                <p>Sie müssen erst Freunde hinzufügen, bevor Sie Cards versenden können.</p>
                <p>Gehen Sie zur Freunde-Seite!</p>
            </div>
        );
    }

    return (
        <div className="create-card-container">
            <h2>✏️ Neue Card Erstellen</h2>

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Titel:</label>
                    <input
                        type="text"
                        placeholder="Card Titel"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                        maxLength={100}
                    />
                </div>

                <div className="form-group">
                    <label>Nachricht:</label>
                    <textarea
                        placeholder="Ihre Nachricht..."
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        required
                        rows={6}
                        maxLength={1000}
                    />
                </div>

                <div className="form-group">
                    <div className="friends-header">
                        <label>Empfänger auswählen:</label>
                        <button type="button" onClick={handleSelectAll} className="btn-select-all">
                            {selectedFriends.length === friends.length ? 'Alle abwählen' : 'Alle auswählen'}
                        </button>
                    </div>

                    <div className="friends-list">
                        {friends.map(friend => (
                            <label key={friend.id} className="friend-checkbox">
                                <input
                                    type="checkbox"
                                    checked={selectedFriends.includes(friend.id)}
                                    onChange={() => handleFriendSelection(friend.id)}
                                />
                                <span className="friend-name">{friend.username}</span>
                                <small className="friend-email">{friend.email}</small>
                            </label>
                        ))}
                    </div>
                    <small className="hint">
                        {selectedFriends.length} von {friends.length} Freunden ausgewählt
                    </small>
                </div>

                <button
                    type="submit"
                    disabled={loading || selectedFriends.length === 0}
                    className="btn-primary btn-large"
                >
                    {loading ? '⏳ Wird gesendet...' : `📤 Card an ${selectedFriends.length} Freund(e) senden`}
                </button>
            </form>
        </div>
    );
};

export default CreateCard;
