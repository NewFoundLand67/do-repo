import { createRequire } from 'node:module';
import path from 'path';
import { app, ipcMain } from 'electron';
import fs from 'fs';

const require = createRequire(import.meta.url);
const Database = require('better-sqlite3');

export interface Photo {
    id: number;
    file_path: string;
    filename: string;
    created_at: string;
    width?: number;
    height?: number;
    embedding?: Float32Array;
    caption?: string;
    analysis_phase: number;
}

export interface Conversation {
    id: number;
    title: string;
    created_at: string;
    updated_at: string;
}

export interface Message {
    id: number;
    conversation_id: number;
    role: 'user' | 'assistant';
    content: string;
    created_at: string;
    search_results?: string; // JSON string of photo IDs
}

export class DatabaseService {
    private db: any;

    constructor() {
        const userDataPath = app.getPath('userData');
        const dbPath = path.join(userDataPath, 'halum.db');

        console.log(`Initializing database at ${dbPath}`);

        // Ensure directory exists
        if (!fs.existsSync(userDataPath)) {
            fs.mkdirSync(userDataPath, { recursive: true });
        }

        this.db = new Database(dbPath);
        this.initSchema();
        this.setupIpcHandlers();
    }

    private setupIpcHandlers() {
        ipcMain.handle('db:get-conversations', () => {
            return this.getConversations();
        });

        ipcMain.handle('db:create-conversation', (_, title: string) => {
            return this.createConversation(title);
        });

        ipcMain.handle('db:get-messages', (_, conversationId: number) => {
            return this.getMessages(conversationId);
        });

        ipcMain.handle('db:add-message', (_, conversationId: number, role: 'user' | 'assistant', content: string, searchResults?: number[]) => {
            return this.addMessage(conversationId, role, content, searchResults);
        });

        ipcMain.handle('db:get-photos-by-ids', (_, ids: number[]) => {
            return this.getPhotosByIds(ids);
        });
    }



