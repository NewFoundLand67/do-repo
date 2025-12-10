# Halum Backend: n8n Workflow Architecture

## Overview
This document maps Halum's frontend features to n8n backend workflows. Each button and interaction in the Electron app corresponds to an n8n workflow that handles the backend logic.

**Data Location:** `C:\Users\Nicho\local-ai\packaged\n8n`

---

## UI Button to n8n Workflow Mapping

### 1. Import Photos (📥) - Primary Workflow
**Button Location:** Left sidebar - "Import Photos"
**Current IPC Handler:** `ipcMain.handle('import-folder', ...)`
**n8n Workflow:** `halum-import-photos`

**Functionality:**
- Browse and select photo folder
- Scan recursively for image files (RAW + standard formats)
- Generate thumbnails (256x256)
- AI analysis (CLIP/BLIP for embeddings and tags)
- Store metadata in SQLite
- Handle duplicates via SHA256 hash
- Progress tracking

**n8n Nodes Required:**
```
1. Webhook (POST /api/import/start)
   - Trigger: folder_path (string)

2. Folder Read (Scan directory recursively)
   - Path: {{$json.folder_path}}
   - Filter: *.cr2, *.cr3, *.nef, *.arw, *.jpg, *.jpeg, *.png, *.tiff, *.dng, etc.

3. IF Node (Validate files)
   - Check file extension
   - Check file size (< 100MB)

4. HTTP Request (Generate thumbnail via ImageMagick/Sharp API)
   - Method: POST
   - URL: http://localhost:3001/api/thumbnail
   - Body: file_path, size: 256x256

5. HTTP Request (AI Analysis - Local CLIP/BLIP)
   - Method: POST
   - URL: http://localhost:3002/api/analyze
   - Body: file_buffer or file_path
   - Response: {description, tags[], embedding[]}

6. Calculate SHA256 Hash (Crypto)
   - Input: file_path

7. SQLite Node (Check for duplicates)
   - Query: SELECT id FROM photos WHERE hash = ?
   - Conditional: Skip if exists

8. SQLite Node (Insert photo record)
   - Table: photos
   - Columns: file_path, file_name, file_size, date_taken, thumbnail_path, hash, ai_description, ai_tags, embedding

9. SQLite Node (Insert tags)
   - Table: tags
   - For each tag: photo_id, tag_name, tag_type: 'ai_suggested', confidence
   - Batch insert

10. Webhook Response
    - Status: 200
    - Body: {importedCount, duplicateCount, errorCount, errors[]}
```

**Sub-workflows:**
- `halum-thumb-gen` - Thumbnail generation service
- `halum-ai-analyze` - AI analysis service (CLIP + BLIP)
- `halum-embeddings` - Embedding generation for similarity search

---

### 2. All Photos (🖼️) - Gallery View
**Button Location:** Left sidebar - "All Photos"
**Current IPC Handler:** `ipcMain.handle('get-all-photos', ...)`
**n8n Workflow:** `halum-get-photos`

**Functionality:**
- Query all photos from SQLite
- Return paginated results (default: 100)
- Include thumbnails, metadata, AI tags

**n8n Nodes Required:**
```
1. Webhook (GET /api/photos)
   - Query params: limit (default: 100), offset (default: 0)

2. SQLite Node
   - Query: SELECT * FROM photos ORDER BY date_imported DESC LIMIT ? OFFSET ?

3. SQLite Node (Get tags for each photo)
   - Query: SELECT tag_name FROM tags WHERE photo_id = ? AND user_approved = TRUE
   - For each photo

4. Function Node (Format response)
   - Map photo data
   - Include thumbnail URLs
   - Format dates

5. Webhook Response
   - Body: [{id, file_path, file_name, thumbnail_path, date_taken, tags[]}]
```

---

### 3. Search By Date (📅)
**Button Location:** Left sidebar - "By Date"
**Current IPC Handler:** `ipcMain.handle('search-by-date', ...)`
**n8n Workflow:** `halum-search-date`

**Functionality:**
- Parse natural language dates ("June 2024", "last weekend", "yesterday")
- Convert to SQL date range
- Query SQLite with index

