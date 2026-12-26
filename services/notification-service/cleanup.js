const pool = require('./db');

async function cleanupNotifications() {
    try {
        const result = await pool.query(`
            DELETE FROM notifications
            WHERE is_read = TRUE
            AND read_at <= NOW() - INTERVAL '1 minute'
        `);

        if (result.rowCount > 0) {
            console.log('Notifications supprimees:', result.rowCount);
        }
    } catch (error) {
        console.error('Erreur nettoyage:', error.message);
    }
}

function startNotificationCleanup() {
    cleanupNotifications();
    setInterval(cleanupNotifications, 10000);
}

module.exports = { startNotificationCleanup };
