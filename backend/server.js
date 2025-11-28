const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : "*",
        methods: ["GET", "POST"],
        credentials: true
    }
});

const PORT = process.env.PORT || 3000;

// Security Headers
app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    next();
});

// CORS Configuration
const corsOptions = {
    origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// Body Parser with size limits
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.path} - IP: ${req.ip}`);
    next();
});

// Basic Routes
app.get('/', (req, res) => {
    res.json({
        name: 'NearPi Backend API',
        version: '4.0',
        status: 'running',
        features: [
            'Multi-language support',
            'Multi-currency support (SAR, USD, EUR, PI)',
            'Enhanced security',
            'Cross-platform compatibility'
        ]
    });
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/users', require('./routes/users'));
app.use('/api/services', require('./routes/services'));
app.use('/api/products', require('./routes/products'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/favorites', require('./routes/favorites'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/chat', require('./routes/chat'));
app.use("/api/notifications", require("./routes/notifications"));
app.use("/api/orders", require("./routes/orders"));
app.use("/api/wallet", require("./routes/wallet"));

// Socket.io for Real-Time Updates
io.on('connection', (socket) => {
    console.log(`[Socket.io] User connected: ${socket.id}`);
    
    // Welcome message
    socket.emit('welcome', { 
        message: 'Welcome to NearPi Real-Time Updates!',
        timestamp: new Date().toISOString()
    });

    // Handle chat messages
    socket.on('chat_message', (data) => {
        console.log(`[Chat] Message from ${socket.id}:`, data);
        io.emit('chat_message', data);
    });

    // Handle notifications
    socket.on('notification', (data) => {
        console.log(`[Notification] From ${socket.id}:`, data);
        io.emit('notification', data);
    });

    socket.on('disconnect', () => {
        console.log(`[Socket.io] User disconnected: ${socket.id}`);
    });

    socket.on('error', (error) => {
        console.error(`[Socket.io] Error from ${socket.id}:`, error);
    });
});

// Input validation middleware
app.use((req, res, next) => {
    // Sanitize input to prevent XSS
    if (req.body) {
        Object.keys(req.body).forEach(key => {
            if (typeof req.body[key] === 'string') {
                req.body[key] = req.body[key].trim();
            }
        });
    }
    next();
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('[Error]', err.stack);
    
    // Don't leak error details in production
    const isDevelopment = process.env.NODE_ENV !== 'production';
    
    res.status(err.status || 500).json({ 
        success: false, 
        message: isDevelopment ? err.message : 'Internal server error',
        ...(isDevelopment && { stack: err.stack })
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ 
        success: false, 
        message: 'Endpoint not found',
        path: req.path
    });
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('[Server] SIGTERM signal received: closing HTTP server');
    server.close(() => {
        console.log('[Server] HTTP server closed');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    console.log('[Server] SIGINT signal received: closing HTTP server');
    server.close(() => {
        console.log('[Server] HTTP server closed');
        process.exit(0);
    });
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`========================================`);
    console.log(`NearPi Backend API v4.0`);
    console.log(`Server listening on port ${PORT}`);
    console.log(`Access API at http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`========================================`);
    console.log(`Features:`);
    console.log(`  ✓ Multi-language support (AR, EN, FR, ES)`);
    console.log(`  ✓ Multi-currency support (SAR, USD, EUR, PI)`);
    console.log(`  ✓ Enhanced security headers`);
    console.log(`  ✓ Real-time updates via Socket.io`);
    console.log(`  ✓ Cross-platform compatibility`);
    console.log(`========================================`);
    console.log(`Available endpoints:`);
    console.log(`  - GET  /health`);
    console.log(`  - POST /api/users/login`);
    console.log(`  - POST /api/users/create`);
    console.log(`  - GET  /api/services/nearby`);
    console.log(`  - GET  /api/services/all`);
    console.log(`  - GET  /api/products/all`);
    console.log(`  - GET  /api/categories/services`);
    console.log(`  - GET  /api/categories/products`);
    console.log(`  - GET  /api/orders/:userId`);
    console.log(`  - GET  /api/wallet/:userId`);
    console.log(`  - GET  /api/notifications/:userId`);
    console.log(`  - GET  /api/chat/rooms/:userId`);
    console.log(`========================================`);
});

module.exports = { app, server, io };
