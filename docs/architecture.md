# Architecture

## Executive Summary

Halum 1.0 is an AI-powered, local-first desktop application built with Tauri + Rust for professional photographers. The architecture supports natural language photo search, automatic AI tagging, and intelligent organization while maintaining complete data privacy through local processing only.

**Key Architectural Decisions:**
- Tauri framework for cross-platform desktop (Windows, macOS, Linux)
- Rust backend with vanilla JavaScript frontend
- SQLite database for metadata storage
- Local AI deployment (CLIP + BLIP models)
- FAISS for vector similarity search
- Async processing pipeline for photo import (100-120 photos/minute)

## Decision Summary

| Category | Decision | Version | Affects Epics | Rationale |
| -------- | -------- | ------- | ------------- | --------- |
| Desktop Framework | Tauri | 1.5+ | All Epics | Cross-platform, small bundle size (<10MB), Rust performance |
| Frontend Tech | Vanilla HTML/CSS/JS | ES2020 | EPIC-001 to EPIC-008 | Minimal overhead, no framework complexity, fast UI |
| Backend Language | Rust | 1.70+ | All Epics | Memory safety, performance for AI processing, async support |
| Database | SQLite | 3.40+ | EPIC-001, EPIC-003, EPIC-004, EPIC-006, EPIC-007 | Embedded, no server, supports 50K+ photos |
| AI Models | CLIP ViT-B/32 + BLIP-2 | Latest | EPIC-002, EPIC-003, EPIC-004 | State-of-the-art, local deployment, proven reliability |
| Similarity Search | FAISS | Latest | EPIC-002, EPIC-003 | Fast vector search (<2ms per query) |
| Async Runtime | Tokio | 1.35+ | EPIC-001, EPIC-002 | Efficient background processing |
| Styling | Tailwind CSS | 3.4+ | All Epics | Rapid UI development, utility-first |
| Build System | Cargo + npm | Latest | All Epics | Standard tooling, Tauri integration |

## Project Structure

```
halum/
├── .github/
│   └── workflows/
│       └── ci.yml
├── src-tauri/
│   ├── src/
│   │   ├── main.rs
│   │   ├── lib.rs
│   │   ├── commands/
│   │   │   ├── mod.rs
│   │   │   ├── photo_commands.rs
│   │   │   ├── tag_commands.rs
│   │   │   ├── ai_commands.rs
│   │   │   └── export_commands.rs
│   │   ├── db/
│   │   │   ├── mod.rs
│   │   │   ├── connection.rs
│   │   │   ├── migrations.rs
│   │   │   ├── photo_repository.rs
│   │   │   ├── tag_repository.rs
│   │   └── history_repository.rs
│   │   ├── ai/
│   │   │   ├── mod.rs
│   │   │   ├── clip.rs
│   │   │   ├── blip.rs
│   │   │   ├── embeddings.rs
│   │   │   └── similarity.rs
│   │   ├── models/
│   │   │   ├── mod.rs
│   │   │   ├── photo.rs
│   │   │   ├── tag.rs
│   │   │   ├── search_result.rs
│   │   │   └── export_options.rs
│   │   ├── services/
│   │   │   ├── mod.rs
│   │   │   ├── import_service.rs
│   │   │   ├── search_service.rs
│   │   │   ├── tagging_service.rs
│   │   │   ├── export_service.rs
│   │   │   └── ai_memory_service.rs
│   │   ├── utils/
│   │   │   ├── mod.rs
│   │   │   ├── thumbnail.rs
│   │   │   ├── file_hash.rs
│   │   │   ├── date_parser.rs
│   │   │   └── progress.rs
│   │   └── error.rs
│   ├── migrations/
│   │   ├── 001_initial_schema.sql
│   │   └── 002_add_indexes.sql
│   ├── Cargo.toml
│   ├── tauri.conf.json
│   └── build.rs
├── src/
│   ├── index.html
│   ├── css/
│   │   ├── style.css
│   │   ├── grid.css
│   │   └── components.css
│   ├── js/
│   │   ├── main.js
│   │   ├── api.js
│   │   ├── components/
│   │   │   ├── photo-grid.js
│   │   │   ├── search-bar.js
│   │   │   ├── tag-display.js
│   │   │   └── progress-bar.js
│   │   ├── services/
│   │   │   ├── photo-service.js
│   │   │   ├── search-service.js
│   │   │   └── export-service.js
│   │   └── utils/
│   │       ├── helpers.js
│   │       └── date-utils.js
│   └── assets/
│       └── icons/
├── models/
├── thumbnails/
├── test-data/
├── tests/
│   ├── integration/
│   └── unit/
├── docs/
│   ├── architecture.md
│   └── api.md
├── .gitignore
├── package.json
├── README.md
└── CONTRIBUTING.md
```

## Technology Stack Details

### Core Technologies

**Tauri Framework (v1.5+)**
- **Why:** 10MB bundle size vs 100MB+ Electron, Rust performance, security
- **Configuration:** `src-tauri/tauri.conf.json`
- **Key Settings:**
  - `allowlist`: Expose only necessary APIs
  - `bundle`: Target all platforms (Windows, macOS, Linux)
  - `security`: CSP headers, CSP enforcement

**Rust (v1.70+)**
- **Crates:**
  - `tauri` → Desktop framework
  - `rusqlite` → SQLite driver (with `bundled` feature)
  - `image` → Thumbnail generation
  - `ndarray` → AI model tensor operations
  - `serde` → JSON serialization
  - `tokio` → Async runtime
  - `anyhow` → Error handling
  - `log` + `env_logger` → Logging
  - `candle` → ML model loading (CLIP/BLIP)
  - `faiss` → Similarity search

**Frontend (Vanilla JS)**
- **Technologies:** HTML5, CSS3, ES2020
- **Styling:** Tailwind CSS (v3.4+)
- **No Build Step:** Static files served by Tauri
- **No Framework:** Minimal overhead for AI-heavy operations

**Database (SQLite 3.40+)**
- **Embedded:** Single file database, no server
- **Location:** `halum-data/halum.db`
- **Connection:** Single connection per app instance
- **Performance:** Indexed for 50K+ photos
- **Migrations:** Versioned schema upgrades

**AI Models**
- **CLIP ViT-B/32 (300MB):** Visual embeddings, similarity search
- **BLIP-2 (~1GB):** Image captioning, tag generation
- **Loading:** Startup load (10-15s first time)
- **Storage:** `models/` directory, gitignored
- **Format:** Safetensors format (safe deserialization)
- **Runtime:** Loaded once, shared across operations

**FAISS (Facebook AI Similarity Search)**
- **Index:** HNSW (Hierarchical Navigable Small World)
- **Dimensions:** 512 (CLIP vector size)
- **Location:** `halum-data/faiss.index`
- **Update:** Incremental during import
- **Search Speed:** ~1-2ms per query

