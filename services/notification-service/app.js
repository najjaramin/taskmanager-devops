const express = require('express');
const notifications = require('./routes/notifications');

const app = express();

app.use(express.json());

app.get('/health', (req, res) => {
    res.json({
        status: 'UP',
        service: 'notification-service'
    });
});

app.use('/', notifications);

module.exports = app;
