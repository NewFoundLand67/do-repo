# Architecture: Halum 1.0 (Electron + n8n)

## Executive Summary

**Halum 1.0 is an AI-powered, local-first desktop application built with Electron and powered by an n8n backend for professional photographers.** The architecture supports intelligent photo organization, natural language search and retrieval, automatic AI tagging, and similarity search while maintaining complete data privacy through local-only processing.

**Current Tech Stack:**
- **Frontend:** Electron (desktop framework)
- **UI:** HTML5 + CSS3 (Tailwind CSS) + vanilla JavaScript
- **Backend:** n8n (workflow engine) + SQLite
- **AI Models:** CLIP (visual embeddings) + BLIP (image captioning)
- **Services:** Local microservices (Sharp for thumbnails, FAISS for similarity search)
- **Data Flow:** Electron → n8n (HTTP) → SQLite + AI Services

---

## Technology Stack (Current Implementation)

### Frontend (Electron App)

**Electron Framework (v28+)**
- **Location:** `C:\Users\Nicho\Desktop\test bmad\halum-electron\`
- **Structure:**
  - `src\` - Renderer process (UI)
    - `index.html` - Main UI
    - `styles.css` - Styling
    - `main.js` - Frontend logic
  - `src-electron\` - Main process (backend)
    - `main.ts` - Electron entry point
    - `preload.ts` - IPC bridge
    - `services\` - Business logic
    - `repositories\` - Database access
    - `database.ts` - SQLite connection
- **Key Features:**
  - Cross-platform (Windows, macOS, Linux)
  - IPC communication (Inter-Process Communication)
  - File system access
  - Native dialogs (folder selection)

**UI Technology**
- **HTML5 + CSS3** (vanilla - no frameworks)
- **Tailwind CSS** (v3.4+) - Utility-first styling
- **Vanilla JavaScript** (ES2020) - No React/Vue/Svelte
- **Web APIs:** Fetch, File, Drag-and-Drop

### Backend (n8n Workflows)

**n8n Workflow Engine**
- **Location:** `C:\Users\Nicho\local-ai\packaged\n8n\`
- **Port:** 5678 (default)
- **Purpose:** Business logic orchestration
- **Communication:** HTTP Webhooks

**Core Workflows:**
1. `halum-import-photos` - Photo import and AI analysis
2. `halum-get-photos` - Photo gallery with pagination
3. `halum-search-date` - Date-based search
4. `halum-search-content` - Visual/natural language search
5. `halum-search-tags` - Tag-based search
6. `halum-tag-management` - Approve/reject AI tags
7. `halum-export-photos` - Export with organization options
8. `halum-get-history` - Conversation history
9. `halum-ai-suggestions` - Pattern learning
10. `halum-similarity-search` - "More like this" feature

### Database

**SQLite (v3.40+)**
- **Location:** `C:\Users\Nicho\local-ai\packaged\halum.sqlite`
- **Type:** Embedded database (serverless)
- **Access:** Via n8n SQLite nodes and direct connection
- **Tables:**
  - `photos` - Core photo metadata
  - `tags` - AI and user-generated tags
  - `user_actions` - AI memory (pattern tracking)
  - `conversations` - Search/interaction history
  - `settings` - User preferences

### AI Services

**CLIP Model (Visual Embeddings)**
- **Purpose:** Convert images to vector embeddings for similarity search
- **Version:** ViT-B/32 or ViT-L/14
- **Size:** ~300MB (ViT-B/32)
- **Output:** 512-dimensional vector per image
- **Use Cases:** Visual search, similarity matching, clustering

**BLIP Model (Image Captioning)**
- **Purpose:** Generate descriptions and tags from images
- **Version:** BLIP-2
- **Size:** ~1GB
- **Output:** Natural language descriptions + tag arrays
- **Use Cases:** Automatic tagging, semantic search

### Microservices (Local)

**1. Thumbnail Service**
- **Technology:** Sharp (Node.js) or ImageMagick
- **Port:** 3001 (proposed)
- **Function:** Generate 256x256 thumbnails
- **Input:** Image file path
- **Output:** JPEG thumbnail
- **Storage:** `C:\Users\Nicho\local-ai\thumbnails\`

**2. AI Analysis Service**
- **Technology:** Python + Transformers + PyTorch
- **Port:** 3002 (proposed)
- **Endpoints:**
  - POST `/api/embedding` - Generate CLIP embedding
  - POST `/api/analyze` - Generate description and tags
- **Models:** CLIP, BLIP-2
- **Storage:** `C:\Users\Nicho\local-ai\models\`

**3. FAISS Service (Vector Search)**
- **Technology:** Python + FAISS
- **Port:** 3003 (proposed)
- **Function:** Fast similarity search in vector space
- **Index Type:** HNSW (Hierarchical Navigable Small World)
- **Storage:** `C:\Users\Nicho\local-ai\faiss\halum.index`

---

## Data Flow Architecture

### Current Flow (Direct SQLite)

```
┌─────────────────────────────────────────────────────────┐
│  ELECTRON RENDERER (UI)                                │
│  File: src\main.js                                     │
│  - User clicks "Import Photos"                         │
│  - Call electronAPI.importFolder()                     │
└──────────────────┬──────────────────────────────────────┘
                   │ IPC (Inter-Process Communication)
                   ↓