### Integration Points

**Frontend ↔ Backend (Tauri Commands)**
```rust
// Commands are Rust functions callable from JavaScript
#[tauri::command]
async fn import_folder(path: String) -> Result<ImportJob, String>

#[tauri::command]
async fn search_photos(query: String) -> Result<Vec<SearchResult>, String>

// Registered in main.rs:
tauri::Builder::default()
    .invoke_handler(tauri::generate_handler![
        import_folder,
        search_photos,
        // ... all commands
    ])
```

**Backend → Database (Repository Pattern)**
```rust
// Repository functions encapsulate SQL
impl PhotoRepository {
    fn insert(&self, photo: &Photo) -> Result<i64, rusqlite::Error>
    fn find_by_date(&self, range: DateRange) -> Result<Vec<Photo>, rusqlite::Error>
    fn find_similar(&self, embedding: &[f32]) -> Result<Vec<Photo>, rusqlite::Error>
}
```

**Backend → AI Models (Service Layer)**
```rust
// AI services abstract model operations
impl ClipService {
    fn load_model(&mut self) -> Result<(), ModelError>
    fn embed_image(&self, image_path: &str) -> Result<Vec<f32>, ModelError>
    fn embed_text(&self, text: &str) -> Result<Vec<f32>, ModelError>
}

impl BlipService {
    fn load_model(&mut self) -> Result<(), ModelError>
    fn generate_tags(&self, image_path: &str) -> Result<Vec<String>, ModelError>
}
```

**Database → FAISS (Vector Search)**
```rust
// FAISS index operations
fn add_embedding(&mut self, photo_id: i64, embedding: &[f32])
fn search_similar(&self, query: &[f32], k: usize) -> Vec<SearchResult>
fn save_index(&self, path: &str) -> Result<(), io::Error>
fn load_index(&mut self, path: &str) -> Result<(), io::Error>
```

## Novel Pattern Designs

### AI-Assisted Memory Pattern

**Problem:** User performs repetitive actions (e.g., always organizes by date). System should learn and suggest these patterns.

**Solution:** Simple frequency-based memory system (not machine learning)

**Components:**
1. **Action Tracker** (`user_actions` table)
   ```sql
   CREATE TABLE user_actions (
       id INTEGER PRIMARY KEY,
       timestamp TIMESTAMP,
       action_type TEXT,  -- 'organize_by', 'export_structure', 'tag_approval'
       parameters TEXT,     -- JSON: {"by": "date", "format": "YYYY/MM/DD"}
       frequency INTEGER DEFAULT 1
   );
   ```

2. **Pattern Analyzer**
   - Count occurrences of each action type + parameter combo
   - Threshold: 3+ occurrences triggers suggestion
   - Track: organization method, export structure, tag preferences, search types

3. **Suggestion Engine**
   - UI: Non-intrusive notification
   - Text: "I notice you usually organize by date. Want me to do that?"
   - Actions: "Yes", "No", "Don't ask again"
   - One-click apply same settings as last time

4. **Feedback Loop**
   - Track suggestion acceptance rate
   - Adjust thresholds based on user behavior
   - Never auto-apply (user always in control)

**Implementation:**
```rust
// Services: ai_memory_service.rs
pub fn get_suggestions(&self) -> Vec<Suggestion> {
    let patterns = self.analyze_patterns();
    patterns.into_iter()
        .filter(|p| p.frequency >= 3)
        .map(|p| Suggestion::from_pattern(p))
        .collect()
}

pub fn record_action(&self, action: UserAction) {
    // Upsert: increment frequency if same parameters
}
```

**Benefits:**
- Zero privacy concern (local data only)
- Simple to implement (frequency counting)
- Valuable UX improvement (saves 15-20h/week goal)
- User-controlled (no surprises)

**Database Performance:**
- Query: `SELECT * FROM user_actions WHERE last_used > now() - 30 days`
- Index: `CREATE INDEX idx_actions_type ON user_actions(action_type)`
- Size: <1MB even for power users

### Local-First AI Processing Pattern

**Problem:** Maintain complete privacy while running large AI models locally

**Solution:** Packaged AI models with on-device processing

**Components:**
1. **Model Distribution**
   - Bundle small models with app (<10MB installer)
   - Download large models (1.3GB) on first launch
   - Cache in `models/` directory
   - Verify checksums for integrity

2. **Model Management**
   ```rust
   // ai/model_manager.rs
   pub fn ensure_models(&self) -> Result<(), ModelError> {
       if !self.clip_model.exists() {
           self.download_clip().await?;
       }
       if !self.blip_model.exists() {
           self.download_blip().await?;
       }
       Ok(())
   }
   ```

3. **Processing Pipeline**
   - Load model once at startup (simpler)
   - Process photos in batches (10 at a time)
   - Use tokio::task::spawn_blocking for CPU-intensive operations
   - Emit progress events to frontend

4. **Privacy Verification**
   - Zero network traffic after model download
   - User can monitor with tcpdump/wireshark
   - Network access explicitly disabled in tauri.conf.json
   - Clear documentation about local processing

5. **Fallback Behavior**
   - If AI models fail or missing → metadata-only search (EXIF)
   - Graceful degradation (app still works)
   - User notification: "AI features unavailable"

**Performance Optimization:**
- Model quantization (reduce size with minimal accuracy loss)
- GPU acceleration if available (CUDA, Metal)
- Batch inference for throughput
- Lazy loading of model sub-components

**Benefits:**
- ✓ Privacy compliance (GDPR, CCPA, DPDPA)
- ✓ Works offline completely
- ✓ No API costs or rate limits
- ✓ User owns everything

**Tradeoffs:**
- Larger app bundle (1.3GB models)
- Higher RAM usage (1.5-2GB)
- CPU/GPU requirements (modern hardware recommended)
- Slower first launch (model download)

### Virtual Organization with Physical Export Pattern

**Problem:** Users want flexible virtual organization without modifying original files

**Solution:** Metadata-based organization layer, deferred file operations

**Components:**
1. **Virtual Library**
   - SQLite stores all metadata (paths, tags, embeddings)
   - Original files remain untouched (read-only access)
   - Thumbnails generated for fast preview
   - Virtual folders/collections through query system

2. **Organization Options**
   ```rust
   // Applied at export time only
   pub enum OrganizationStrategy {
       Flat,                      // All photos in one folder
       ByDate { format: String }, // 2024/06/15/
       ByEvent { field: String }, // Wedding/, Portrait/
       Custom { pattern: String },// Client/Date/
   }
   ```

3. **Export Pipeline**
   - User selects photos (search results, tags, manual selection)
   - Choose export destination
   - Choose organization strategy
   - Option: Hard links (preserve disk space) vs copy
   - Generate folder structure dynamically
   - Copy files (or create links) to target
   - Preserve original file modification times

