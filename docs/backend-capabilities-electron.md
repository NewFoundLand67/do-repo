# Backend Capabilities for Halum 1.0 (Electron/Node.js)

**Date:** November 11, 2025  
**Architecture:** Electron Desktop App (Node.js Backend + HTML/CSS/JS Frontend)

---

## Core Backend Services Required

### 1. File System Service (`services/fileSystem.js`)

**Capabilities:**
- Recursive folder scanning
- File type detection (RAW, JPEG, PNG, TIFF, HEIC)
- File metadata reading (size, creation date, modification date)
- Path validation and sanitization
- Hard link creation (for export)
- File copying with progress tracking

**Key Functions:**
```javascript
- scanDirectory(path, recursive = true) → Promise<FileInfo[]>
- getFileMetadata(filePath) → Promise<FileMetadata>
- createHardLink(source, destination) → Promise<void>
- copyFile(source, destination, progressCallback) → Promise<void>
- validatePath(path) → boolean
```

**Dependencies:**
- `fs-extra` - Enhanced file system operations
- `path` - Path manipulation
- `glob` - Pattern matching for file discovery

---

### 2. Database Service (`services/database.js`)

**Capabilities:**
- SQLite database connection and management
- Schema migrations
- Transaction support
- Query optimization with prepared statements
- Connection pooling (single connection for SQLite)

**Key Functions:**
```javascript
- initializeDatabase() → Promise<void>
- runMigration(version) → Promise<void>
- query(sql, params) → Promise<Array>
- insert(table, data) → Promise<number> // returns ID
- update(table, id, data) → Promise<void>
- delete(table, id) → Promise<void>
- beginTransaction() → Promise<void>
- commit() → Promise<void>
- rollback() → Promise<void>
```

**Database Tables:**
- `photos` - Photo metadata
- `tags` - AI and user tags
- `embeddings` - CLIP vector embeddings (BLOB)
- `user_actions` - AI memory patterns
- `conversations` - Search/interaction history
- `export_history` - Export job tracking

**Dependencies:**
- `better-sqlite3` - Fast SQLite3 bindings (synchronous, better for Electron)
- OR `sql.js` - Pure JS SQLite (if native modules are problematic)

---

### 3. Thumbnail Service (`services/thumbnail.js`)

**Capabilities:**
- Generate 256x256 PNG thumbnails from photos
- Support RAW formats (via sharp/exifr)
- Cache thumbnails to disk
- Batch processing with progress tracking
- Thumbnail retrieval

**Key Functions:**
```javascript
- generateThumbnail(photoPath, outputPath) → Promise<string>
- generateThumbnailBatch(photos, progressCallback) → Promise<void>
- getThumbnailPath(photoId) → string
- clearThumbnailCache() → Promise<void>
```

**Dependencies:**
- `sharp` - High-performance image processing (supports RAW via libvips)
- `exifr` - EXIF metadata extraction
- `jimp` - Alternative if sharp has issues (pure JS, slower)

---

### 4. EXIF/Metadata Service (`services/metadata.js`)

**Capabilities:**
- Extract EXIF data (date taken, camera, settings)
- Extract IPTC data (keywords, captions)
- Parse date/time from multiple sources
- Fallback to file system dates

**Key Functions:**
```javascript
- extractMetadata(filePath) → Promise<PhotoMetadata>
- getDateTaken(filePath) → Promise<Date>
- getCameraInfo(filePath) → Promise<CameraInfo>
- getKeywords(filePath) → Promise<string[]>
```

**Dependencies:**
- `exifr` - Fast EXIF/IPTC extraction
- `exiftool-vendored` - Full-featured EXIF tool (larger, more reliable)

---

### 5. AI Model Service (`services/aiModels.js`)

**Capabilities:**
- Load CLIP model (text-to-image embeddings)
- Load BLIP-2 model (image captioning)
- Model initialization and memory management
- Batch processing for performance
- GPU detection and utilization

**Key Functions:**
```javascript
- initializeCLIP() → Promise<void>
- initializeBLIP() → Promise<void>
- generateEmbedding(imagePath) → Promise<Float32Array> // CLIP
- generateTextEmbedding(text) → Promise<Float32Array> // CLIP
- generateTags(imagePath) → Promise<Tag[]>
- processBatch(images, callback) → Promise<void>
```

**Dependencies:**
- `@xenova/transformers` - Hugging Face Transformers in JavaScript (runs in Node.js)
- OR `onnxruntime-node` - ONNX Runtime for Node.js (if using ONNX models)
- `sharp` - Image preprocessing for models