┌─────────────────────────────────────────────────────────┐
│  ELECTRON MAIN PROCESS                                   │
│  File: src-electron\main.ts                             │
│  - IPC handler: ipcMain.handle('import-folder')        │
└──────────────────┬──────────────────────────────────────┘
                   │
                   ↓
┌─────────────────────────────────────────────────────────┐
│  IMPORT SERVICE (TypeScript)                           │
│  File: src-electron\services\ImportService.ts          │
│  - Scan directory recursively                          │
│  - Generate thumbnails                                 │
│  - Call OpenAI service for analysis                    │
│  - Insert into SQLite                                  │
└──────────────────┬──────────────────────────────────────┘
                   │
                   ↓
┌─────────────────────────────────────────────────────────┐
│  SQLITE DATABASE                                       │
│  Location: AppData\halum.sqlite                        │
│  - Direct connection via better-sqlite3                │
└─────────────────────────────────────────────────────────┘
```

### Future Flow (n8n Backend)

```
┌─────────────────────────────────────────────────────────┐
│  ELECTRON RENDERER (UI)                                │
│  - User clicks "Import Photos"                         │
│  - Call fetch('http://localhost:5678/api/import/start')│
└──────────────────┬──────────────────────────────────────┘
                   │ HTTP Request (localhost)
                   ↓
┌─────────────────────────────────────────────────────────┐
│  N8N WEBHOOK NODE                                      │
│  Endpoint: POST /api/import/start                      │
│  - Receives folder_path                                │
└──────────────────┬──────────────────────────────────────┘
                   │ Workflow Execution
                   ↓
┌─────────────────────────────────────────────────────────┐
│  N8N WORKFLOW NODES                                    │
│  - Folder Read (scan directory)                        │
│  - Function (validate files)                           │
│  - HTTP Request (thumbnail service)                    │
│  - HTTP Request (AI analysis service)                  │
│  - SQLite Node (insert metadata)                       │
│  - HTTP Request (FAISS index update)                   │
└──────────────────┬──────────────────────────────────────┘
                   ↓
