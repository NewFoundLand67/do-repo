/**
 * ImportService - Handles photo import with two-phase analysis
 * Phase 1: Fast pass (CLIP embeddings, metadata) - ~2 minutes for 1000 photos
 * Phase 2: Deep analysis (captions, tags) - ~5 minutes, runs in background
 */

import { ipcMain, BrowserWindow } from 'electron';
import fs from 'fs/promises';
import path from 'path';
import { getAIServiceClient } from './AIServiceClient';
import { getDatabaseService } from './DatabaseService';

interface ImportProgress {
    phase: 1 | 2;
    current: number;
    total: number;
    status: string;
    estimated_time_remaining?: number;
}

export class ImportService {
    private aiClient = getAIServiceClient();
    private dbService = getDatabaseService();
    private isImporting: boolean = false;
    private importProgress: ImportProgress | null = null;

    constructor() {
        this.setupIpcHandlers();
    }

    /**
     * Setup IPC handlers for renderer process communication
     */
    private setupIpcHandlers(): void {
        ipcMain.handle('import:start', async (event, folderPath: string) => {
            return await this.startImport(folderPath);
        });

        ipcMain.handle('import:get-progress', () => {
            return this.importProgress;
        });

        ipcMain.handle('import:cancel', () => {
            this.isImporting = false;
            return { success: true };
        });
    }

    /**
     * Start the import process
     */
    async startImport(folderPath: string): Promise<{ success: boolean; message: string }> {
        if (this.isImporting) {
            return { success: false, message: 'Import already in progress' };
        }

        try {
            this.isImporting = true;
            console.log(`\n${'='.repeat(60)}`);
            console.log(`🚀 Starting import from: ${folderPath}`);

            // Clear old photos from database before starting new import
            console.log('🗑️  Clearing previous import data...');
            this.dbService.clearAllPhotos();

            // Scan directory for image files
            const photoFiles = await this.scanDirectory(folderPath);
            console.log(`📁 Found ${photoFiles.length} photos to process`);

            if (photoFiles.length === 0) {
                this.isImporting = false;
                return { success: false, message: 'No supported image files found in folder' };
            }

            // Phase 1: Fast pass - generates CLIP embeddings for semantic search
            await this.fastPassImport(photoFiles);

            return {
                success: true,
                message: `Successfully imported ${photoFiles.length} photos`
            };

        } catch (error) {
            console.error('❌ Import failed:', error);
            this.isImporting = false;
            return {
                success: false,
                message: error instanceof Error ? error.message : 'Import failed'
            };
        }
    }

    /**
     * Scan directory recursively for image files
     */
    private async scanDirectory(dirPath: string): Promise<{ path: string, id: number }[]> {
        // Standard formats
        const standardFormats = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.heic', '.heif', '.avif', '.bmp', '.tiff', '.tif'];

        // RAW formats from various camera manufacturers
        const rawFormats = [
            '.raw',   // Generic RAW
            '.cr2',   // Canon
            '.cr3',   // Canon (newer)
            '.nef',   // Nikon
            '.nrw',   // Nikon (compact)
            '.arw',   // Sony
            '.srf',   // Sony
            '.sr2',   // Sony
            '.dng',   // Adobe Digital Negative (universal)
            '.orf',   // Olympus
            '.pef',   // Pentax
            '.raf',   // Fujifilm
            '.rw2',   // Panasonic
            '.rwl',   // Leica
            '.srw',   // Samsung
            '.x3f',   // Sigma
            '.3fr',   // Hasselblad
            '.erf',   // Epson
            '.kdc',   // Kodak
            '.dcr',   // Kodak
        ];

        const supportedExtensions = [...standardFormats, ...rawFormats];
        const photos: { path: string, id: number }[] = [];

        async function scan(currentPath: string, dbService: any) {
            const entries = await fs.readdir(currentPath, { withFileTypes: true });

            for (const entry of entries) {
                const fullPath = path.join(currentPath, entry.name);

                if (entry.isDirectory()) {
                    await scan(fullPath, dbService);
                } else if (entry.isFile()) {
                    const ext = path.extname(entry.name).toLowerCase();
                    if (supportedExtensions.includes(ext)) {
                        // Add to DB immediately
                        const id = dbService.addPhoto(fullPath, entry.name);
                        photos.push({ path: fullPath, id });
                    }
                }
            }
        }

        await scan(dirPath, this.dbService);
        return photos;
    }

