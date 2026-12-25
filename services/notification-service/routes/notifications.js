const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

// Creation interne d'une notification
router.post('/internal/notifications', async (req, res) => {
    const key = process.env.INTERNAL_API_KEY;

    if (!key || req.get('x-internal-key') !== key) {
        return res.status(401).json({
            message: 'Acces refuse'
        });
    }

    const { user_id, message } = req.body || {};

    if (
        typeof user_id !== 'string' ||
        !/^[1-9]\d{0,18}$/.test(user_id) ||
        BigInt(user_id) > 9223372036854775807n ||
        typeof message !== 'string' ||
        !message.trim() ||
        message.length > 1000
    ) {
        return res.status(400).json({
            message: 'Notification invalide'
        });
    }

    try {
        const result = await pool.query(
            `INSERT INTO notifications (user_id, message)
             VALUES ($1, $2) RETURNING *`,
            [user_id, message]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur' });
    }
});

// Consulter les notifications
router.get('/notifications', auth, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM notifications
             WHERE user_id = $1 ORDER BY id DESC`,
            [req.userId]
        );

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur' });
    }
});

// Marquer une notification comme lue
router.patch('/notifications/:id/read', auth, async (req, res) => {
    const id = req.params.id;

    if (!/^[1-9]\d{0,18}$/.test(id) ||
        BigInt(id) > 9223372036854775807n) {
        return res.status(400).json({
            message: 'Identifiant invalide'
        });
    }

    try {
        const result = await pool.query(
            `UPDATE notifications SET is_read = TRUE
             WHERE id = $1 AND user_id = $2
             RETURNING *`,
            [id, req.userId]
        );

        if (!result.rowCount) {
            return res.status(404).json({
                message: 'Notification introuvable'
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur' });
    }
});

module.exports = router;