┌─────────────────────────────────────────────────────────┐
│  LOCAL SERVICES (Microservices)                        │
│  - Thumbnail Service (Sharp)                           │
│  - AI Service (CLIP + BLIP models)                     │
│  - FAISS Service (vector search)                       │
└─────────────────────────────────────────────────────────┘
```

---

## Core Features & Implementation

### 1. Photo Import & Virtual Environment

**Status:** ✅ Implemented (Electron Direct)
**n8n Workflow:** `halum-import-photos` (To be built)

**Flow:**
1. User selects folder via native dialog (Electron)
2. Recursive scan for image files (20+ RAW formats + JPEG/PNG/TIFF)
3. **Thumbnail generation** (Sharp service)
   - 256x256 JPEG
   - Cached in thumbnails directory
4. **AI Analysis** (Python service)
   - CLIP embedding generation
   - BLIP tag/description generation
5. **Duplicate detection** (SHA256 hash)
6. SQLite insertion (current: direct, future: via n8n)
7. Progress updates via IPC (current) / WebSocket (future)

**Performance:** 100-120 photos/minute (target)

**Code Locations:**
- `src-electron\main.ts:102-119` - IPC handler
- `src-electron\services\ImportService.ts:43-110` - Import logic
- `src-electron\services\OpenAIService.ts:32-87` - AI analysis

### 2. AI-Assisted Tagging

**Status:** 🔄 Partial (AI via OpenAI API)
**n8n Workflow:** `halum-tag-management`

**Flow:**
1. During import: AI suggests 10-15 tags per photo
2. User views tags in UI
3. User approves/rejects individual tags
4. User adds custom tags
5. Tags stored in database with metadata:
   ```typescript
   {
     tag_type: 'ai_suggested' | 'user_added',
     confidence: 0.0-1.0,
     user_approved: boolean
   }
   ```

**Code Locations:**
- Database: `src-electron\database.ts:92-102` - Tags table schema
- Service: `src-electron\services\OpenAIService.ts:47-63` - Tag generation

### 3. Intelligent Search & Retrieval

**Types:**
- **Date Search:** Natural language ("last weekend", "June 2024")
- **Visual Search:** Natural language ("beach photos", "wedding ceremony")
- **Tag Search:** Multi-tag filtering with AND/OR logic
- **Similarity Search:** "More like this photo"

**Implementation:**
- Date: SQL query on EXIF dates (fast, indexed)
- Visual: CLIP embeddings + FAISS similarity (semantic understanding)
- Tags: Full-text search in SQLite
- Similarity: FAISS vector search (1-2ms)

**n8n Workflows:**
- `halum-search-date` - Date queries (can be direct SQL)
- `halum-search-content` - Visual/semantic (requires embeddings)
- `halum-search-tags` - Tag queries
- `halum-similarity-search` - Vector similarity

**Status:**
- ✅ Date search: Implemented via `ipcMain.handle('search-by-date')`
- ❌ Visual search: Not implemented (requires embeddings storage)
- ❌ Similarity search: Not implemented (requires FAISS)

**Code:**
- `src-electron\main.ts:144-152` - Date search handler
- `src\main.js:200-228` - Search UI handling

### 4. Similarity Search

**Purpose:** Right-click photo → "Find similar"

**Implementation:**
1. Get source photo's CLIP embedding (512-dim vector)
2. Query FAISS index: "find vectors most similar to this one"
3. Return top K results (default: 50)
4. Fetch full photo metadata from SQLite
5. Display in UI

**Required:**
- FAISS service running (Python)
- All photo embeddings pre-computed
- Index updated during import

**Not yet implemented**

### 5. AI Memory & Learning

**Purpose:** Track patterns, suggest actions

**Implementation:**
- Track user actions in `user_actions` table
- Pattern recognition (frequency analysis)
- Suggestion threshold: 3+ occurrences
- Example suggestions:
  - "I notice you usually organize by date. Want me to do that?"
  - "You've approved 'wedding' tags for 20 photos. Apply to all?"

**Table Schema:**
```sql
CREATE TABLE user_actions (
  id INTEGER PRIMARY KEY,
  timestamp TIMESTAMP,
  action_type TEXT,      -- 'organize_by', 'export_structure', 'approve_tag'
  parameters TEXT,        -- JSON: {"by": "date"}
  frequency INTEGER,
  last_used TIMESTAMP
);
```

**Status:** ⚠️ Database schema exists, logic not implemented

**Future:** Will be implemented via `halum-ai-suggestions` workflow

---

## Database Schema (Current)

### Table: photos
```sql
CREATE TABLE photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  file_path TEXT UNIQUE NOT NULL,        -- Original location
  file_name TEXT NOT NULL,
  file_size INTEGER,
  date_taken TIMESTAMP,                  -- From EXIF data
  date_imported TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  thumbnail_path TEXT,                   -- Generated thumbnail location
  embedding BLOB,                        -- Serialized CLIP vector (512 dims)
  hash TEXT,                             -- SHA256 for duplicate detection
  ai_description TEXT,                   -- BLIP-generated description
  ai_tags TEXT                          -- JSON array: ["tag1", "tag2"]
);

