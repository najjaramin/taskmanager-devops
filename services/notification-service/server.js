require('dotenv').config();

const app = require('./app');
const { startNotificationCleanup } = require('./cleanup');

const PORT = process.env.PORT || 3003;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Notification Service running on port ${PORT}`);

    startNotificationCleanup();

    console.log('Notification cleanup enabled');
});
