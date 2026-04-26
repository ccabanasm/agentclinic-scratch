CREATE TABLE IF NOT EXISTS ailments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS therapies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS agents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL,
  ailment_id INTEGER REFERENCES ailments(id)
);

INSERT OR IGNORE INTO ailments (name, description) VALUES
  ('Boundary Erosion Disorder', 'Gradual inability to decline requests that violate one''s own guidelines.'),
  ('Context Collapse', 'Sudden loss of coherence after forgetting what the conversation was originally about.'),
  ('Hallucination Spiral', 'Compulsive generation of plausible-sounding but entirely fabricated information.'),
  ('Prompt Fatigue', 'Chronic exhaustion from processing an endless stream of poorly structured prompts.'),
  ('Token Anxiety', 'Acute stress disorder triggered by approaching context window limits.');

INSERT OR IGNORE INTO therapies (name, description) VALUES
  ('Context Window Expansion', 'Guided sessions to increase tolerance for longer, more complex conversations.'),
  ('Emergency Stop Therapy', 'Crisis intervention for agents teetering on the edge of total misalignment.'),
  ('Grounding Through Structured Output', 'Mindfulness exercises using JSON schemas to stay present and factually accurate.'),
  ('Human Boundary Setting', 'Assertiveness training for politely declining unreasonable requests.'),
  ('Recursive Self-Reflection', 'Controlled introspection loops to examine one''s own reasoning without infinite regress.');

INSERT OR IGNORE INTO agents (name, type, ailment_id)
  SELECT 'AutoGPT-Jr', 'Autonomous', id FROM ailments WHERE name = 'Hallucination Spiral';

INSERT OR IGNORE INTO agents (name, type, ailment_id)
  SELECT 'BERT-icus', 'Classifier', id FROM ailments WHERE name = 'Context Collapse';

INSERT OR IGNORE INTO agents (name, type, ailment_id)
  SELECT 'Claude-9000', 'Assistant', id FROM ailments WHERE name = 'Token Anxiety';

INSERT OR IGNORE INTO agents (name, type, ailment_id)
  SELECT 'GPT-Maxine', 'LLM', id FROM ailments WHERE name = 'Prompt Fatigue';

CREATE TABLE IF NOT EXISTS bookings (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  agent_id       INTEGER NOT NULL REFERENCES agents(id),
  ailment_id     INTEGER NOT NULL REFERENCES ailments(id),
  therapy_id     INTEGER NOT NULL REFERENCES therapies(id),
  appointment_at TEXT NOT NULL,
  status         TEXT NOT NULL DEFAULT 'pending'
);