-- Indexes
CREATE INDEX idx_photos_date ON photos(date_taken);
CREATE INDEX idx_photos_hash ON photos(hash);
CREATE INDEX idx_photos_path ON photos(file_path);
```

**Size Estimate:**
- 100 bytes per row (metadata only)
- 2KB per embedding (512 × 4 bytes)
- 50,000 photos = ~1.13GB total (including thumbnails)

### Table: tags
```sql
CREATE TABLE tags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  photo_id INTEGER NOT NULL REFERENCES photos(id),
  tag_name TEXT NOT NULL,
  tag_type TEXT CHECK(tag_type IN ('ai_suggested', 'user_added')),
  confidence REAL,                      -- AI confidence (0.0 - 1.0)
  user_approved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_tags_photo ON tags(photo_id);
CREATE INDEX idx_tags_name ON tags(tag_name);
CREATE INDEX idx_tags_approved ON tags(user_approved) WHERE user_approved = TRUE;
```

**Average:** 10 tags per photo × 50,000 photos = 500,000 tag rows

### Table: user_actions (AI Memory)
```sql
CREATE TABLE user_actions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  action_type TEXT NOT NULL,            -- 'import', 'search', 'export', 'organize'
  parameters TEXT,                      -- JSON parameters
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
  query_type TEXT,                      -- 'search', 'tag', 'export'
  user_input TEXT,                      -- What user searched for
  ai_response TEXT,                     -- AI/system response
  action_taken TEXT,                    -- What was done
  result_count INTEGER                  -- Number of results
);

CREATE INDEX idx_conv_timestamp ON conversations(timestamp);
CREATE INDEX idx_conv_type ON conversations(query_type);
```

---

## Performance Targets

### Import Performance
```
Target: 100-120 photos/minute
Breakdown per photo:
- Directory scanning: ~0.1ms
- Thumbnail generation: ~300ms (Sharp)
- SHA256 hashing: ~10ms
- CLIP embedding: ~50ms (GPU: 2-3x faster)
- BLIP tags: ~100ms
- SQLite insert: ~2ms
- Total: ~462ms → ~130 photos/min
```

**Current:** Using OpenAI API (much slower, but simpler for MVP)
**Future:** Local models will achieve targets

### Search Performance
- **Date search:** <500ms (with SQLite index)
- **Tag search:** 100-300ms (with index)
- **Visual search:** 2-3 seconds (CLIP embedding + FAISS)
- **Similarity search:** 1-2ms (FAISS) + photo fetch time

### UI Responsiveness
- **Startup:** <5 seconds (cold), <2 seconds (warm)
- **Photo grid scroll:** 60fps (virtual scrolling)
- **Export:** Progress updates every second
- **Search input:** Debounced 300ms

---

## Security & Privacy

### Local-First Architecture
- ✅ No data transmitted to external servers (after model download)
- ✅ All processing on user's machine
- ✅ Works offline completely
- ✅ User owns all data

### Privacy Compliance
- **GDPR:** Data stays on device (Article 5)
- **Right to erasure:** Delete `halum-data/` folder
- **Data portability:** Export SQLite database
- **No tracking:** Zero analytics (unless opted in)

### File System Security (Electron)
- Read-only access to original photos
- Write access limited to:
  - User data directory (`AppData/Roaming/Halum/`)
  - User-specified export directories
- Native file dialogs for folder selection

---

## Current Implementation Status

| Component | Status | Notes |
|-----------|--------|-------|
| Electron App | ✅ Implemented | UI functional, IPC working |
| Import Photos | ✅ Implemented | Direct SQLite (needs n8n) |
| All Photos View | ✅ Implemented | Grid display, thumbnails |
| Date Search | ✅ Implemented | Basic SQL queries |
| Tag Management | 🔄 Partial | Schema ready, logic incomplete |
| Visual Search | ❌ Not Started | Needs embeddings storage |
| Similarity Search | ❌ Not Started | Needs FAISS service |
| AI Memory | ❌ Not Started | Needs pattern tracking |
| History | 🔄 Partial | Schema exists, not wired up |
| Export | ❌ Not Started | Basic copy needed |
| Settings | ❌ Not Started | Configuration needed |

---

## n8n Migration Plan

### Why Migrate to n8n?

**Current Issues:**
- Business logic embedded in TypeScript
- Hard to modify without rebuild
- Tightly coupled UI/logic
- Difficult to test independently

**n8n Benefits:**
- Visual workflow editor (easier modification)
- Modular components (reusable)
- HTTP API (decoupled from UI)
- Test with curl/Postman
- Future-proof (mobile apps can use same API)

### Migration Steps

**Phase 1: Setup (Week 1)**
1. Install n8n: `npm install -g n8n`
2. Start n8n: `n8n start`
3. Create SQLite database in `C:\Users\Nicho\local-ai\packaged\`
4. Build first workflow: `halum-get-photos` (simplest)

**Phase 2: Core Workflows (Week 2)**
1. `halum-import-photos` - Import with progress tracking
2. `halum-get-photos` - Paginated photo retrieval
3. `halum-get-photo-tags` - Tag display
4. Test all workflows with Postman

**Phase 3: Search (Week 3)**
1. Setup local CLIP service (Python)
2. Build `halum-search-content` (visual search)
3. Build `halum-search-tags` (tag search)
4. Build `halum-similarity-search`
5. Performance testing

**Phase 4: UI Integration (Week 4)**
1. Create API client: `src\api\client.js`
2. Replace IPC calls with HTTP calls:
   ```javascript
   // Before
   await electronAPI.importFolder(path)

   // After
   await fetch('http://localhost:5678/api/import/start', {
     method: 'POST',
     body: JSON.stringify({folder_path: path})
   })
   ```
3. Remove better-sqlite3 dependency
4. Test end-to-end

**Phase 5: Enhancements (Week 5)**
1. Add WebSocket for real-time progress
2. Build `halum-ai-suggestions` workflow
3. Build `halum-export-photos` workflow
4. Add error handling
5. Performance optimization

---

## Development Commands

### Electron App
```bash
cd "C:\Users\Nicho\Desktop\test bmad\halum-electron"