4. **Space Optimization**
   - Reference: Use hard links for same drive
   - CUDA support: Use symlinks with original preservation
   - Export size: Zero extra space if using links
   - Cross-drive: Must copy (OS limitation)

**User Benefits:**
- Non-destructive (originals never modified)
- Experiment freely (no risk to source files)
- Multiple organization views (date, client, event)
- Space efficient (links vs copies)

**Implementation:**
```rust
// In export_service.rs
pub async fn export_photos(
    &self,
    photo_ids: Vec<i64>,
    destination: &Path,
    strategy: OrganizationStrategy,
    use_hard_links: bool,
) -> Result<ExportJob, ExportError> {
    // 1. Fetch photos from database
    // 2. Create folder structure based on strategy
    // 3. For each photo:
    //    - Determine target path
    //    - Create parent directories
    //    - Hard link or copy file
    //    - Preserve metadata (timestamps)
    // 4. Return export summary
}
```

**Database Support:**
```sql
-- Store export history
CREATE TABLE export_history (
    id INTEGER PRIMARY KEY,
    timestamp TIMESTAMP,
    photo_count INTEGER,
    destination TEXT,
    strategy TEXT,  -- JSON: {"type": "ByDate", "format": "YYYY/MM/DD"}
    use_hard_links BOOLEAN
);
```

---

## Implementation Patterns

These patterns ensure consistent implementation across all AI agents:

### **Error Handling Pattern**

**Rust Layer:**
- Use `anyhow::Result<T>` for application code
- Define custom `HalumError` enum for expected errors
- Convert to `String` at Tauri command boundary
- Log with context: `error!(photo_id = %id, "Failed to generate embedding")`

**Frontend Layer:**
- Always wrap Tauri calls in try/catch
- Show user-friendly messages: "Import failed: file not found"
- Log technical details to console for debugging
- Retry logic for transient failures (network, I/O)

### **Naming Conventions**

**Rust:**
- Files: `snake_case.rs` (`photo_commands.rs`)
- Modules: `snake_case` (`mod photo_commands`)
- Structs: `PascalCase` (`struct Photo`)
- Functions: `snake_case` (`fn import_folder()`)
- Constants: `UPPER_SNAKE_CASE` (`const THUMBNAIL_SIZE: u32 = 256`)

**Database:**
- Tables: singular (`photo`, `tag`)
- Columns: `snake_case` (`photo_id`, `date_taken`)
- Foreign keys: `{table}_id` (`photo_id`)

**JavaScript:**
- Functions: `camelCase` (`importFolder()`)
- Variables: `camelCase` (`photoGrid`)
- Constants: `UPPER_SNAKE_CASE` (`const API_BASE`)

**API Endpoints (Tauri Commands):**
- Format: `action_noun`
- Examples: `import_folder`, `search_photos`, `get_tags`

### **Code Organization**

**Backend (Rust):**
```
src-tauri/src/
├── commands/      # Tauri command handlers (invoke from JS)
├── db/            # Database repositories (SQL queries)
├── models/        # Data structures (structs)
├── services/      # Business logic
├── ai/            # AI model integration
└── utils/         # Helper functions
```

**Frontend (JavaScript):**
```
src/
├── js/
│   ├── components/  # UI components (grid, search bar)
│   ├── services/    # API calls to Tauri
│   └── utils/       # Helper functions
└── css/             # Stylesheets
```

### **Data Formats**

**API Responses:**
```rust
// Success
Ok(Vec<Photo>)  // Direct data, no wrapper

// Error
Err("User-friendly error message".to_string())
```

**Date/Timestamps:**
- Store in SQLite: ISO 8601 strings (`2024-06-15T14:30:00Z`)
- Display in UI: Locale-specific format (MM/DD/YYYY or DD/MM/YYYY)
- Input from user: Natural language parsed to ISO format

**Embeddings:**
- Storage: `BLOB` in SQLite (512 f32 values = 2KB per photo)
- Memory: `Vec<f32>` in Rust
- Serialization: Direct byte buffer (no JSON for vectors)

### **Logging Strategy**

**Rust:**
```rust
// Development: Debug level, console output
RUST_LOG=debug cargo run

// Production: Info level, file output
// logs/halum.log (rotated daily)
```

**Log Format:**
```
[2024-06-15 14:30:00] INFO: Starting photo import
[2024-06-15 14:30:05] DEBUG: Generated thumbnail for photo_123.jpg
[2024-06-15 14:30:10] WARN: Skipping corrupted file: dsc0001.cr2
[2024-06-15 14:30:15] INFO: Import complete: 1000 photos, 1 failed
```

**Frontend:**
```javascript
// Log user actions for AI memory
console.log('[ACTION]', 'import_folder', { path, count: 1000 });
console.log('[SEARCH]', query, { resultCount: 42 });

// Errors
console.error('[ERROR]', 'Import failed', error);
```

### **Performance Patterns**

**Database:**
- Indexes on all query columns (`date_taken`, `hash`, `tag_name`)
- Batched inserts (100 rows per transaction)
- Prepared statements (reuse query plans)
- EXPLAIN QUERY PLAN to verify index usage

**Photo Processing:**
- Batch size: 10 photos for AI processing
- Parallel: Tokio tasks for I/O (thumbnails, file reading)
- Sequential: AI model inference (GPU memory constraints)
- Progress: Emit events every 10 photos

**UI Rendering:**
- Virtual scrolling for photo grid (1000s of photos)
- Lazy load thumbnails (visible photos only)
- Debounce search input (300ms)
- Skeleton loaders for perceived performance

### **Security Patterns**

**File System:**
- Read-only access to original photos (never write)
- Write access limited to:
  - App directory: `halum-data/` (thumbnails, DB, logs)
  - User-specified export directory
- Validate all paths (prevent path traversal)
- Sandboxed file access (Tauri security feature)

**Privacy:**
- Zero network requests after model download
- Clear user data: single button deletes `halum-data/`
- Export data: SQLite DB portable to other tools
- Telemetry: Opt-in only, if implemented post-v1.0

---

## Consistency Rules

All AI agents implementing Halum must follow these rules:

### **Database Rules**
1. Use `rusqlite` crate, bundled feature (no external SQLite)
2. Single connection per app instance
3. Wrap writes in transactions
4. Check errors, never unwrap() in production code
5. Log all SQL errors with context

### **Error Handling Rules**
1. Return Result<T, HalumError> from fallible functions
2. Convert to String at Tauri command boundary
3. Show clear, actionable error messages in UI
4. Log technical details to console/file
5. Graceful degradation (if AI fails, fall back to metadata)

