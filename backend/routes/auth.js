const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../database/database');
const router = express.Router();

// Register
router.post('/register', async (req, res) => {
    const { email, password, username } = req.body;

    if (!email || !password || !username) {
        return res.status(400).json({ error: 'Alle Felder erforderlich' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        db.run(
            'INSERT INTO users (email, password, username) VALUES (?, ?, ?)',
            [email, hashedPassword, username],
            function (err) {
                if (err) {
                    return res.status(400).json({ error: 'Email bereits registriert' });
                }

                const token = jwt.sign(
                    { id: this.lastID, email, username },
                    process.env.JWT_SECRET,
                    { expiresIn: '24h' }
                );

                res.status(201).json({
                    token,
                    user: { id: this.lastID, email, username }
                });
            }
        );
    } catch (error) {
        res.status(500).json({ error: 'Registrierung fehlgeschlagen' });
    }
});

// Login
router.post('/login', (req, res) => {
    const { email, password } = req.body;

    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
        if (err || !user) {
            return res.status(401).json({ error: 'Ungültige Anmeldedaten' });
        }

        try {
            const match = await bcrypt.compare(password, user.password);
            if (!match) {
                return res.status(401).json({ error: 'Ungültige Anmeldedaten' });
            }

            const token = jwt.sign(
                { id: user.id, email: user.email, username: user.username },
                process.env.JWT_SECRET,
                { expiresIn: '24h' }
            );

            res.json({
                token,
                user: { id: user.id, email: user.email, username: user.username }
            });
        } catch (error) {
            res.status(500).json({ error: 'Login fehlgeschlagen' });
        }
    });
});

module.exports = router;