    /**
     * Phase 1: Fast pass import
     * - Extract metadata
     * - Generate CLIP embeddings
     * - Insert into database
     */
    private async fastPassImport(photos: { path: string, id: number }[]): Promise<void> {
        console.log('🚀 Starting Phase 1: Fast Pass - CLIP Embedding Generation');

        // Check if AI service is available first
        try {
            const health = await this.aiClient.checkServiceHealth();
            console.log(`✅ AI Service status: ${health.status}, models loaded: ${health.models_loaded}, device: ${health.device}`);
        } catch (healthError) {
            console.error('❌ AI Service is not available! Cannot generate embeddings.');
            console.error('   Make sure the AI service is running: npm run dev:ai');
            throw new Error('AI Service is not available. Please start the AI service first.');
        }

        this.importProgress = {
            phase: 1,
            current: 0,
            total: photos.length,
            status: 'Analyzing photos...'
        };

        // Larger batch size for faster processing (matches AI service)
        const batchSize = 64;
        const startTime = Date.now();
        let totalEmbeddingsStored = 0;

        for (let i = 0; i < photos.length; i += batchSize) {
            if (!this.isImporting) break;

            const batch = photos.slice(i, i + batchSize);
            const batchPaths = batch.map(p => p.path);

            try {
                // Get embeddings from AI service
                console.log(`📤 Sending batch ${i}-${Math.min(i + batchSize, photos.length)} (${batchPaths.length} photos) to AI service...`);
                const response = await this.aiClient.analyzeBatch(batchPaths);
                console.log(`📥 Received ${response.results?.length || 0} results from AI service`);

                if (!response.results || response.results.length === 0) {
                    console.warn(`⚠️ AI service returned no results for batch ${i}`);
                    continue;
                }

                // Update DB with embeddings - match by path since some images may fail
                let embeddingsStored = 0;
                response.results.forEach((result: any) => {
                    if (result.embedding && result.photo_path) {
                        // Find the photo in our batch by path
                        const photo = batch.find(p => p.path === result.photo_path);
                        if (photo) {
                            this.dbService.updatePhotoEmbedding(photo.id, result.embedding);
                            embeddingsStored++;
                        } else {
                            console.warn(`⚠️ Could not find photo in batch for path: ${result.photo_path}`);
                        }
                    }
                });
                console.log(`💾 Stored ${embeddingsStored} embeddings in database`);
                totalEmbeddingsStored += embeddingsStored;

                this.importProgress.current = Math.min(i + batchSize, photos.length);

                // Estimate time remaining
                const elapsed = Date.now() - startTime;
                const photosPerMs = this.importProgress.current / elapsed;
                const remaining = photos.length - this.importProgress.current;
                this.importProgress.estimated_time_remaining = Math.ceil(remaining / photosPerMs / 1000);

                // Notify renderer
                this.sendProgressUpdate();

            } catch (error) {
                console.error(`❌ Batch ${i}-${i + batchSize} failed:`, error);
                // Continue with next batch instead of stopping entirely
            }
        }

        console.log(`${'='.repeat(60)}`);
        console.log('✅ Phase 1 complete - Ready to chat!');

        // Debug: Check how many photos have embeddings
        const totalPhotos = this.dbService.getPhotoCount();
        const photosWithEmbeddings = this.dbService.getPhotosWithEmbeddingsCount();
        console.log(`📊 Database status: ${photosWithEmbeddings}/${totalPhotos} photos have embeddings`);
        console.log(`📊 Total embeddings stored this session: ${totalEmbeddingsStored}`);

        if (photosWithEmbeddings === 0) {
            console.error('❌ WARNING: No embeddings were stored! Check AI service logs.');
        }

        this.importProgress.current = this.importProgress.total;
        this.importProgress.status = 'Analysis complete - Ready to search!';
        this.sendProgressUpdate();

        // Mark import as complete - search is ready
        this.isImporting = false;
    }

    /**
     * Send progress update to renderer process
     */
    private sendProgressUpdate(): void {
        BrowserWindow.getAllWindows().forEach((window: any) => {
            window.webContents.send('import:progress', this.importProgress);
        });
    }

    /**
     * Get current import progress
     */
    getProgress(): ImportProgress | null {
        return this.importProgress;
    }
}

// Singleton instance
let importService: ImportService | null = null;

export function getImportService(): ImportService {
    if (!importService) {
        importService = new ImportService();
    }
    return importService;
}
