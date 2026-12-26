require('dotenv').config();

async function send(path, method, body) {
    const response = await fetch(
        process.env.NOTIFICATION_URL + path,
        {
            method,
            headers: {
                'Content-Type': 'application/json',
                'x-internal-key': process.env.INTERNAL_API_KEY
            },
            ...(body ? { body: JSON.stringify(body) } : {}),
            signal: AbortSignal.timeout(3000)
        }
    );

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }
}

async function notifyTaskCreated(userId, taskId, title) {
    try {
        await send('/internal/notifications', 'POST', {
            user_id: String(userId),
            task_id: String(taskId),
            message: `Votre tache "${title}" a ete creee`
        });
    } catch (error) {
        console.warn('Notification non creee:', error.message);
    }
}

async function deleteTaskNotifications(userId, taskId) {
    await send(
        `/internal/notifications/tasks/${taskId}/${userId}`,
        'DELETE'
    );
}

module.exports = {
    notifyTaskCreated,
    deleteTaskNotifications
};