**n8n Nodes Required:**
```
1. Webhook (POST /api/search/date)
   - Body: {query: string} OR {startDate: ISO, endDate: ISO}

2. IF Node (Check query type)
   - Branch 1: Structured dates (startDate, endDate)
   - Branch 2: Natural language

3. OpenAI/Anthropic Node (Parse natural language)
   - Prompt: "Convert 'last weekend' to ISO dates"
   - Response: {startDate, endDate}

4. SQLite Node
   - Query: SELECT * FROM photos WHERE date_taken >= ? AND date_taken <= ?
   - Index: idx_photos_date

5. Webhook Response
   - Body: photos[]

6. SQLite Node (Log to conversations table)
   - Log search query for AI memory
```

---

### 4. Search By Content (🔍) - Visual Search
**Button Location:** Left sidebar - "By Content"
**Current IPC Handler:** *(Not implemented yet - n8n will provide)*
**n8n Workflow:** `halum-search-content`

**Functionality:**
- Natural language visual search ("beach photos", "wedding ceremony", "people dancing")
- Use CLIP embeddings for semantic search
- Vector similarity using FAISS or pgvector

**n8n Nodes Required:**
```
1. Webhook (POST /api/search/content)
   - Body: {query: string, limit: number (default: 50)}

2. OpenAI/Anthropic Node (Optional - enhance query)
   - Prompt: "Expand 'beach photos' to relevant keywords"
   - Response: enhanced_keywords[]

3. HTTP Request (Generate CLIP embedding for query)
   - URL: http://localhost:3002/api/embedding
   - Body: {text: query}
   - Response: embedding[512]

4. SQLite Node with Vector Extension OR External Vector DB
   - Option A: pgvector (PostgreSQL extension)
     - Query: SELECT id, file_path FROM photos ORDER BY embedding <=> ? LIMIT ?
   - Option B: FAISS via Python microservice
     - URL: http://localhost:3003/search
     - Body: {query_embedding: [], top_k: 50}

5. SQLite Node (Get full photo details)
   - Query: SELECT * FROM photos WHERE id IN (...)

6. SQLite Node (Log search query)
   - Table: conversations

7. Webhook Response
   - Body: photos[] with similarity scores
```

---

### 5. Search By Tags (🏷️)
**Button Location:** Left sidebar - "By Tags"
**n8n Workflow:** `halum-search-tags`

**Functionality:**
- Aggregate all AI-suggested and user-added tags
- Show tag cloud/frequency
- Search photos by selected tag(s)

**n8n Nodes Required:**
```
Workflow A - Get All Tags:
1. Webhook (GET /api/tags)
2. SQLite Node
   - Query: SELECT tag_name, COUNT(*) as frequency FROM tags WHERE user_approved = TRUE GROUP BY tag_name ORDER BY frequency DESC
3. Webhook Response: tags[]

Workflow B - Search by Tag:
1. Webhook (POST /api/search/tags)
   - Body: {tags: string[]}

2. SQLite Node
   - Query: SELECT p.* FROM photos p JOIN tags t ON p.id = t.photo_id WHERE t.tag_name IN (?) GROUP BY p.id HAVING COUNT(DISTINCT t.tag_name) = ?
   - Or use INTERSECT for multiple tags

3. Webhook Response: photos[]
```

---

### 6. AI Tags (✨) - Tag Management
**Button Location:** Left sidebar - "AI Tags"
**n8n Workflows:**
- `halum-get-photo-tags` - Get tags for a photo
- `halum-approve-tag` - Approve/reject AI tags
- `halum-add-custom-tag` - Add user tags

**Functionality:**
- Display AI-suggested tags for photo
- Show confidence scores
- User can approve/reject tags
- User can add custom tags

