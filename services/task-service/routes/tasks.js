const express = require('express');
const pool = require('../db');
const { notifyTaskCreated, deleteTaskNotifications } = require('../notification-client');

const router = express.Router();

const validStatuses = ['TODO', 'IN_PROGRESS', 'DONE'];

function validTask(title, description, status) {
    return typeof title === 'string'
        && title.trim().length > 0
        && title.trim().length <= 200
        && (description == null || typeof description === 'string')
        && validStatuses.includes(status);
}

function validId(id) {
    return /^[1-9]\d{0,18}$/.test(id)
        && BigInt(id) <= 9223372036854775807n;
}

const handle = fn => async (req, res) => {
    try {
        await fn(req, res);
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

// READ - Consulter les tâches
router.get('/', handle(async (req, res) => {
    const result = await pool.query(
        'SELECT * FROM tasks WHERE user_id = $1 ORDER BY id DESC',
        [req.userId]
    );

    res.json(result.rows);
}));

// CREATE - Ajouter une tâche
router.post('/', handle(async (req, res) => {
    const { title, description, status = 'TODO' } = req.body || {};

    if (!validTask(title, description, status)) {
        return res.status(400).json({ message: 'Tâche invalide' });
    }

    const result = await pool.query(
        `INSERT INTO tasks (user_id, title, description, status)
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [req.userId, title.trim(), description || null, status]
    );

    await notifyTaskCreated(req.userId, result.rows[0].id, result.rows[0].title);
    res.status(201).json(result.rows[0]);
}));

// UPDATE - Modifier une tâche
router.put('/:id', handle(async (req, res) => {
    const { title, description, status } = req.body || {};

    if (!validId(req.params.id) || !validTask(title, description, status)) {
        return res.status(400).json({ message: 'Tâche invalide' });
    }

    const result = await pool.query(
        `UPDATE tasks
         SET title = $1, description = $2, status = $3
         WHERE id = $4 AND user_id = $5
         RETURNING *`,
        [title.trim(), description || null, status, req.params.id, req.userId]
    );

    if (!result.rowCount) {
        return res.status(404).json({ message: 'Tâche introuvable' });
    }

    res.json(result.rows[0]);
}));

// DELETE - Supprimer une tâche
router.delete('/:id', handle(async (req, res) => {
    if (!validId(req.params.id)) {
        return res.status(400).json({ message: 'Identifiant invalide' });
    }

    const owned = await pool.query(
        'SELECT id FROM tasks WHERE id = $1 AND user_id = $2',
        [req.params.id, req.userId]
    );

    if (!owned.rowCount) {
        return res.status(404).json({ message: 'Tache introuvable' });
    }

    try {
        await deleteTaskNotifications(req.userId, req.params.id);
    } catch {
        return res.status(503).json({
            message: 'Notification Service indisponible'
        });
    }

    const result = await pool.query(
        'DELETE FROM tasks WHERE id = $1 AND user_id = $2',
        [req.params.id, req.userId]
    );

    if (!result.rowCount) {
        return res.status(404).json({ message: 'Tâche introuvable' });
    }

    res.status(204).send();
}));

module.exports = router;