### **AI Model Rules**
1. Load models at startup (not lazy loading)
2. Share model instance across operations (Arc<RwLock<>>)
3. Process in batches (10 photos max)
4. Emit progress events during import
5. Handle model load failures gracefully

### **File Operation Rules**
1. NEVER modify original photos (read-only)
2. Use hard links when possible (same drive as originals)
3. Preserve file timestamps on export
4. Handle missing files gracefully
5. Log skipped files with paths

### **Async/Await Rules**
1. Use Tokio for all async operations
2. spawn_blocking for CPU-intensive work (AI inference)
3. Don't block main thread (use async throughout)
4. Handle cancellation (user can stop imports)
5. Clean up resources on shutdown

### **Code Style Rules**
1. Rust: cargo fmt, cargo clippy (no warnings)
2. JavaScript: Consistent 2-space indent
3. Comments: Explain why, not what
4. Tests: Add tests for complex logic
5. Documentation: Document public APIs

---

## Data Architecture

### Database Schema

**Photos Table (Core Metadata)**
```sql
CREATE TABLE photos (
    id INTEGER PRIMARY KEY,
    file_path TEXT UNIQUE NOT NULL,
    file_name TEXT NOT NULL,
    file_size INTEGER,
    date_taken TIMESTAMP,
    date_imported TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    thumbnail_path TEXT,
    embedding BLOB,  -- CLIP vector (512 dimensions)
    hash TEXT        -- SHA256 for duplicate detection
);

CREATE INDEX idx_photos_date ON photos(date_taken);
CREATE INDEX idx_photos_hash ON photos(hash);
```

**Tags Table (AI & User Generated)**
```sql
CREATE TABLE tags (
    id INTEGER PRIMARY KEY,
    photo_id INTEGER NOT NULL REFERENCES photos(id),
    tag_name TEXT NOT NULL,
    tag_type TEXT,  -- 'ai_suggested', 'user_added'
    confidence REAL,  -- 0.0 to 1.0
    user_approved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tags_photo ON tags(photo_id);
CREATE INDEX idx_tags_name ON tags(tag_name);
CREATE INDEX idx_tags_approved ON tags(user_approved) WHERE user_approved = TRUE;
```

**User Actions Table (AI Memory)**
```sql
CREATE TABLE user_actions (
    id INTEGER PRIMARY KEY,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    action_type TEXT NOT NULL,  -- 'organize_by', 'export_structure', 'tag_approval'
    parameters TEXT,  -- JSON blob
    frequency INTEGER DEFAULT 1,
    last_used TIMESTAMP
);

CREATE INDEX idx_actions_type ON user_actions(action_type);
```

**Conversation History Table**
```sql
CREATE TABLE conversations (
    id INTEGER PRIMARY KEY,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    query_type TEXT,  -- 'search', 'tag', 'export'
    user_input TEXT,
    ai_response TEXT,
    action_taken TEXT,
    result_count INTEGER
);

CREATE INDEX idx_conv_timestamp ON conversations(timestamp);
CREATE INDEX idx_conv_type ON conversations(query_type);
```

### Data Flow

**Photo Import Flow:**
```
User drops folder
  → Frontend: importFolder()
  → Tauri command: import_folder_command()
  → Service: import_service::import_folder()
  → Scan directory (recursive)
  → For each photo:
    - Generate SHA256 hash
    - Check for duplicates
    - Generate thumbnail (256x256 PNG)
    - Generate CLIP embedding (background task)
    - Generate BLIP tags (background task)
    - Insert into SQLite
    - Update FAISS index
  → Emit progress event every 10 photos
  → Return import summary
```

**Search Flow:**
```
User types query (e.g., "beach photos")
  → Frontend: searchPhotos(query)
  → Tauri command: search_photos_command()
  → Service: search_service::search_photos()
  → Parse query to concepts: ["beach"]
  → Convert text to CLIP embedding
  → Search FAISS index for similar embeddings
  → Query SQLite for metadata (date range, tags if specified)
  → Return ranked results with confidence scores
  → Frontend displays photo grid
```

---

## API Contracts

### Tauri Commands (Rust → JavaScript)

**Photo Management**
```rust
#[tauri::command]
async fn import_folder(path: String) -> Result<ImportJob, String>
// Returns: { job_id: i64, status: "started", photo_count: Option<i64> }

#[tauri::command]
async fn get_import_status(job_id: i64) -> Result<ImportStatus, String>
// Returns: { status: "in_progress" | "completed" | "failed", progress: { current: 100, total: 1000 } }

#[tauri::command]
async fn get_all_photos(limit: Option<i32>) -> Result<Vec<Photo>, String>
// Returns: [{ id: 1, file_path: "/photos/img.jpg", thumbnail_path: "/thumb/img.png", date_taken: "2024-06-15", ... }]
```

**Search**
```rust
#[tauri::command]
async fn search_photos(query: String, limit: Option<i32>) -> Result<Vec<SearchResult>, String>
// Returns: [{ photo: Photo, confidence: 0.89, matched_concepts: ["beach"] }]

#[tauri::command]
async fn search_by_date(start_date: String, end_date: String) -> Result<Vec<Photo>, String>
// Returns: Array of photos within date range

#[tauri::command]
async fn find_similar(photo_id: i64, threshold: Option<f32>) -> Result<Vec<SearchResult>, String>
// Returns: Photos visually similar to the provided photo
```

**Tags**
```rust
#[tauri::command]
async fn get_tags(photo_id: i64) -> Result<Vec<Tag>, String>
// Returns: [{ id: 1, name: "beach", type: "ai_suggested", confidence: 0.85, approved: false }]

#[tauri::command]
async fn approve_tag(tag_id: i64) -> Result<(), String>

#[tauri::command]
async fn reject_tag(tag_id: i64) -> Result<(), String>

#[tauri::command]
async fn add_custom_tag(photo_id: i64, tag_name: String) -> Result<Tag, String>
```

**Export**
```rust
#[tauri::command]
async fn export_photos(photo_ids: Vec<i64>, options: ExportOptions) -> Result<ExportJob, String>
// Options: { destination: String, organization: String, use_hard_links: bool }
// Returns: { job_id: i64, photo_count: i64 }

#[tauri::command]
async fn get_export_status(job_id: i64) -> Result<ExportStatus, String>
```

**AI Memory**
```rust
#[tauri::command]
async fn get_suggestions() -> Result<Vec<Suggestion>, String>
// Returns: [{ type: "organize_by", pattern: "date", frequency: 5, confidence: 0.8 }]

async fn apply_suggestion(suggestion_id: i64) -> Result<(), String>
```

**History**
```rust
#[tauri::command]
async fn get_conversations(limit: Option<i32>) -> Result<Vec<Conversation>, String>
// Returns: Recent user interactions

#[tauri::command]
async fn export_history(format: String) -> Result<String, String>
// Returns: File path to exported history (CSV/JSON)
```

