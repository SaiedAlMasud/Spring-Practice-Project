-- Seed core departments.
-- Idempotent: relies on the UNIQUE constraint on departments.name,
-- so re-running this file inserts nothing that already exists.
-- Human Resources and Engineering are already created by DataInitializer.

INSERT INTO departments (name)
VALUES
    ('Human Resources'),
    ('Engineering'),
    ('Finance'),
    ('Marketing'),
    ('Sales'),
    ('Operations'),
    ('Customer Support'),
    ('Legal')
ON CONFLICT (name) DO NOTHING;