**n8n Nodes Required:**
```
Workflow - Get Photo Tags:
1. Webhook (GET /api/photo/:id/tags)

2. SQLite Node
   - Query: SELECT * FROM tags WHERE photo_id = ? ORDER BY tag_type, confidence DESC

3. Webhook Response: {ai_suggested: [], user_added: []}

---

Workflow - Approve/Reject Tag:
1. Webhook (POST /api/tag/approve)
   - Body: {photo_id, tag_name, action: 'approve'|'reject'}

2. SQLite Node
   - If approve: UPDATE tags SET user_approved = TRUE WHERE photo_id = ? AND tag_name = ?
   - If reject: DELETE FROM tags WHERE photo_id = ? AND tag_name = ?

3. SQLite Node (Log user action for AI memory)
   - Table: user_actions
   - Record: {action_type: 'approve_tag'|'reject_tag', parameters: {photo_id, tag_name}}

4. Webhook Response: {success: true}

---

Workflow - Add Custom Tag:
1. Webhook (POST /api/tag/custom)
   - Body: {photo_id, tag_name}

2. SQLite Node
   - INSERT INTO tags (photo_id, tag_name, tag_type: 'user_added', user_approved: TRUE)

3. Webhook Response: {success: true}
```

---

### 7. Export (📤) - Photo Export
**Button Location:** Left sidebar - "Export"
**n8n Workflow:** `halum-export-photos`

**Functionality:**
- Select photos from search/results
- Choose destination folder
- Copy originals (never move source files)
- Recreate folder structure OR flatten
- Progress tracking

**n8n Nodes Required:**
```
1. Webhook (POST /api/export)
   - Body: {
       photo_ids: number[],
       destination: string,
       structure: 'preserve'|'flatten'|'date_based',
       create_subfolder: string (optional)
     }

2. SQLite Node (Get photo paths)
   - Query: SELECT file_path, file_name FROM photos WHERE id IN (...)

3. IF Node (Check structure option)
   - Branch 1: Preserve original paths
   - Branch 2: Flatten to single folder
   - Branch 3: Organize by date

4. Create Folder Node (Ensure destination exists)

5. IF Node (Check for subfolder option)
   - Create subfolder if specified (e.g., "Johnson Wedding Export")

6. Copy Files Node (For each photo)
   - Source: {{$json.file_path}}
   - Destination: {{$json.destination}}/{{$json.new_filename}}
   - Use streams for large files

7. Progress updates via WebSocket or polling
   - Emit: {current, total, status}

8. SQLite Node (Log user action)
   - Table: user_actions
   - Record: {action_type: 'export', parameters: {photo_count, structure, destination}}

9. Webhook Response (when complete)
   - Body: {success: true, exported_count, destination}
```

---

### 8. History (📝) - Conversation & Action History
**Button Location:** Left sidebar - "History"
**n8n Workflow:** `halum-get-history`

**Functionality:**
- Log all search queries and interactions
- Show searchable history
- Session-based organization

**n8n Nodes Required:**
```
1. Webhook (GET /api/history)
   - Query params: offset, limit, search_term (optional)

2. SQLite Node
   - Query: SELECT * FROM conversations ORDER BY timestamp DESC LIMIT ? OFFSET ?
   - If search_term: Add WHERE user_input LIKE ?

3. Webhook Response: history[]
```

**Sub-workflow: Log Action**
```
1. Webhook (POST /api/log-action) - Internal use
   - Body: {query_type, user_input, ai_response, action_taken, result_count}

2. SQLite Node
   - INSERT INTO conversations (...)

3. Webhook Response: {success: true}
```

---

### 9. Settings (⚙️) - Configuration
**Button Location:** Left sidebar - "Settings"
**n8n Workflows:**
- `halum-get-settings` - Retrieve user settings
- `halum-update-settings` - Update settings

**Functionality:**
- AI model selection (CLIP model variants)
- Thumbnail size settings
- Import preferences
- Export defaults
- AI confidence thresholds

**n8n Nodes Required:**
```
1. Webhook (GET /api/settings)

2. SQLite Node
   - Query: SELECT * FROM settings WHERE user_id = ?

3. Webhook Response: settings{}

---

4. Webhook (POST /api/settings)
   - Body: {settings_object}

5. SQLite Node
   - Upsert settings

6. Webhook Response: {success: true}
```

---

### 10. AI Memory & Learning (💡)
**Functionality:** Track patterns, suggest actions
**n8n Workflow:** `halum-ai-suggestions`