**Model Files:**
- CLIP ViT-B/32 (~300MB) - Download on first launch
- BLIP-2 (~1GB) - Download on first launch
- Store in `app-data/models/` directory

---

### 6. Vector Search Service (`services/vectorSearch.js`)

**Capabilities:**
- FAISS index management (HNSW index)
- Add embeddings to index
- Similarity search (find similar photos)
- Index persistence (save/load from disk)
- Incremental updates

**Key Functions:**
```javascript
- initializeIndex(dimensions = 512) → Promise<void>
- addEmbedding(photoId, embedding) → Promise<void>
- searchSimilar(queryEmbedding, k = 10) → Promise<SearchResult[]>
- saveIndex(path) → Promise<void>
- loadIndex(path) → Promise<void>
- clearIndex() → Promise<void>
```

**Dependencies:**
- `faiss-node` - FAISS bindings for Node.js (requires C++ compilation)
- OR `hnswlib-node` - Pure JS HNSW implementation (slower but easier)
- OR custom implementation using `ml-matrix` for cosine similarity

**Alternative (Simpler):**
- Use SQLite with vector similarity via cosine distance
- Store embeddings as BLOB, compute similarity in JavaScript
- Slower but no native dependencies

---

### 7. Import Service (`services/importService.js`)

**Capabilities:**
- Orchestrate photo import workflow
- Background processing with progress tracking
- Duplicate detection (file hash)
- Batch AI processing
- Error handling and recovery

**Key Functions:**
```javascript
- importFolder(folderPath, options) → Promise<ImportJob>
- getImportProgress(jobId) → Promise<ImportProgress>
- cancelImport(jobId) → Promise<void>
- resumeImport(jobId) → Promise<void>
```

**Import Workflow:**
1. Scan directory for photos
2. Check duplicates (hash comparison)
3. Generate thumbnails (batch)
4. Extract metadata (EXIF)
5. Generate CLIP embeddings (batch, background)
6. Generate BLIP tags (batch, background)
7. Insert into database
8. Update FAISS index
9. Emit progress events

**Dependencies:**
- `crypto` - File hashing (SHA256)
- All services above

---

### 8. Search Service (`services/searchService.js`)

**Capabilities:**
- Date range search
- Tag-based search
- Visual search (CLIP text-to-image)
- Similarity search (find similar photos)
- Combined search (date + tag + visual)
- Result ranking and pagination

**Key Functions:**
```javascript
- searchByDate(startDate, endDate) → Promise<Photo[]>
- searchByTags(tags, matchAll = false) → Promise<Photo[]>
- searchByText(query) → Promise<SearchResult[]>
- findSimilar(photoId, limit = 10) → Promise<Photo[]>
- combinedSearch(filters) → Promise<Photo[]>
```

**Dependencies:**
- Database service
- AI Model service
- Vector Search service

---

### 9. Export Service (`services/exportService.js`)

**Capabilities:**
- Export selected photos to folder
- Organization strategies (date-based, flat, custom)
- Hard link creation (space-efficient)
- Progress tracking
- Export history

**Key Functions:**
```javascript
- exportPhotos(photoIds, destination, options) → Promise<ExportJob>
- getExportProgress(jobId) → Promise<ExportProgress>
- cancelExport(jobId) → Promise<void>
- getExportHistory() → Promise<ExportHistory[]>
```

**Organization Strategies:**
- `flat` - All photos in one folder
- `byDate` - `YYYY/MM/DD/` structure
- `byEvent` - Custom field-based
- `custom` - User-defined pattern

**Dependencies:**
- File System service
- Database service

---

### 10. AI Memory Service (`services/aiMemory.js`)

**Capabilities:**
- Track user actions (organize, export, tag preferences)
- Pattern recognition (frequency analysis)
- Generate suggestions based on patterns
- Store and retrieve user preferences

**Key Functions:**
```javascript
- recordAction(actionType, parameters) → Promise<void>
- getSuggestions() → Promise<Suggestion[]>
- applySuggestion(suggestionId) → Promise<void>
- clearHistory() → Promise<void>
```

**Pattern Recognition:**
- Count action frequency (last 30 days)
- Threshold: 3+ occurrences → suggest
- Store in `user_actions` table

**Dependencies:**
- Database service

---

### 11. History Service (`services/historyService.js`)

**Capabilities:**
- Log all user interactions
- Searchable history
- Export history as CSV
- Session tracking

