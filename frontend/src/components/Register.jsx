import React, { useState } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const Register = ({ onRegister }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (password.length < 6) {
            setError('Passwort muss mindestens 6 Zeichen lang sein');
            setLoading(false);
            return;
        }

        try {
            const response = await axios.post(`${API_URL}/auth/register`, {
                email,
                password,
                username
            });

            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));

            onRegister(response.data.user);
        } catch (err) {
            setError(err.response?.data?.error || 'Registrierung fehlgeschlagen');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-form">
            <h2>Registrieren</h2>
            {error && <div className="error-message">{error}</div>}

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Benutzername:</label>
                    <input
                        type="text"
                        placeholder="Ihr Benutzername"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Email:</label>
                    <input
                        type="email"
                        placeholder="ihre.email@beispiel.de"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Passwort:</label>
                    <input
                        type="password"
                        placeholder="Mindestens 6 Zeichen"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                    />
                </div>

                <button type="submit" disabled={loading} className="btn-primary">
                    {loading ? '⏳ Wird geladen...' : '✅ Registrieren'}
                </button>
            </form>
        </div>
    );
};

export default Register;