**n8n Nodes Required:**
```
1. Webhook (POST /api/ai/suggest)
   - Trigger: After import or periodically

2. SQLite Node (Get user action patterns)
   - Query: SELECT action_type, parameters, frequency FROM user_actions WHERE frequency > 2 ORDER BY last_used DESC LIMIT 10

3. IF Node (Check for patterns)
   - If frequency >= 3: Generate suggestion

4. OpenAI/Anthropic Node (Optional - enhance suggestion)
   - Prompt: "Suggest helpful action based on patterns: {{$json.patterns}}"

5. Webhook Response: {suggestion: string, action: string, confidence: number}
```

---

### 11. Similarity Search ("More like this")
**Functionality:** Right-click on photo → "Find similar"
**n8n Workflow:** `halum-similarity-search`

**n8n Nodes Required:**
```
1. Webhook (POST /api/search/similar)
   - Body: {photo_id, limit: 50}

2. SQLite Node (Get source photo embedding)
   - Query: SELECT embedding FROM photos WHERE id = ?

3. HTTP Request (FAISS similarity search)
   - URL: http://localhost:3003/faiss/search
   - Body: {query_embedding: [], top_k: 50}

4. SQLite Node (Get photo details)
   - Query: SELECT * FROM photos WHERE id IN (...)

5. Webhook Response: photos[] with similarity scores
```

---

## Supporting Microservices (Local AI)

### 1. CLIP Service (Port 3002)
- **Model:** OpenAI CLIP ViT-B/32 or ViT-L/14
- **Endpoints:**
  - POST `/api/embedding` - Generate embedding for image or text
  - POST `/api/analyze` - Generate description and tags
- **Technology:** Python + Transformers + PyTorch
- **Storage:** Model cached at `C:\Users\Nicho\local-ai\models\clip`

### 2. Thumbnail Service (Port 3001)
- **Technology:** Sharp (Node.js) or ImageMagick
- **Endpoints:**
  - POST `/api/thumbnail` - Generate thumbnail from image
- **Storage:** Thumbnails cached at `C:\Users\Nicho\local-ai\thumbnails`

### 3. FAISS Service (Port 3003)
- **Technology:** Python + FAISS
- **Function:** Fast vector similarity search
- **Endpoints:**
  - POST `/faiss/index` - Add embeddings to index
  - POST `/faiss/search` - Search similar vectors
- **Storage:** Index at `C:\Users\Nicho\local-ai\faiss\halum.index`

---

## SQLite Database Schema (n8n Implementation)

### Table: photos
```sql
CREATE TABLE photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  file_path TEXT UNIQUE NOT NULL,
  file_name TEXT NOT NULL,
  file_size INTEGER,
  date_taken TIMESTAMP,
  date_imported TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  thumbnail_path TEXT,
  embedding BLOB,           -- Serialized CLIP embedding
  hash TEXT,                 -- SHA256 for duplicate detection
  ai_description TEXT,
  ai_tags TEXT               -- JSON array
);

-- Indexes
CREATE INDEX idx_photos_date ON photos(date_taken);
CREATE INDEX idx_photos_hash ON photos(hash);
```

### Table: tags
```sql
CREATE TABLE tags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  photo_id INTEGER NOT NULL REFERENCES photos(id),
  tag_name TEXT NOT NULL,
  tag_type TEXT CHECK(tag_type IN ('ai_suggested', 'user_added')),
  confidence REAL,
  user_approved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_tags_photo ON tags(photo_id);
CREATE INDEX idx_tags_name ON tags(tag_name);
```

### Table: user_actions (AI Memory)
```sql
CREATE TABLE user_actions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  action_type TEXT NOT NULL,  -- 'organize_by', 'approve_tag', 'export', etc.
  parameters TEXT,              -- JSON
  frequency INTEGER DEFAULT 1,
  last_used TIMESTAMP
);

CREATE INDEX idx_actions_type ON user_actions(action_type);
```