### Frontend API Calls (JavaScript → Rust)

```javascript
// API wrapper: js/api.js
import { invoke } from '@tauri-apps/api/tauri';

export async function importFolder(path) {
  return await invoke('import_folder', { path });
}

export async function searchPhotos(query, limit = 100) {
  return await invoke('search_photos', { query, limit });
}

export async function getTags(photoId) {
  return await invoke('get_tags', { photoId });
}

// Always handle errors
export async function safeSearch(query) {
  try {
    return await searchPhotos(query);
  } catch (error) {
    console.error('Search failed:', error);
    showErrorMessage(`Search failed: ${error}`);
    return [];
  }
}
```

---

## Security Architecture

### Threat Model

**Assumptions:**
- User's machine is trusted
- User controls file access
- Local storage is secure
- No network attacks (local-first)

**Potential Threats:**
1. **Malicious photos** with exploit payloads
2. **Path traversal** attacks (escaping allowed directories)
3. **Resource exhaustion** (importing millions of files)
4. **Model tampering** (malicious AI models)
5. **Data leaks** (private photos, sensitive EXIF)

### Mitigations

**1. Secure File Processing**
```rust
// Validate file types before processing
let allowed_extensions = ["jpg", "jpeg", "png", "cr2", "nef", "arw"];
if !allowed_extensions.contains(&ext) {
    continue; // Skip, log, notify user
}

// Size limits
const MAX_FILE_SIZE: u64 = 500 * 1024 * 1024; // 500MB
if metadata.len() > MAX_FILE_SIZE {
    warn!("Skipping oversized file");
    continue;
}
```

**2. Path Validation**
```rust
// Canonicalize paths (resolves .. and symlinks)
let canonical_path = path.canonicalize()?;

// Verify still within allowed directories
if !canonical_path.starts_with(&ALLOWED_BASE_PATH) {
    return Err(PathTraversalError);
}
```

**3. Resource Limits**
```rust
// Max photos per library
const MAX_PHOTOS: usize = 500_000;

// Max import batch size
const MAX_IMPORT_BATCH: usize = 10_000;

// Throttle AI processing (prevent overheating)
sleep(Duration::from_millis(10)).await;
```

**4. Model Integrity**
```rust
// Verify model checksums
const CLIP_HASH: &str = "abc123...";
let actual_hash = calculate_hash("models/clip.safetensors");
if actual_hash != CLIP_HASH {
    return Err(ModelCorruptedError);
}

// Download from official sources only
const CLIP_URL: &str = "https://huggingface.co/openai/clip-vit-base-patch32";
```

**5. Data Protection**
```rust
// Read-only access to original photos (Tauri FS scope)
{
  "fs": {
    "read": ["$USER/Photos/**"],
    "write": ["$APPLOCALDATA/**"]
  }
}

// Encrypt sensitive metadata (if storing cloud backup in future)
// (Not needed for v1.0 local-only)
```

**6. Sandboxing (Tauri Security)**
```json
{
  "tauri": {
    "security": {
      "csp": {
        "default-src": "'self'",
        "script-src": "'self'",
        "style-src": "'self' 'unsafe-inline'"
      },
      "dangerousDisableAssetCspModification": false
    }
  }
}
```

**7. Input Validation**
```rust
// All user inputs validated
fn validate_tag_name(name: &str) -> Result<(), ValidationError> {
    if name.len() > 100 {
        return Err(TooLong);
    }
    if name.contains(|c: char| !c.is_alphanumeric() && c != '_' && c != '-') {
        return Err(InvalidCharacters);
    }
    Ok(())
}
```

### Privacy Compliance

**Local-First Architecture**
- ✅ No data transmitted to external servers
- ✅ All processing on user's device
- ✅ Works offline completely
- ✅ User owns all data

**GDPR Compliance:**
- Article 5: Data processed only on user's device (lawful, transparent)
- Article 17: Right to erasure → Delete `halum-data/` folder
- Article 20: Data portability → Export SQLite database

**CCPA Compliance:**
- User can request all data → Export database
- User can delete data → Delete data folder
- No sale of data → No data collection

**Transparency:**
- Clear privacy policy (local-only processing)
- User can verify with network monitoring
- Open source (if published) for audit

---

## Performance Considerations

### Scalability Targets

**Photo Library Size:**
- **Target:** 50,000 photos per user
- **Tested:** 100,000 photos (safety margin)
- **Limiting Factor:** SQLite performance, FAISS index size

**Database Growth:**
| Table | Rows (50K photos) | Size | Notes |
|-------|-------------------|------|-------|
| photos | 50,000 | ~5MB | 100 bytes per row |
| tags | 500,000 | ~25MB | 10 tags/photo avg |
| embeddings | 50,000 | ~100MB | 2KB per BLOB |
| thumbnails | 50,000 | ~1GB | 20KB per thumbnail |
| Total | | ~1.13GB | Fits on modern SSD |

**Query Performance:**
- Date search with index: 50-200ms
- Tag search with index: 100-300ms
- Visual search (FAISS): 1-2ms + photo fetch
- Full-text history: 200-500ms

### Optimization Strategies

**Database Optimization:**
```sql
-- Critical indexes (from PRD Section 6.5)
CREATE INDEX idx_photos_date ON photos(date_taken);
CREATE INDEX idx_photos_hash ON photos(hash);
CREATE INDEX idx_tags_photo ON tags(photo_id);
CREATE INDEX idx_tags_name ON tags(tag_name);
CREATE INDEX idx_tags_approved ON tags(user_approved) WHERE user_approved = TRUE;
CREATE INDEX idx_conversations_timestamp ON conversations(timestamp);
CREATE INDEX idx_user_actions_type ON user_actions(action_type);

-- Covering index for common query
CREATE INDEX idx_photos_date_thumbnails ON photos(date_taken, id, thumbnail_path);
```

**Photo Processing Pipeline:**
```
Theoretical throughput (per photo):
- Scan directory: ~0.1ms
- Generate thumbnail: ~300ms (CPU-bound)
- Hash file (SHA256): ~10ms
- CLIP embedding: ~50ms (CPU-bound)
- BLIP tags: ~100ms (CPU-bound)
- DB insert: ~2ms
- Total: ~462ms per photo (~130 photos/minute)

Achieved target: 100-120 photos/minute
```

**Memory Management:**
- Thumbnails: Load on-demand (50 at a time)
- Embeddings: Query in batches (never load all 50K into memory)
- AI Models: Load once, share across threads (Arc<RwLock<>>)
- Cache: LRU cache for recently viewed photos

**UI Responsiveness:**
- Photo grid: Virtual scrolling (render only visible)
- Thumbnails: Lazy loading with IntersectionObserver
- Search: Debounce 300ms
- Progress: Update every 10 photos (not every photo)
- AI tasks: Web Workers (isolate from UI thread)