**Key Functions:**
```javascript
- logInteraction(type, input, response, resultCount) → Promise<void>
- getHistory(filters) → Promise<Conversation[]>
- searchHistory(query) → Promise<Conversation[]>
- exportHistory(format = 'csv') → Promise<string> // file path
- clearHistory(daysToKeep = 90) → Promise<void>
```

**Dependencies:**
- Database service

---

## Background Processing Architecture

### Worker Threads for Heavy Operations

**Use Node.js Worker Threads for:**
- AI model inference (CLIP/BLIP)
- Thumbnail generation (batch)
- Large file operations

**Implementation:**
```javascript
// workers/aiWorker.js
const { Worker, isMainThread, parentPort } = require('worker_threads');

if (!isMainThread) {
  // Worker code for AI processing
  parentPort.on('message', async (data) => {
    const result = await processImage(data.imagePath);
    parentPort.postMessage({ success: true, result });
  });
}
```

---

## IPC Communication (Electron Main ↔ Renderer)

### Main Process (`main/main.js`)

**Expose APIs via `ipcMain.handle()`:**

```javascript
const { ipcMain } = require('electron');

// Photo Import
ipcMain.handle('import:folder', async (event, folderPath) => {
  return await importService.importFolder(folderPath);
});

// Search
ipcMain.handle('search:text', async (event, query) => {
  return await searchService.searchByText(query);
});

// Export
ipcMain.handle('export:photos', async (event, photoIds, destination, options) => {
  return await exportService.exportPhotos(photoIds, destination, options);
});

// Progress Events (via ipcMain)
ipcMain.on('import:progress', (event, progress) => {
  event.sender.send('import:progress-update', progress);
});
```

---

## Data Directory Structure

```
halum-data/
├── halum.db              # SQLite database
├── faiss.index           # Vector search index
├── thumbnails/
│   ├── 000/              # Organized by photo ID
│   │   ├── 1.png
│   │   └── 2.png
│   └── 001/
├── models/
│   ├── clip-vit-b-32/    # CLIP model files
│   └── blip-2/           # BLIP model files
├── logs/
│   └── app.log
└── settings.json         # User preferences
```

---

## Performance Targets

**Import:**
- 100-120 photos/minute
- Background processing (non-blocking UI)
- Progress updates every 10 photos

**Search:**
- Date search: <500ms
- Visual search: 2-3 seconds
- Similarity search: 1-2 seconds

**Memory:**
- AI models: ~1.3GB (CLIP + BLIP)
- Database: ~100MB for 50K photos
- Thumbnails: ~1GB for 50K photos
- Total: ~2.5GB for typical library

---

## Error Handling Strategy

**All services should:**
- Return Promise-based APIs
- Throw descriptive errors
- Log errors with context
- Provide user-friendly error messages
- Graceful degradation (if AI fails, fall back to metadata)

**Error Types:**
- `FileNotFoundError`
- `DatabaseError`
- `ModelLoadError`
- `ProcessingError`
- `ValidationError`

---

## Security Considerations

**File System:**
- Validate all file paths (prevent path traversal)
- Sandbox file access (Electron security)
- Read-only access to original photos
- Write access only to app data directory

**Privacy:**
- Zero network requests (after model download)
- All processing local
- User data never leaves device
- Clear data option (delete `halum-data/`)

---

## Dependencies Summary

**Core:**
```json
{
  "better-sqlite3": "^9.0.0",
  "fs-extra": "^11.0.0",
  "sharp": "^0.33.0",
  "exifr": "^7.1.3",
  "glob": "^10.3.0"
}
```

**AI/ML:**
```json
{
  "@xenova/transformers": "^2.17.0",
  "onnxruntime-node": "^1.16.0"
}
```

**Vector Search:**
```json
{
  "hnswlib-node": "^1.0.0"
}
```

**Utilities:**
```json
{
  "date-fns": "^3.0.0",
  "uuid": "^9.0.0"
}
```

---

## Next Steps

1. **Set up Electron project structure**
2. **Implement Database Service** (highest priority)
3. **Implement File System Service**
4. **Implement Thumbnail Service**
5. **Implement Metadata Service**
6. **Integrate AI Models** (CLIP first, then BLIP)
7. **Implement Vector Search** (start with simple cosine similarity)
8. **Build Import Service** (orchestrates everything)
9. **Build Search Service**
10. **Build Export Service**
11. **Add AI Memory and History services**

---

*This document outlines all backend capabilities needed for Halum 1.0 MVP. Each service should be implemented as a separate module with clear interfaces and error handling.*

