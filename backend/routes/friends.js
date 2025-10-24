// routes/friends.js - Friends Routes
const express = require('express');
const db = require('../database/database');
const authenticateToken = require('../middleware/auth');
const router = express.Router();

// Search user by email
router.post('/search', authenticateToken, (req, res) => {
    const { email } = req.body;
    const currentUserId = req.user.id;

    if (!email) {
        return res.status(400).json({ error: 'Email erforderlich' });
    }

    db.get(
        'SELECT id, email, username FROM users WHERE email = ? AND id != ?',
        [email, currentUserId],
        (err, user) => {
            if (err) {
                return res.status(500).json({ error: 'Suchfehler' });
            }
            if (!user) {
                return res.status(404).json({ error: 'Benutzer nicht gefunden' });
            }
            res.json(user);
        }
    );
});

// Send friend request
router.post('/request', authenticateToken, (req, res) => {
    const { friend_id } = req.body;
    const userId = req.user.id;

    if (!friend_id) {
        return res.status(400).json({ error: 'Freund-ID erforderlich' });
    }

    if (userId === friend_id) {
        return res.status(400).json({ error: 'Sie können sich nicht selbst hinzufügen' });
    }

    const [smallerId, largerId] = userId < friend_id
        ? [userId, friend_id]
        : [friend_id, userId];

    db.get(
        'SELECT * FROM friendships WHERE user_id = ? AND friend_id = ?',
        [smallerId, largerId],
        (err, existing) => {
            if (err) {
                return res.status(500).json({ error: 'Datenbankfehler' });
            }

            if (existing) {
                return res.status(400).json({ error: 'Freundschaft existiert bereits' });
            }

            db.run(
                `INSERT INTO friendships (user_id, friend_id, status, requestor_id) 
         VALUES (?, ?, 'pending', ?)`,
                [smallerId, largerId, userId],
                (err) => {
                    if (err) {
                        return res.status(500).json({ error: 'Anfrage fehlgeschlagen' });
                    }
                    res.json({ message: 'Freundschaftsanfrage gesendet' });
                }
            );
        }
    );
});

// Accept friend request
router.put('/accept/:id', authenticateToken, (req, res) => {
    const friendshipId = req.params.id;
    const userId = req.user.id;

    db.get(
        'SELECT * FROM friendships WHERE id = ? AND (user_id = ? OR friend_id = ?)',
        [friendshipId, userId, userId],
        (err, friendship) => {
            if (err || !friendship) {
                return res.status(404).json({ error: 'Anfrage nicht gefunden' });
            }

            db.run(
                'UPDATE friendships SET status = ? WHERE id = ?',
                ['accepted', friendshipId],
                (err) => {
                    if (err) {
                        return res.status(500).json({ error: 'Fehler beim Akzeptieren' });
                    }
                    res.json({ message: 'Freund hinzugefügt' });
                }
            );
        }
    );
});

// Get all friends
router.get('/', authenticateToken, (req, res) => {
    const userId = req.user.id;

    const query = `
    SELECT u.id, u.username, u.email
    FROM users u
    INNER JOIN friendships f ON 
      (f.user_id = ? AND f.friend_id = u.id) OR 
      (f.friend_id = ? AND f.user_id = u.id)
    WHERE f.status = 'accepted' AND u.id != ?
  `;

    db.all(query, [userId, userId, userId], (err, friends) => {
        if (err) {
            return res.status(500).json({ error: 'Fehler beim Laden' });
        }
        res.json(friends);
    });
});

// Get pending friend requests (incoming)
router.get('/requests', authenticateToken, (req, res) => {
    const userId = req.user.id;

    const query = `
    SELECT f.id, u.id as user_id, u.username, u.email, f.created_at
    FROM friendships f
    INNER JOIN users u ON 
      CASE 
        WHEN f.user_id = ? THEN u.id = f.friend_id
        WHEN f.friend_id = ? THEN u.id = f.user_id
      END
    WHERE (f.user_id = ? OR f.friend_id = ?)
      AND f.status = 'pending'
      AND f.requestor_id != ?
  `;

    db.all(query, [userId, userId, userId, userId, userId], (err, requests) => {
        if (err) {
            return res.status(500).json({ error: 'Fehler beim Laden der Anfragen' });
        }
        res.json(requests);
    });
});


module.exports = router;
