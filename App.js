const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
// Import routes
const userRoutes = require('./routes/userRoutes');
const donationRoutes = require('./routes/donationRoutes');
const requestRoutes = require('./routes/requestRoutes');
// Create Express application
const app = express();
// Middleware
app.use(express.json());
app.use(helmet());
app.use(cors());
// Routes
app.use('/', userRoutes);
app.use('/', donationRoutes);
app.use('/', requestRoutes);
module.exports = app;
