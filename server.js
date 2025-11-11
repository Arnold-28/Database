const express = require('express');
const mysql = require('mysql2');
const path = require('path');
require('dotenv').config();

const app = express();
const port = 3000;

// Create MySQL connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '12345',
    database: process.env.DB_NAME || 'student_canteen',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test connection on startup
pool.getConnection((err, connection) => {
    if (err) {
        console.error('Error connecting to the database:');
        console.error('Error code:', err.code);
        console.error('Error message:', err.message);
    } else {
        console.log('Successfully connected to database:', process.env.DB_NAME);
        connection.release();
    }
});

// Serve static files from the current directory
app.use(express.static(__dirname));

// Main route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Endpoint to list available food items
app.get('/food-items', (req, res) => {
    const q = 'SELECT food_id, food_name, price FROM food_items ORDER BY food_name';
    pool.query(q, (err, results) => {
        if (err) {
            console.error('Error fetching food items:', err.message);
            return res.status(500).json({ error: 'Failed to fetch food items', details: err.message });
        }
        res.json(results);
    });
});

// Search endpoint
app.get('/search', (req, res) => {
    const searchQuery = req.query.q;
    const foodId = req.query.food_id;

    if (!searchQuery) {
        return res.status(400).json({ error: 'Search query is required' });
    }

    let baseQuery = `
        SELECT 
            s.student_name,
            f.food_name,
            oi.quantity,
            f.price,
            (f.price * oi.quantity) AS total_cost
        FROM students s
        JOIN orders o ON s.student_id = o.student_id
        JOIN order_items oi ON o.order_id = oi.order_id
        JOIN food_items f ON oi.food_id = f.food_id
        WHERE (s.student_name LIKE ? OR s.student_id = ?)
    `;

    const params = [`%${searchQuery}%`, searchQuery];

    if (foodId) {
        baseQuery += ' AND f.food_id = ?';
        params.push(foodId);
    }

    baseQuery += ' ORDER BY s.student_name, f.food_name';

    console.log('Executing query with search term:', searchQuery, 'foodId:', foodId);
    pool.query(baseQuery, params, (error, results) => {
        if (error) {
            console.error('Database error:', error);
            console.error('Error details:', error.message);
            return res.status(500).json({ error: 'Database error occurred', details: error.message });
        }
        console.log('Query results:', results);
        // Always return the array of results (may be empty)
        res.json(results);
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// Test database connection endpoint
app.get('/test-db', (req, res) => {
    pool.query('SELECT 1', (error, results) => {
        if (error) {
            console.error('Database connection failed:', error);
            res.status(500).json({
                status: 'error',
                message: 'Database connection failed',
                error: error.message
            });
        } else {
            res.json({
                status: 'success',
                message: 'Database connected successfully',
                details: {
                    host: process.env.DB_HOST || 'localhost',
                    user: process.env.DB_USER || 'root',
                    database: process.env.DB_NAME || 'student_canteen'
                }
            });
        }
    });
});

// Start server
app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
    console.log(`Test database connection at http://localhost:${port}/test-db`);
});