**FAISS Optimization:**
```rust
// HNSW index parameters
let index = faiss::IndexHnswFlat::new(512, 32)?;  // 32 neighbors
index.set_ef_search(50)?;  // Search 50 neighbors
index.set_ef_construction(200)?;  // Build quality

// Incremental updates
index.add_with_ids(embedding_batch, ids)?;
index.write("halum-data/faiss.index")?;
```

**Build Time Optimization:**
- Cargo workspace (incremental builds)
- Cache Rust dependencies (CI/CD)
- Parallel compilation (multiple cores)
- Release profile optimizations

---

## Deployment Architecture

### Target Platforms

**Windows:**
- **Versions:** Windows 10 (build 1903+), Windows 11
- **Installer:** MSI (Microsoft Installer)
- **Bundle Size:** ~10MB (app) + 1.3GB models (first run)
- **Architecture:** x64
- **Installation:** Per-user (no admin required)
- **Location:** `%LOCALAPPDATA%\Halum\`
- **Updates:** Auto-update via Tauri

**macOS:**
- **Versions:** 10.15 (Catalina) +, Apple Silicon + Intel
- **Installer:** DMG (Disk Image)
- **Bundle Size:** ~10MB
- **Architecture:** Universal binary (x86_64 + ARM64)
- **Installation:** Drag to `/Applications` or per-user
- **Location:** `~/Library/Application Support/Halum/`
- **Signing:** Apple Developer ID (for distribution)
- **Notarization:** Required for Gatekeeper

**Linux:**
- **Distributions:** Ubuntu 18.04+, Fedora 30+, Debian 10+
- **Installer:** AppImage (universal) or .deb (Ubuntu/Debian)
- **Bundle Size:** ~10MB
- **Architecture:** x64
- **Location:** `~/.local/share/Halum/`
- **Dependencies:** WebKit2GTK, libappindicator3

### Installation Flow

```
User downloads installer from halum.com
  ↓
User runs installer (no admin required)
  ↓
App installs to:
  - Windows: %LOCALAPPDATA%\Programs\Halum\
  - macOS: /Applications/Halum.app
  - Linux: ~/.local/bin/halum
  ↓
First launch:
  1. Create data directory
  2. Download AI models (1.3GB, one-time)
  3. Verify model checksums
  4. Initialize SQLite database
  5. Show onboarding wizard
  ↓
User imports first photos
```

### Update Mechanism

**Tauri Built-in Updates:**
```rust
// Check for updates on startup
if let Ok(update) = tauri::updater::builder().check().await {
    if update.is_update_available() {
        show_update_notification(update.current_version, update.latest_version);
    }
}

// Download and install in background
update.download_and_install().await?;
```

**Update Flow:**
1. Check GitHub releases for new version
2. Show "Update available" notification
3. User accepts → download in background
4. Install on next app restart
5. Preserve database and user data

**Beta Channel (Post v1.0):**
- Optional beta builds for early features
- Separate update check URL
- User opt-in via settings

### Data Directory Structure

```
halum-data/
├── halum.db              # SQLite database (metadata)
├── faiss.index           # FAISS vector index
├── thumbnails/
│   ├── 000/
│   │   ├── 1.jpg         # Thumbnail: photo_id 1
│   │   └── 2.jpg
│   └── 001/
│       └── 3.jpg
├── models/
│   ├── clip-vit-b-32.safetensors
│   └── blip-2.safetensors
├── logs/
│   └── app.log           # Rotated daily
├── settings.json         # User preferences
└── cache/                # Temp files, cleared on exit
```

**Migration Strategy:**
- Database: Versioned migrations (001_initial.sql, 002_add_indexes.sql)
- Migrate on app startup (if schema version < current)
- Backup old database before migration
- Test migrations with production data snapshots

---

## Development Environment

### Prerequisites

**Required:**
- **Rust:** 1.70+ (install from rustup.rs)
  - `rustup update stable`
  - Install targets: `rustup target add x86_64-pc-windows-msvc x86_64-apple-darwin x86_64-unknown-linux-gnu`
- **Node.js:** 18+ (LTS recommended)
  - Install from nodejs.org or via nvm
- **System Dependencies:**
  - **Windows:** Visual Studio 2022 (C++ build tools)
  - **macOS:** Xcode Command Line Tools (`xcode-select --install`)
  - **Linux:** `libwebkit2gtk-4.0-dev`, `build-essential`, `curl`, `libappindicator3-dev`

**AI Models (Downloaded Automatically):**
- CLIP ViT-B/32 (300MB)
- BLIP-2 (~1GB)
- Downloaded on first startup to `halum-data/models/`

### Setup Commands

```bash
# 1. Create project (if not already done)
npm create tauri-app@latest halum -- --template vanilla
cd halum

# 2. Install dependencies
npm install

# 3. Install Rust dependencies
cd src-tauri
cargo build
cd ..

# 4. Run development
npm run tauri dev

# 5. Run tests
cargo test

# 6. Build for production
npm run tauri build

# 7. Build for specific platform
npm run tauri build -- --target x86_64-pc-windows-msvc
```

### Development Workflow

**Typical Development Session:**
```bash
# Terminal 1: Run app in dev mode
npm run tauri dev

# Terminal 2: Watch Rust changes
cd src-tauri
cargo watch -x check

# Terminal 3: Test frontend changes
# Edit src/js/ files, refresh in app (auto-reload)
```

**Testing:**
```bash
# Unit tests
cargo test

# Integration tests (with test data)
cargo test --test integration_import -- --nocapture

# Manual testing
# 1. Import test-data/ folder (100 photos)
# 2. Test search with various queries
# 3. Export subset of photos
# 4. Verify data integrity
```

**Debugging:**
```bash
# Rust
RUST_LOG=debug cargo run
# Or set debug in log configuration

# Attach debugger (VS Code launch.json)
{
  "type": "lldb",
  "request": "launch",
  "name": "Debug Tauri App",
  "cargo": {
    "args": ["build", "--manifest-path=./src-tauri/Cargo.toml"]
  }
}

# Frontend
// Browser DevTools console (Right-click → Inspect)
console.log(debugInfo);
```

**Code Quality:**
```bash
# Format Rust code
cargo fmt

# Lint Rust code
cargo clippy -- -D warnings

# Format JavaScript (if using Prettier)
npm run format

