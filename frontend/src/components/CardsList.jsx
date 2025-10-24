import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const CardsList = () => {
    const [cards, setCards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchCards();
    }, []);

    const fetchCards = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_URL}/cards`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setCards(response.data);
        } catch (err) {
            setError('Fehler beim Laden der Cards');
            console.error('Fetch cards error:', err);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('de-DE', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return <div className="loading">⏳ Wird geladen...</div>;
    }

    if (error) {
        return <div className="error-message">{error}</div>;
    }

    if (cards.length === 0) {
        return (
            <div className="empty-state">
                <h2>📭 Keine Cards vorhanden</h2>
                <p>Sie haben noch keine Cards erhalten.</p>
                <p>Freunde können Ihnen Cards senden!</p>
            </div>
        );
    }

    return (
        <div className="cards-container">
            <h2>Meine Cards ({cards.length})</h2>
            <div className="cards-grid">
                {cards.map(card => (
                    <div key={card.id} className={`card ${card.is_read ? 'read' : 'unread'}`}>
                        <div className="card-header">
                            <h3>{card.title}</h3>
                            {!card.is_read && <span className="badge-new">Neu</span>}
                        </div>
                        <div className="card-content">
                            <p>{card.content}</p>
                        </div>
                        <div className="card-footer">
                            <span className="sender">👤 Von: {card.sender_name}</span>
                            <span className="date">📅 {formatDate(card.created_at)}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CardsList;