### Table: conversations (History)
```sql
CREATE TABLE conversations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  query_type TEXT,              -- 'search', 'tag', 'export'
  user_input TEXT,
  ai_response TEXT,
  action_taken TEXT,
  result_count INTEGER
);

CREATE INDEX idx_conv_timestamp ON conversations(timestamp);
```

### Table: settings
```sql
CREATE TABLE settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT UNIQUE NOT NULL,
  value TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## n8n Workflow Implementation Order

### Phase 1: Foundation (Week 1)
1. ✅ Setup n8n instance in `C:\Users\Nicho\local-ai\packaged\n8n`
2. ✅ Create SQLite database and schema
3. ✅ Build `halum-get-photos` workflow (simplest)
4. ✅ Build `halum-import-photos` workflow (core functionality)
5. ✅ Build `halum-get-photo-tags` workflow
6. Test with Postman/curl

### Phase 2: Search (Week 2)
7. Build `halum-search-date` workflow
8. Build `halum-search-content` workflow
9. Build `halum-search-tags` workflow
10. Setup CLIP service (Python microservice)
11. Test search functionality

### Phase 3: AI Features (Week 3)
12. Build `halum-approve-tag` workflow
13. Build `halum-add-custom-tag` workflow
14. Build `halum-export-photos` workflow
15. Build `halum-get-history` workflow
16. Build `halum-ai-suggestions` workflow

### Phase 4: Polish (Week 4)
17. Build `halum-similarity-search` workflow
18. Build `halum-get-settings` and `halum-update-settings`
19. Performance optimization
20. Error handling and logging
21. Test all workflows end-to-end

---

## Electron to n8n Connection Architecture

### Current Architecture (Direct SQLite)
```
Electron Frontend → IPC → Electron Main (TypeScript) → SQLite (via better-sqlite3)
```

### New Architecture (n8n Backend)
```
Electron Frontend → HTTP API → n8n Webhook Workflows → SQLite (via n8n SQLite node)
                                    ↓
                             Microservices (CLIP, FAISS, Thumbnail)
```

### Implementation Steps (AFTER n8n Workflows Complete)

1. **Create API Client Service**
   ```typescript
   // src/api/client.ts
   export class HalumAPI {
     private baseUrl: string = 'http://localhost:5678/api';

     async importPhotos(folderPath: string): Promise<ImportResult> {
       const response = await fetch(`${this.baseUrl}/import/start`, {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ folder_path: folderPath })
       });
       return response.json();
     }

     async getPhotos(limit: number = 100): Promise<Photo[]> {
       const response = await fetch(`${this.baseUrl}/photos?limit=${limit}`);
       return response.json();
     }

     // ... other methods for each workflow
   }
   ```

2. **Replace IPC Calls with HTTP Calls**
   ```typescript
   // In renderer process (main.js)
   // Before: await electronAPI.importFolder(folderPath)
   // After: await halumAPI.importPhotos(folderPath)
   ```

3. **Add WebSocket for Real-time Updates**
   ```typescript
   // For import progress, notifications
   const ws = new WebSocket('ws://localhost:5678/ws');
   ws.on('message', (data) => {
     const progress = JSON.parse(data);
     updateProgress(progress.percent, progress.status);
   });
   ```

4. **Update Preload Script**
   ```typescript
   // Remove database operations
   // Keep only: theme, UI state, local preferences
   // API calls happen directly from renderer
   ```

5. **Remove Direct SQLite Dependencies**
   ```bash
   # From electron app package.json
   npm uninstall better-sqlite3
   # Keep only: UI and API client
   ```

---

## n8n Node Configuration Details

### Webhook Node Setup
```
Authentication: None (local only)
Path: /api/{workflow-name}
Method: POST/GET as needed
Response: "Using 'Respond to Webhook' node"
```

### SQLite Node Setup
```
Database Path: C:\Users\Nicho\local-ai\packaged\halum.sqlite

Operation: Execute Query
Query: Use parameters (?) for security

