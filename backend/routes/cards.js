const express = require('express');
const db = require('../database/database');
const authenticateToken = require('../middleware/auth');
const router = express.Router();

// Get all cards
router.get('/', authenticateToken, (req, res) => {
    const query = `
    SELECT c.*, u.username as sender_name, cr.is_read
    FROM cards c
    JOIN card_recipients cr ON c.id = cr.card_id
    JOIN users u ON c.sender_id = u.id
    WHERE cr.recipient_id = ?
    ORDER BY c.created_at DESC
  `;

    db.all(query, [req.user.id], (err, cards) => {
        if (err) {
            return res.status(500).json({ error: 'Fehler' });
        }
        res.json(cards);
    });
});

// Create card
router.post('/', authenticateToken, (req, res) => {
    const { title, content, recipient_ids } = req.body;

    db.run(
        'INSERT INTO cards (sender_id, title, content) VALUES (?, ?, ?)',
        [req.user.id, title, content],
        function (err) {
            if (err) {
                return res.status(500).json({ error: 'Fehler beim Erstellen' });
            }

            const cardId = this.lastID;
            const stmt = db.prepare(
                'INSERT INTO card_recipients (card_id, recipient_id) VALUES (?, ?)'
            );

            recipient_ids.forEach(recipientId => {
                stmt.run(cardId, recipientId);
            });

            stmt.finalize();
            res.status(201).json({ message: 'Card versendet', id: cardId });
        }
    );
});

module.exports = router;
