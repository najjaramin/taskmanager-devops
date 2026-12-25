require('dotenv').config();

async function notifyTaskCreated(userId, title) {
    try {
        const response = await fetch(
            `${process.env.NOTIFICATION_URL}/internal/notifications`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-internal-key': process.env.INTERNAL_API_KEY
                },
                body: JSON.stringify({
                    user_id: String(userId),
                    message: `Votre tache "${title}" a ete creee`
                }),
                signal: AbortSignal.timeout(3000)
            }
        );

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
    } catch (error) {
        console.warn('Notification non creee:', error.message);
    }
}

module.exports = { notifyTaskCreated };
