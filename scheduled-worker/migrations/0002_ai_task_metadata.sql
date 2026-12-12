ALTER TABLE scheduled_tasks ADD COLUMN title TEXT NOT NULL DEFAULT '';
ALTER TABLE scheduled_tasks ADD COLUMN source TEXT NOT NULL DEFAULT 'manual';
