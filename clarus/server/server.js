require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// CORS — allow configured client (production) plus localhost dev
const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:5173',
  'http://localhost:3000',
].filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    return cb(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

app.use(express.json());

// Routes
app.get('/', (_req, res) => res.json({ ok: true, service: 'clarus-api' }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/decisions', require('./routes/decisionRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes'));

// 404 + error handler
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Clarus API listening on :${PORT}`));
});
