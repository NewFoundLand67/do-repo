import Database from 'better-sqlite3';
import path from 'path';
import { app } from 'electron';
import fs from 'fs-extra';

let db: Database.Database | null = null;

export function initDatabase() {
  const userDataPath = app.getPath('userData');
  const dbPath = path.join(userDataPath, 'halum.db');

  console.log(`Initializing database at: ${dbPath}`);

  // Ensure directory exists
  fs.ensureDirSync(userDataPath);

  try {
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL'); // Better performance for concurrency

    createSchema();
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Failed to initialize database:', error);
    throw error;
  }
}

function createSchema() {
  if (!db) throw new Error('Database not initialized');

  // Photos Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      file_path TEXT UNIQUE NOT NULL,
      file_name TEXT NOT NULL,
      file_size INTEGER,
      date_taken TIMESTAMP,
      date_imported TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      thumbnail_path TEXT,
      embedding BLOB
    );
  `);

  // Tags Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS tags (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      photo_id INTEGER NOT NULL,
      tag_type TEXT NOT NULL, -- 'ai_suggested', 'user_added'
      tag_name TEXT NOT NULL,
      confidence REAL,
      user_approved BOOLEAN DEFAULT 0,
      FOREIGN KEY(photo_id) REFERENCES photos(id) ON DELETE CASCADE
    );
  `);

  // User Actions (AI Memory)
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_actions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      action_type TEXT NOT NULL,
      parameters TEXT,
      frequency INTEGER DEFAULT 1,
      last_used TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Conversations (History)
  db.exec(`
    CREATE TABLE IF NOT EXISTS conversations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      query_type TEXT,
      user_input TEXT,
      ai_response TEXT,
      action_taken TEXT,
      result_count INTEGER
    );
  `);

  // Indexes
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_photos_date ON photos(date_taken);
    CREATE INDEX IF NOT EXISTS idx_photos_imported ON photos(date_imported);
    CREATE INDEX IF NOT EXISTS idx_photos_path ON photos(file_path);
    CREATE INDEX IF NOT EXISTS idx_tags_photo ON tags(photo_id);
    CREATE INDEX IF NOT EXISTS idx_tags_name ON tags(tag_name);
    CREATE INDEX IF NOT EXISTS idx_tags_approved ON tags(user_approved);
  `);
}

// --- Helper Functions ---

export function getRecentPhotos(limit = 50) {
  if (!db) throw new Error('Database not initialized');
  return db.prepare('SELECT * FROM photos ORDER BY date_imported DESC LIMIT ?').all(limit);
}

export function getPhotoCount() {
    if (!db) throw new Error('Database not initialized');
    const result = db.prepare('SELECT COUNT(*) as count FROM photos').get() as { count: number };
    return result.count;
}