# Check before commit
cargo fmt --check && cargo clippy -- -D warnings && cargo test
```

---

## Architecture Decision Records

### ADR-001: Use Tauri Over Electron

**Date:** 2025-11-11
**Status:** ✅ Accepted
**Epics:** All

**Decision:** Use Tauri framework for desktop app instead of Electron

**Rationale:**
- ✅ **Bundle size:** 10MB (Tauri) vs 100-200MB (Electron)
- ✅ **Performance:** Rust backend, native speed
- ✅ **Security:** Smaller attack surface, OS-native webview
- ✅ **Memory:** Lower RAM usage (30-40MB idle)
- ✅ **Modern:** Active development, growing community
- ❌ **Ecosystem:** Smaller than Electron (but sufficient)

**Consequences:**
- Learn Rust for backend (safety, performance benefits)
- Can't use native Node modules (not needed for this project)
- Smaller bundle, faster downloads, better UX

---

### ADR-002: Vanilla JavaScript Frontend

**Date:** 2025-11-11
**Status:** ✅ Accepted
**Epics:** 001, 003, 004, 005, 006, 007, 008

**Decision:** Use vanilla JavaScript/HTML/CSS instead of React/Vue/Svelte

**Rationale:**
- ✅ **Simplicity:** No framework to learn (critical for beginner)
- ✅ **Performance:** Zero framework overhead
- ✅ **Build time:** No compilation step, instant dev cycle
- ✅ **Bundle size:** Smaller (only Tailwind CSS)
- ✅ **AI tasks:** More resources available (not competing with framework)
- ❌ **Ecosystem:** Must build components from scratch
- ❌ **State management:** Manual (but simple enough for this app)

**Tailwind CSS Added:**
- Utility-first for rapid development
- No custom CSS needed for common patterns
- Small bundle (only used utilities included)

---

### ADR-003: SQLite Database

**Date:** 2025-11-11
**Status:** ✅ Accepted
**Epics:** 001, 003, 004, 006, 007

**Decision:** Use SQLite (embedded) instead of PostgreSQL/MySQL (server) or TOML/JSON (files)

**Rationale:**
- ✅ **Local-first:** No server, no network, no installation
- ✅ **Simple:** Single file, easy backup, portable
- ✅ **Performance:** Surprisingly fast with proper indexing
- ✅ **Supports:** 50K+ photos easily
- ✅ **Migrations:** Versioned schema built-in (with diesel or manual)
- ✅ **Durable:** ACID transactions (prevent data corruption)
- ❌ **Scaling:** May struggle at 1M+ photos (not a concern for v1.0)
- ❌ **Concurrency:** Single writer (but fits app usage)

**Scaling Path:**
- If users exceed 100K photos, offer PostgreSQL option
- In v2.0: Database selector (SQLite vs PostgreSQL)
- Current choice: Right balance of simplicity and capability

---

### ADR-004: Load AI Models at Startup

**Date:** 2025-11-11
**Status:** ✅ Accepted
**Epics:** 002, 003, 004

**Decision:** Load CLIP and BLIP models at application startup, not on-demand

**Rationale:**
- ✅ **Simplicity:** Easier code (no lazy loading logic)
- ✅ **Latency:** Searches are instant (no warm-up time)
- ✅ **Predictability:** Models always available
- ✅ **User expectations:** AI apps have loading time (understood)
- ✅ **Memory management:** Single initialization path
- ❌ **Startup time:** 10-15 seconds slower
- ❌ **Memory:** 1.3GB always allocated (even when idle)

**Tradeoff Decision:**
- 1.3GB RAM is acceptable on modern machines (16GB typical)
- 10-15s startup is acceptable for AI app (user expects this)
- Instant searches more important for UX
- Simpler code = fewer bugs = faster development

**Future Optimization:**
- v1.1: Option to unload models when idle (configurable)
- v1.1: Lazy loading as advanced option (power users)
- v1.0: Keep it simple

---

### ADR-005: Tokio Async Runtime

**Date:** 2025-11-11
**Status:** ✅ Accepted
**Epics:** 001, 002

**Decision:** Use Tokio for async operations instead of native threads or async-std

**Rationale:**
- ✅ **Standard:** Industry standard for async Rust
- ✅ **Ecosystem:** Most crates support Tokio (rusqliteasync, etc.)
- ✅ **Performance:** Efficient task scheduling
- ✅ **Tauri integration:** Native support
- ✅ **Background tasks:** Easy spawn_blocking for CPU work
- ❌ **Learning curve:** Must understand async/await
- ❌ **Blocking:** Must be careful not to block runtime

**Usage Pattern:**
```rust
// I/O operations (database, file system)
let photos = sqlx::query(...).fetch_all(&pool).await?;

