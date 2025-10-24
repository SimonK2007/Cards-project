import React, { useState } from 'react';
import CardsList from './CardsList';
import CreateCard from './CreateCard';
import FriendManagement from './FriendManagement';

const Dashboard = ({ user, onLogout }) => {
    const [activeTab, setActiveTab] = useState('cards');
    const [refreshKey, setRefreshKey] = useState(0);

    const handleCardCreated = () => {
        setRefreshKey(prev => prev + 1);
        setActiveTab('cards');
    };

    return (
        <div className="dashboard">
            <header className="dashboard-header">
                <h1>🎴 Card Sharing App</h1>
                <div className="user-info">
                    <span>Willkommen, <strong>{user.username}</strong>!</span>
                    <button onClick={onLogout} className="btn-logout">
                        🚪 Abmelden
                    </button>
                </div>
            </header>

            <nav className="dashboard-nav">
                <button
                    className={activeTab === 'cards' ? 'nav-btn active' : 'nav-btn'}
                    onClick={() => setActiveTab('cards')}
                >
                    📬 Meine Cards
                </button>
                <button
                    className={activeTab === 'create' ? 'nav-btn active' : 'nav-btn'}
                    onClick={() => setActiveTab('create')}
                >
                    ✏️ Card Erstellen
                </button>
                <button
                    className={activeTab === 'friends' ? 'nav-btn active' : 'nav-btn'}
                    onClick={() => setActiveTab('friends')}
                >
                    👥 Freunde
                </button>
            </nav>

            <main className="dashboard-content">
                {activeTab === 'cards' && <CardsList key={refreshKey} />}
                {activeTab === 'create' && <CreateCard onCardCreated={handleCardCreated} />}
                {activeTab === 'friends' && <FriendManagement />}
            </main>
        </div>
    );
};

export default Dashboard;