    private initSchema() {
        // Photos table
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS photos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                file_path TEXT UNIQUE NOT NULL,
                filename TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                width INTEGER,
                height INTEGER,
                embedding BLOB,
                caption TEXT,
                analysis_phase INTEGER DEFAULT 0,
                latitude REAL,
                longitude REAL
            );
        `);

        // Conversations table
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS conversations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // Messages table
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                conversation_id INTEGER NOT NULL,
                role TEXT NOT NULL,
                content TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                search_results TEXT,
                FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
            );
        `);

        // Create indexes
        this.db.exec(`
            CREATE INDEX IF NOT EXISTS idx_photos_created_at ON photos(created_at);
            CREATE INDEX IF NOT EXISTS idx_conversations_updated_at ON conversations(updated_at DESC);
            CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
        `);

        // Migration: Ensure columns exist for existing databases
        this.ensureColumnExists('photos', 'latitude', 'REAL');
        this.ensureColumnExists('photos', 'longitude', 'REAL');
        this.ensureColumnExists('messages', 'search_results', 'TEXT');
    }

    private ensureColumnExists(table: string, column: string, type: string) {
        const tableInfo = this.db.prepare(`PRAGMA table_info(${table})`).all();
        const columnExists = tableInfo.some((col: any) => col.name === column);

        if (!columnExists) {
            console.log(`Creating missing column ${column} in ${table}`);
            try {
                this.db.prepare(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`).run();
            } catch (error) {
                console.error(`Failed to add column ${column} to ${table}:`, error);
            }
        }
    }

    // --- Photo Operations ---

    addPhoto(filePath: string, filename: string): number {
        const stmt = this.db.prepare(`
            INSERT OR IGNORE INTO photos (file_path, filename, analysis_phase)
            VALUES (?, ?, 0)
        `);
        const info = stmt.run(filePath, filename);
        return info.lastInsertRowid as number;
    }

    updatePhotoEmbedding(id: number, embedding: number[]): void {
        // Convert array to Buffer/Blob
        const buffer = Buffer.from(new Float32Array(embedding).buffer);
        const stmt = this.db.prepare(`
            UPDATE photos
            SET embedding = ?, analysis_phase = 1
            WHERE id = ?
        `);
        const result = stmt.run(buffer, id);
        if (result.changes === 0) {
            console.warn(`⚠️ No photo found with id ${id} to update embedding`);
        }
    }

    /**
     * Get count of photos with embeddings (for debugging)
     */
    getPhotosWithEmbeddingsCount(): number {
        const stmt = this.db.prepare('SELECT COUNT(*) as count FROM photos WHERE embedding IS NOT NULL');
        const result = stmt.get() as { count: number };
        return result.count;
    }

    getPhotoCount(): number {
        const stmt = this.db.prepare('SELECT COUNT(*) as count FROM photos');
        const result = stmt.get() as { count: number };
        return result.count;
    }

    /**
     * Clear all photos from the database
     * Used when starting a new import session
     */
    clearAllPhotos(): void {
        console.log('🗑️  Clearing all photos from database...');
        const stmt = this.db.prepare('DELETE FROM photos');
        const info = stmt.run();
        console.log(`✅ Deleted ${info.changes} photos from database`);
    }

    /**
     * Search photos by embedding similarity using cosine similarity
     */
    searchByEmbedding(queryEmbedding: number[], limit: number = 1000, filterIds?: number[]): Array<{
        id: number;
        path: string;
        filename: string;
        similarity: number;
    }> {
        // Get all photos with embeddings
        let query = `
            SELECT id, file_path as path, filename, embedding 
            FROM photos 
            WHERE embedding IS NOT NULL
        `;

        // Add filter if provided
        if (filterIds && filterIds.length > 0) {
            const placeholders = filterIds.map(() => '?').join(',');
            query += ` AND id IN (${placeholders})`;
        }

        const stmt = this.db.prepare(query);

        const photos = (filterIds && filterIds.length > 0)
            ? stmt.all(...filterIds) as Array<{ id: number, path: string, filename: string, embedding: Buffer }>
            : stmt.all() as Array<{ id: number, path: string, filename: string, embedding: Buffer }>;

        console.log(`📷 Found ${photos.length} photos with embeddings in database`);

        if (photos.length === 0) {
            console.log(`⚠️ No photos have embeddings! Did you run an import?`);
            return [];
        }

        // Calculate cosine similarity for each photo
        const results = photos.map((photo) => {
            // Convert Buffer to Float32Array correctly
            // Node.js Buffer shares ArrayBuffer with pool, so we need to slice it properly
            const photoEmbedding = new Float32Array(
                photo.embedding.buffer.slice(
                    photo.embedding.byteOffset,
                    photo.embedding.byteOffset + photo.embedding.byteLength
                )
            );

            // Validate embedding dimensions
            if (photoEmbedding.length !== queryEmbedding.length) {
                console.error(`⚠️ Embedding dimension mismatch for ${photo.filename}: ${photoEmbedding.length} vs ${queryEmbedding.length}`);
                return { id: photo.id, path: photo.path, filename: photo.filename, similarity: 0 };
            }

            const similarity = this.cosineSimilarity(queryEmbedding, Array.from(photoEmbedding));

            return {
                id: photo.id,
                path: photo.path,
                filename: photo.filename,
                similarity
            };
        });

        // Sort by similarity (highest first) and return top N
        const sorted = results
            .sort((a, b) => b.similarity - a.similarity)
            .slice(0, limit);

        if (sorted.length > 0) {
            console.log(`📊 Similarity range: ${(sorted[0].similarity * 100).toFixed(1)}% to ${(sorted[sorted.length - 1].similarity * 100).toFixed(1)}%`);
        }

        return sorted;
    }

    private cosineSimilarity(a: number[], b: number[]): number {
        const dotProduct = a.reduce((sum, val, i) => sum + val * b[i], 0);
        const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
        const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
        return dotProduct / (magnitudeA * magnitudeB);
    }

    getPhotosByIds(ids: number[]): any[] {
        if (!ids || ids.length === 0) return [];

        const placeholders = ids.map(() => '?').join(',');
        const stmt = this.db.prepare(`
            SELECT id, file_path as path, filename, embedding, latitude, longitude
            FROM photos 
            WHERE id IN (${placeholders})
        `);

        return stmt.all(...ids);
    }

    createConversation(title: string): number {
        const stmt = this.db.prepare(`
            INSERT INTO conversations (title) VALUES (?)
        `);
        const info = stmt.run(title);
        return info.lastInsertRowid as number;
    }

    getConversations(): Conversation[] {
        const stmt = this.db.prepare(`
SELECT * FROM conversations ORDER BY updated_at DESC
    `);
        return stmt.all() as Conversation[];
    }

    addMessage(conversationId: number, role: 'user' | 'assistant', content: string, searchResults?: number[]): number {
        const searchResultsJson = searchResults ? JSON.stringify(searchResults) : null;

        const stmt = this.db.prepare(`
            INSERT INTO messages(conversation_id, role, content, search_results)
VALUES(?, ?, ?, ?)
    `);
        const info = stmt.run(conversationId, role, content, searchResultsJson);

        // Update conversation timestamp
        const updateStmt = this.db.prepare(`
            UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?
    `);
        updateStmt.run(conversationId);

        return info.lastInsertRowid as number;
    }

    getMessages(conversationId: number): Message[] {
        const stmt = this.db.prepare(`
            SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC
    `);
        return stmt.all(conversationId) as Message[];
    }
}

// Singleton instance
let dbService: DatabaseService | null = null;

export function getDatabaseService(): DatabaseService {
    if (!dbService) {
        dbService = new DatabaseService();
    }
    return dbService;
}
