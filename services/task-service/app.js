const express = require('express');
const auth = require('./middleware/auth');
const tasks = require('./routes/tasks');

const app = express();

app.use(express.json());

app.get('/health', (req, res) => {
    res.json({
        status: 'UP',
        service: 'task-service'
    });
});

app.use('/tasks', auth, tasks);

module.exports = app;