For SELECT queries:
- Return All Rows: Yes
- Add Field: table
```

### HTTP Request Node (Microservices)
```
Authentication: None (local)
Ignore SSL Issues: Yes (for local development)
Response: Full Response
```

---

## Testing Each Workflow

### 1. Import Photos
```bash
curl -X POST http://localhost:5678/api/import/start \
  -H "Content-Type: application/json" \
  -d '{"folder_path": "C:/Users/Nicho/Pictures/Wedding-Shoot"}'
```

### 2. Get Photos
```bash
curl http://localhost:5678/api/photos?limit=10
```

### 3. Search by Date
```bash
curl -X POST http://localhost:5678/api/search/date \
  -H "Content-Type: application/json" \
  -d '{"startDate": "2024-06-01", "endDate": "2024-06-30"}'
```

### 4. Search by Content
```bash
curl -X POST http://localhost:5678/api/search/content \
  -H "Content-Type: application/json" \
  -d '{"query": "beach photos"}'
```

---

## Performance Optimization

### 1. Indexing
```sql
-- Critical indexes (already in schema)
CREATE INDEX idx_photos_date ON photos(date_taken);
CREATE INDEX idx_tags_photo ON tags(photo_id);
CREATE INDEX idx_tags_name ON tags(tag_name);
```

### 2. n8n Workflow Optimization
- Enable "Execute Once" for batch operations
- Use batching for SQLite inserts (100 records at a time)
- Cache microservice responses in n8n
- Use pagination for large result sets

### 3. Caching Strategy
- Thumbnails: Local filesystem (Sharp)
- AI Embeddings: Cache in SQLite + FAISS index
- Tag suggestions: Cache by photo hash
- Search results: Cache for 5 minutes if identical query

---

## Error Handling

### n8n Error Flows
```
Each workflow should have:
1. Error trigger node
2. Log to error table
3. Send notification if critical
4. Return user-friendly error message
```

### Error Response Format
```json
{
  "success": false,
  "error": "Import failed: No supported files found",
  "error_code": "NO_FILES",
  "details": {...}
}
```

---

## Security Considerations

1. **Input Validation**
   - Validate file paths (prevent directory traversal)
   - Sanitize SQL parameters (use prepared statements)
   - Limit payload size

2. **Rate Limiting**
   - n8n built-in rate limiting
   - Especially for expensive operations (AI analysis, similarity search)

3. **File Access**
   - Only allow access to user-specified directories
   - Validate file extensions

4. **Local Only**
   - Bind to localhost only
   - No external access needed

---

## Monitoring & Logging

### n8n Workflow Metrics
- Execution time per workflow
- Success/failure rates
- Node-specific performance

### Custom Logging
```sql
CREATE TABLE workflow_logs (
  id INTEGER PRIMARY KEY,
  workflow_name TEXT,
  execution_time_ms INTEGER,
  success BOOLEAN,
  error TEXT,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## Next Steps

1. **Setup n8n**
   ```bash
   cd C:\Users\Nicho\local-ai\packaged
   n8n start --tunnel
   ```

2. **Create first workflow** (halum-get-photos)
   - Start n8n web interface
   - Create workflow
   - Test with curl

3. **Build microservices** (Week 2)
   - CLIP service (Python)
   - Thumbnail service (Node.js)
   - FAISS service (Python)

4. **Test integration** (Week 3)
   - Test each workflow independently
   - Chain workflows together
   - Performance testing

5. **Update Electron app** (Week 4)
   - Add API client
   - Replace IPC calls
   - Test end-to-end

---

## Questions to Resolve

1. **Embeddings Storage:** SQLite BLOB vs external file?
2. **Vector Search:** FAISS vs pgvector vs Qdrant?
3. **Thumbnail Storage:** Filesystem vs SQLite BLOB?
4. **Progress Updates:** Polling vs WebSockets vs Server-Sent Events?
5. **Batch Processing:** Process 100 photos at once vs single workflow per photo?

---

## Resources

- **SQLite Node:** https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-base.sqlite/
- **Webhook Node:** https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/
- **n8n Best Practices:** https://docs.n8n.io/hosting/best-practices/

---

**Document Version:** 1.0
**Created:** 2025-11-18
**Author:** Claude (based on Halum Product Brief v1.0)
**Status:** Ready for n8n implementation
