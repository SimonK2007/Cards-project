require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./database/database');
const authRoutes = require('./routes/auth');
const friendsRoutes = require('./routes/friends');
const cardsRoutes = require('./routes/cards');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/friends', friendsRoutes);
app.use('/api/cards', cardsRoutes);

// Test route
app.get('/', (req, res) => {
  res.send('Card-Sharing API läuft!');
});

// Server starten
app.listen(PORT, () => {
  console.log(`✅ Backend Server läuft auf http://localhost:${PORT}`);
});
