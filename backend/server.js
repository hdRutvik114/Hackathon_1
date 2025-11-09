const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(compression());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Import routes
const surveyRoutes = require('./src/routes/survey');
const { router: dashboardRoutes } = require('./src/routes/dashboard');
const userRoutes = require('./src/routes/user');
const scrapingRoutes = require('./src/routes/scraping');

console.log('📦 Routes imported:', {
  surveyRoutes: typeof surveyRoutes,
  dashboardRoutes: typeof dashboardRoutes,
  userRoutes: typeof userRoutes,
  scrapingRoutes: typeof scrapingRoutes
});

// Routes
app.get('/', (req, res) => {
  res.json({ 
    message: 'DeepSeek Career Guidance API', 
    version: '1.0.0',
    status: 'running',
    endpoints: {
      survey: '/api/survey',
      dashboard: '/api/dashboard', 
      user: '/api/user',
      scraping: '/api/scraping',
      health: '/health'
    }
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API Routes
app.use('/api/survey', surveyRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/user', userRoutes);
app.use('/api/scraping', scrapingRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Route not found',
    path: req.originalUrl
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;


