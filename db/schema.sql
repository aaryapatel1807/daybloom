-- DayBloom database schema (Neon Postgres free tier, same pattern as NutriAI).
-- The API creates these automatically on first request; this file documents the model.
-- Planner collections (habits, events, goals, journal, money, library, notes, vision,
-- daily pages, reset) are stored as one JSONB document per user in daybloom_state,
-- so the frontend state syncs atomically; statistics are computed server-side from it.

CREATE TABLE IF NOT EXISTS daybloom_users (
  id         TEXT PRIMARY KEY,
  email      TEXT UNIQUE,
  name       TEXT,
  pass_hash  TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS daybloom_state (
  user_id    TEXT PRIMARY KEY REFERENCES daybloom_users(id) ON DELETE CASCADE,
  state      JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Future normalisation path (when multi-device merge / querying per collection is needed):
-- habit_logs(user_id, habit_id, date, value), events(user_id, title, date, time, category),
-- goals(user_id, title, area, current, target, unit, next_step),
-- transactions(user_id, label, category, amount, date),
-- journal_entries(user_id, date, mood, text, good_things),
-- books(user_id, title, author, page, total), notes(user_id, title, template, body).