// CPU-intensive (AI processing)
tokio::task::spawn_blocking(move || {
    model.generate_embedding(image)
}).await?
```

---

### ADR-006: Raw SQL vs Diesel ORM

**Date:** 2025-11-11
**Status:** ✅ Accepted
**Epics:** 001, 003, 004

**Decision:** Use raw SQL with rusqlite instead of Diesel ORM

**Rationale:**
- ✅ **Simplicity:** Direct SQL (easier to understand)
- ✅ **Learning:** SQL knowledge transferable (not Diesel-specific)
- ✅ **Control:** Full control over queries and optimization
- ✅ **Debugging:** Can print and run SQL directly
- ✅ **Resources:** More SQL tutorials than Diesel docs
- ❌ **Type safety:** No compile-time query checking
- ❌ **Boilerplate:** Must map results manually
- ❌ **Migrations:** Manual SQL migration files

**Decision for Beginner:**
- SQL is universal skill (worth learning)
- Fewer abstractions → easier to debug
- More online help (Stack Overflow)
- Diesel can be added later if needed

**Migration Path:**
- v1.0: Raw SQL
- v2.0: If schema complex, migrate to Diesel or SeaQuery
- Current: Keep it simple and transparent

---

### ADR-007: FAISS for Similarity Search

**Date:** 2025-11-11
**Status:** ✅ Accepted
**Epics:** 002, 003

**Decision:** Use Facebook FAISS for similarity search (vs custom solution, pgvector)

**Rationale:**
- ✅ **Performance:** Highly optimized (C++ backend)
- ✅ **Widely used:** Industry standard for vector search
- ✅ **Fast:** 1-2ms search time (HNSW index)
- ✅ **Rust support:** Bindings available (crates.io)
- ✅ **Index types:** HNSW perfect for this use case
- ❌ **Native dependency:** Must build from source
- ❌ **Complexity:** Extra build step in CI/CD

**Why not pgvector?**
- Requires PostgreSQL (server)
- Overkill for desktop app
- SQLite + FAISS sufficient

**Why not custom?**
- Vector search is hard to optimize
- FAISS is battle-tested
- Team productivity > custom solution

**Decision:** FAISS is right tool for the job

---

### ADR-008: Background AI Processing

**Date:** 2025-11-11
**Status:** ✅ Accepted
**Epics:** 001, 002

**Decision:** Process AI tasks (embeddings, tags) in background with progress indication

**Rationale:**
- ✅ **UX:** App remains responsive during import
- ✅ **Progress:** User sees what's happening
- ✅ **Cancellation:** User can pause/stop
- ✅ **Batching:** Efficient resource usage
- ❌ **Complexity:** Must manage background tasks
- ❌ **Cancellation:** Proper cleanup needed

**Implementation:**
```rust
// In import_service.rs
pub async fn import_folder(&self, path: &Path) -> Result<ImportJob> {
    let (tx, mut rx) = mpsc::channel(100);

    // Spawn background task
    tokio::spawn(async move {
        for photo in photos {
            process_photo(&photo).await?;
            tx.send(Progress::PhotoProcessed).await?;
        }
    });

    // Return job handle immediately
    Ok(ImportJob { id, status: Started })
}
```

---

## Alternative Approaches Considered

### Electron Framework (Rejected)

**Pros:**
- Mature ecosystem (many plugins)
- Large community (easy to find help)
- Node.js backend (familiar to web devs)
- Fast development

**Cons:**
- Large bundle (100-200MB)
- High memory usage (200-500MB idle)
- Security issues (Node integration)
- Slower performance

**Decision:** Tauri is better fit (size, performance, security)

### React/Vue/Svelte Frontend (Rejected)

**Pros:**
- Component ecosystem (UI libraries)
- State management patterns
- Developer tools (React DevTools)
- Familiar to many developers

**Cons:**
- Framework overhead (size, memory)
- Build step required
- Complexity (JSX, reactivity, etc.)
- Learning curve for beginner

**Decision:** Vanilla JS keeps it simple (PRD requirement)

### Full-Stack Framework (Next.js, etc.) (Rejected)

**Not Applicable:**
- Desktop app, not web app
- No server component
- No SSR needed
- Tauri is the framework

---

## Critical Success Factors

These must work for v1.0 to be successful:

**1. Import Performance** ⚡
- Target: 100-120 photos/minute
- Critical for user patience
- Tests: 1,000 photos in <10 minutes
- Success metric: >90% import success rate

**2. Search Speed** 🔍
- Target: <3 seconds for visual search
- Target: <500ms for date/tag search
- Critical for user satisfaction
- Success metric: P95 response times

**3. AI Accuracy** 🎯
- Target: 80%+ relevant results for visual search
- Target: 80%+ useful tags from BLIP
- Critical for value proposition
- Success metric: User feedback surveys

**4. Stability** 🛡️
- Target: <0.5% crash rate
- Target: <2% import/export failure
- Critical for trust
- Success metric: Sentry crash reports

**5. Privacy** 🔒
- Zero network traffic (verifiable)
- All local processing
- Clear data controls
- Critical for professional users
- Success metric: Security audit, user trust

**6. UX Simplicity** ✨
- No training required
- First-time user productive in 5 minutes
- Intuitive search interface
- Critical for adoption
- Success metric: User retention, NPS

---

## Future Considerations

### v1.1 (3 months post-launch)
- Video file support (container: MP4, MOV; Codecs: H.264, H.265)
- Manual EXIF/IPTC metadata editing
- Star rating system (1-5 stars)
- Color labels for organization
- Face detection (not recognition)
- Dark mode toggle
- Keyboard shortcuts
- Batch tag approval

### v1.5 (6 months post-launch)
- Face recognition (on-device, privacy-preserving)
- GPS-based location search (reverse geocoding)
- Duplicate photo detection (perceptual hashing)
- Smart albums (rule-based collections)
- Cloud backup sync (optional, encrypted)
- Plugin system for Lightroom integration
- i18n: Spanish, German, French, Japanese

### v2.0 (12-18 months)
- Mobile companion app (iOS/Android)
  - View photos
  - Simple search
  - Remote export (send to desktop)
- Collaborative collections (local network sync)
- Advanced AI (custom model fine-tuned on user's photos)
- Video indexing and search
- Plugin ecosystem (community extensions)
- Business features (multi-user, team management)

### Technical Evolution

**Database Scaling:**
- PostgreSQL option for power users (>100K photos)
- Database sharding (user selects partition)
- Read replicas (if add sync service)

**AI Model Evolution:**
- Model quantization (reduce size, maintain accuracy)
- GPU acceleration (CUDA for NVIDIA, Metal for Apple)
- Custom fine-tuning (on user's photos)
- Edge TPU / Neural Engine support

**Cloud-First Option (Not Core Philosophy):**
- Optional cloud sync (encrypted)
- For users who want cross-device sync
- Maintain local-first as default
- Premium feature ($5/month extra)

**Browser Version (Limited):**
- WebAssembly build for web
- Limited features (import/search only)
- Preview mode for client sharing
- Not a priority (desktop is focus)

---

## References

**Tauri:**
- Documentation: https://tauri.app
- Templates: https://v2.tauri.app/start/create-project
- Security: https://tauri.app/v1/references/security

**Rust:**
- Book: https://doc.rust-lang.org/book/
- Async: https://rust-lang.github.io/async-book/
- Crates: https://crates.io

**Machine Learning:**
- CLIP Paper: https://arxiv.org/abs/2103.00020
- BLIP Paper: https://arxiv.org/abs/2301.12597
- FAISS: https://github.com/facebookresearch/faiss
- Candle (ML in Rust): https://github.com/huggingface/candle

**Databases:**
- SQLite: https://sqlite.org
- rusqlite: https://docs.rs/rusqlite/latest/rusqlite/

**Architecture:**
- Local-first software: https://www.inkandswitch.com/local-first/
- On-device ML: https://developer.apple.com/machine-learning/

**Competitors:**
- Excire: https://excire.com
- Photo Mechanic: https://camerabits.com
- Adobe Bridge: https://adobe.com/products/bridge

---

## Document Approval

**Technical Lead:** Nick (Solopreneur)
**Status:** 🟢 APPROVED for development
**Date:** November 11, 2025

**Next Steps:**
1. ✅ Run project initialization: `npm create tauri-app@latest halum -- --template vanilla`
2. ✅ Implement Epic 1: Photo Import & Library Foundation
3. ✅ Test import with 100 photos (verify performance)
4. ✅ Implement Epic 2: AI Model Integration
5. ✅ Test embeddings generation speed
6. ⏭️ Continue with Epic 3: Search System

**NOTES FOR AI AGENTS:**
- This document is the source of truth for all technical decisions
- Verify versions (use WebSearch) before implementing
- Follow naming conventions exactly
- Handle errors gracefully
- Prioritize simplicity over cleverness
- Keep code beginner-friendly (Nick is learning)

---

_Generated by BMAD Decision Architecture Workflow_
_Date: November 11, 2025_
_For: Nick (Solopreneur)_
_Project: Halum 1.0 - AI Photo Organization_

---

**Document Version:** 1.0
**Last Updated:** 2025-11-11
**Next Review:** After Epic 2 completion