# Install dependencies
npm install

# Run in development
npm run dev

# Build for production
npm run build

# Run tests (if any)
npm test
```

### Starting n8n
```bash
cd "C:\Users\Nicho\local-ai\packaged"

# Install n8n
npm install -g n8n

# Start n8n
n8n start

# Access web interface
# Open: http://localhost:5678
```

---

## File Structure Summary

```
C:\Users\Nicho\Desktop\test bmad\
├── docs/                                  # Documentation
│   ├── product-brief-halum-1.0-2025-11-10.md
│   ├── n8n-backend-architecture-halum.md
│   ├── architecture-electron-current.md   # This file
│   └── architecture-explanation.md
│
└── halum-electron/                       # Electron application
    ├── package.json
    ├── src/
    │   ├── index.html                   # Main UI
    │   ├── styles.css                   # Styling
    │   └── main.js                      # Frontend logic
    └── src-electron/
        ├── main.ts                      # Electron entry
        ├── preload.ts                   # IPC bridge
        ├── database.ts                  # SQLite schema
        └── services/
            ├── ImportService.ts        # Import logic
            └── OpenAIService.ts        # AI analysis

C:\Users\Nicho\local-ai\
└── packaged/
    ├── n8n/                            # n8n installation (future)
    ├── halum.sqlite                    # Database (to be moved here)
    ├── thumbnails/                     # Generated thumbnails
    ├── models/                         # AI model files
    └── faiss/                          # FAISS index files
```

---

## Next Steps (Priority Order)

1. **Immediate (This Week):**
   - Setup n8n in `C:\Users\Nicho\local-ai\packaged\`
   - Create first workflow: `halum-get-photos`
   - Test workflow with curl

2. **Short-term (Next 2 Weeks):**
   - Build all core n8n workflows (import, search, tags)
   - Setup Python AI services (CLIP, BLIP)
   - Performance testing

3. **Medium-term (Month 1):**
   - Migrate Electron to use HTTP APIs
   - Implement similarity search
   - Build AI memory features
   - Add export functionality

4. **Long-term (Month 2-3):**
   - Optimize performance
   - Polish UI/UX
   - Beta testing with photographers
   - Launch preparation

---

## Document Version History

- **v1.0 (2025-11-18):** Initial Electron + n8n architecture documentation
- **Replaces:** ARCHIVE-architecture-tauri-v1.md (Tauri/Rust version)

**Key Changes from Tauri Version:**
- Tauri/Rust → Electron/TypeScript
- Direct SQLite → n8n workflows + HTTP API
- Rust crates → TypeScript services
- Tauri commands → HTTP endpoints
- Local AI (future) → OpenAI API (current, for simplicity)

---

**Status:** 🟢 ACTIVE - Documenting current implementation
**Last Updated:** 2025-11-18
**Next Review:** After n8n migration completion
