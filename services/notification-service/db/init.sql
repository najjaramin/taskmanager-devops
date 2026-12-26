CREATE TABLE IF NOT EXISTS notifications (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS notifications_user_id_idx
ON notifications(user_id);

ALTER TABLE notifications
ADD COLUMN IF NOT EXISTS task_id BIGINT;

ALTER TABLE notifications
ADD COLUMN IF NOT EXISTS read_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS notifications_task_user_idx
ON notifications(task_id, user_id);

UPDATE notifications
SET read_at = NOW()
WHERE is_read = TRUE AND read_at IS NULL;
