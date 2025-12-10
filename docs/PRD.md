# Product Requirements Document (PRD)
## Halum 1.0 - AI-Powered Photo Organization for Professional Photographers

**Document Version:** 1.0
**Date:** November 10, 2025
**Author:** Nick (Solopreneur Founder)
**Project Level:** 3 (Complex Product, Greenfield Development)
**Project Type:** Desktop Software Application
**Domain:** Photography Technology - Professional Workflow Tools

---

## Document Status

**Current Phase:** ✅ Requirements Documented
**Next Phase:** Epic & Story Breakdown
**Approval Status:** Ready for Development Kickoff

---

## 1. Vision & Strategy

### 1.1 Product Vision

**Halum 1.0** is an AI-powered, local-first desktop application that revolutionizes photo organization for professional photographers by enabling natural language search, automatic tagging, and intelligent retrieval—all while maintaining complete data privacy and user control.

**In One Sentence:**
Halum helps professional photographers find any photo in their collection instantly using AI, saving 15-20 hours per week on manual organization.

**The Magic Moment:**
A wedding photographer imports 2,000 photos, types "find me all the ceremony photos with the bride's veil", and Halum returns perfectly matched results in 3 seconds—turning a 3-hour manual search into an instantaneous, magical experience.

### 1.2 Strategic Goals

**Primary Goals (Critical Success Factors):**
1. ✅ Save professional photographers 15-20 hours per week on organization
2. ✅ Enable natural language photo search using AI (CLIP/BLIP)
3. ✅ Maintain complete data privacy (local processing only)
4. ✅ Create virtual organization without modifying original files
5. ✅ Build sustainable solopreneur business ($2,000-5,000 MRR by month 6)

**Secondary Goals (Growth Enablers):**
1. Build AI memory that learns user organization patterns
2. Create conversational history log for repeatability
3. Achieve 40% free trial to paid conversion rate
4. Maintain 85% monthly user retention
5. Build community of 100+ power users by month 6

**Long-term Vision (12-18 months):**
1. Become the go-to organization tool for 1,000+ professional photographers
2. Expand to adjacent markets (stock photography, real estate, e-commerce)
3. Build plugin ecosystem for integration with editing tools
4. Achieve $10K+ MRR with sustainable growth

### 1.3 Success Metrics

**User Success Metrics (What Matters to Photographers):**

| Metric | Target | Measurement | Why It Matters |
|--------|--------|-------------|----------------|
| Time saved per week | 15-20 hours | User surveys, app analytics | Direct ROI for users |
| Photo retrieval speed | <3 seconds | App performance logs | Core value proposition |
| Search success rate | >90% | User action tracking | Product effectiveness |
| User satisfaction (NPS) | >50 | Quarterly surveys | Product quality |
| Import success rate | >98% | Error logging | Reliability |

**Business Success Metrics (What Matters to Halum):**

| Metric | Month 3 | Month 6 | Month 12 | Measurement |
|--------|---------|---------|----------|-------------|
| Paying customers | 100 | 300 | 500 | Stripe analytics |
| Monthly Recurring Revenue | $1,800 | $5,400 | $9,000 | Revenue tracking |
| Monthly retention | 85% | 85% | 85% | User analytics |
| Churn rate | <5% | <5% | <5% | Cancellation tracking |
| Trial-to-paid conversion | 35% | 40% | 45% | Funnel analysis |

**Technical Success Metrics (What Matters for Quality):**

| Metric | Target | Why It Matters |
|--------|--------|----------------|
| App startup time | <5 seconds cold, <2 warm | User experience |
| Search response (P95) | <3 seconds | Core feature speed |
| Import speed (1,000 photos) | 8-10 minutes total | User patience |
| App crash rate | <0.5% | Reliability |
| Memory usage (idle) | 30-40MB | Resource efficiency |

### 1.4 Competitive Landscape

**Direct Competitors:**

1. **Excire Foto 2025**
   - Price: €79-149 one-time
   - Strengths: Advanced AI, local processing
   - Weaknesses: Complex UI, expensive, weak US marketing
   - Gap: Modern UX, simpler workflow

2. **Adobe Bridge**
   - Price: FREE
   - Strengths: Adobe ecosystem, familiar interface
   - Weaknesses: Basic AI, requires Creative Cloud
   - Gap: Premium AI capabilities

3. **Photo Mechanic Plus**
   - Price: $24.99/month
   - Strengths: Industry standard, extremely fast
   - Weaknesses: Limited AI, traditional workflow
   - Gap: AI-powered intelligence

**Our Competitive Advantages:**

| Advantage | Halum 1.0 | Competitors | Impact |
|-----------|-----------|-------------|--------|
| AI Capabilities | CLIP + BLIP local deployment | Basic metadata search | High differentiation |
| Architecture | Tauri + Rust (modern) | Legacy codebases | Performance & maintenance |
| Virtual Environment | Non-destructive organization | In-place changes | User confidence |
| AI Memory | Pattern recognition | None | Personalization |
| Local-First | Privacy by design | Cloud-dependent | Compliance edge |
| Bundle Size | <10MB | 100MB+ | Faster downloads/updates |

---

## 2. Scope Definition

### 2.1 MVP Scope (v1.0 Launch)

**Core Functionality (Must-Have for Launch):**

**1. Photo Import & Virtual Environment**
- ✅ Drag and drop folder import into virtual environment
- ✅ Recursive scanning of subdirectories
- ✅ Thumbnail generation for preview grid
- ✅ Original files remain untouched until export
- ✅ Import progress tracking (photos/minute)

**2. Intelligent Search System**
- ✅ **Timeframe Search**: "Photos from June 2024", date range picker
- ✅ **Visual Search (Beta)**: 50-100 common object categories (beach, people, cars, etc.)
- ✅ **Similarity Search**: "Find photos like this one" using CLIP embeddings
- ✅ **Tag Search**: Filter by AI-generated tags and user tags
- ✅ **Natural Language Processing**: Understand queries like "sunset photos with people"

**3. AI-Assisted Tagging**
- ✅ AI suggests 5-15 tags per photo during import
- ✅ User interface to approve/reject individual tags
- ✅ "Apply All Suggestions" button for batch approval
- ✅ Tags displayed on photo thumbnails in grid
- ✅ Search/filter by tags

**4. Virtual Organization & Export**
- ✅ Select photos from search/results
- ✅ Choose export destination folder
- ✅ Option to recreate folder structure based on dates/clients
- ✅ Option to flatten to single folder
- ✅ Progress bar for large exports
- ✅ Hard links option to save disk space

**5. AI Memory (Simple v1.0)**
- ✅ Track user organization actions in database
- ✅ Frequency analysis (3+ occurrences before suggesting)
- ✅ Suggest: "I notice you usually organize by date. Want me to do that?"
- ✅ One-click "Apply same settings as last time"
- ✅ User can always override suggestions

**6. Conversation History**
- ✅ Log all search queries and interactions
- ✅ Timestamp every action
- ✅ Searchable history sidebar
- ✅ Export history as CSV
- ✅ 90-day retention (configurable)

### 2.2 Out-of-Scope (Deferred Features)

**v1.5 (3 months post-launch):**
- Video file support
- Manual EXIF/IPTC metadata editing
- Star rating system (1-5 stars)
- Color labels for organization
- Face detection (not recognition)

**v2.0 (6-12 months post-launch):**
- Face recognition and person grouping
- GPS-based location search
- Duplicate photo detection
- Smart albums (rule-based collections)
- Cloud backup sync (optional)
- Plugin system for Lightroom integration
- Mobile companion app (view only)

**Never (Core Philosophy):**
- Cloud-based photo storage (local-first principle)
- Photo editing/culling features (stay focused)
- Social sharing features (not core value)
- Watermarking (editing feature)
- Print ordering (service feature)

### 2.3 Success Criteria (MVP Launch Definition)

**Minimum Viable Product = Product is useful AND usable**

**Useful Criteria (Delivers Value):**
- [ ] User can import 1,000 photos in <10 minutes
- [ ] User can search by date and get results in <2 seconds
- [ ] User can search by visual content and get relevant results (80%+ accuracy)
- [ ] User can find a specific photo using natural language in <3 attempts
- [ ] User can export organized photos without errors (98%+ success rate)

**Usable Criteria (Delightful UX):**
- [ ] App launches in <5 seconds on recommended hardware
- [ ] Search interface is intuitive (no training required)
- [ ] Users can understand AI suggestions (confidence scores shown)
- [ ] History log is searchable and useful
- [ ] No critical bugs or crashes in first week of use

**Business Criteria (Sustainable):**
- [ ] 50 photographers complete free trial
- [ ] 20 convert to paying customers (40% conversion)
- [ ] 17 active users after 30 days (85% retention)
- [ ] <3 critical support tickets per week
- [ ] User NPS score >40

---

## 3. Functional Requirements

### 3.1 User Management & Authentication

**Requirement ID:** FR-UM-01
**Priority:** P2 (Important for Settings)
**Description:** User should be able to create and manage application preferences

**Acceptance Criteria:**
- [ ] User can set default import folders
- [ ] User can configure AI model settings (confidence thresholds)
- [ ] User can customize export naming conventions
- [ ] User can view and clear conversation history
- [ ] User can delete all data (GDPR compliance)

**User Stories:**
- As a photographer, I want to set my preferred organization structure so that AI suggests it automatically
- As a privacy-conscious user, I want to delete all my data so that I comply with client requirements
- As a power user, I want to adjust AI confidence thresholds so that I get more/less aggressive tagging

### 3.2 Photo Import & Library Management

**Requirement ID:** FR-PI-01 (Critical)
**Priority:** P0 (Blocker - MVP Core)
**Description:** User can import photos from folders into virtual library

**Acceptance Criteria:**
- [ ] User can drag-and-drop folders into application window
- [ ] System recursively scans all subdirectories for image files
- [ ] System identifies and skips duplicate files based on hash
- [ ] Thumbnails generated for all supported formats (RAW, JPEG, PNG, TIFF)
- [ ] Progress bar shows photos processed/minute and ETA
- [ ] Import pauses/resumes if user closes/reopens app
- [ ] Failed imports are logged with error details
- [ ] User can cancel import at any time and resume later
- [ ] Import completes successfully for 1,000 photos in <10 minutes

**Supported Formats:**
- RAW: .CR2, .CR3, .NEF, .ARW, .ORF, .RAF, .DNG (15+ formats)
- Standard: JPEG, PNG, TIFF, HEIC, WebP
- Video: Excluded from v1.0

**Performance Targets:**
- Thumbnail generation: 100 photos/minute
- Database insertion: 200 photos/second (batched)
- Total import: 100-120 photos/minute processed

**Error Handling:**
- Corrupted files: Log and skip, notify user
- Unsupported formats: Log and skip
- Permission errors: Log and attempt with admin rights
- Disk full: Pause and notify user

**User Stories:**
- As a photographer, I want to import my entire photo folder so all my work is organized in one place
- As a busy photographer, I want to pause and resume imports so I can work around my schedule
- As a power user, I want to see import progress and errors so I know what succeeded/failed

### 3.3 Search & Discovery System

**Requirement ID:** FR-SD-01 (Critical)
**Priority:** P0 (Blocker - MVP Core)
**Description:** User can search photos using multiple methods

#### 3.3.1 Timeframe Search
**Acceptance Criteria:**
- [ ] User can input natural language: "June 2024", "last weekend", "yesterday"
- [ ] User can select date range with calendar picker
- [ ] Results return in <500ms for any date query
- [ ] Results ordered chronologically by date taken
- [ ] Search supports EXIF DateTimeOriginal fallback to file creation

**User Stories:**
- As a wedding photographer, I want to find all photos from a specific wedding date so I can edit that event
- As a commercial photographer, I want to see photos from last quarter for client reporting

#### 3.3.2 Visual Search (CLIP-based)
**Acceptance Criteria:**
- [ ] AI embeddings pre-computed during import (background process)
- [ ] User can type natural language: "beach", "people", "cars", "buildings"
- [ ] System supports 50-100 common object categories
- [ ] Search returns relevant results in 2-3 seconds
- [ ] Results show confidence score (0-100%)
- [ ] User can provide feedback: "This result is relevant/not relevant"
- [ ] System accuracy: 80%+ for common objects (beach, person, car, building, tree, etc.)

**AI Model:** OpenAI CLIP ViT-B/32, 300MB model file, loaded on-demand

**User Stories:**
- As a photographer, I want to find all photos containing cars so I can quickly find vehicle shots
- As a travel photographer, I want to find "mountain" photos without manual tagging

#### 3.3.3 Similarity Search
**Acceptance Criteria:**
- [ ] User can right-click any photo → "Find similar"
- [ ] System uses FAISS vector similarity to find nearest neighbors
- [ ] Results returned in 1-2 seconds
- [ ] Results ordered by visual similarity score
- [ ] User can adjust similarity threshold (slider)

**Technical:** FAISS index built from CLIP embeddings during import

**User Stories:**
- As a fashion photographer, I want to find all photos with similar lighting so I can batch edit them
- As a product photographer, I want to find all shots of the same product variant

#### 3.3.4 Natural Language Search
**Acceptance Criteria:**
- [ ] User can type: "sunset photos with people at the beach"
- [ ] System parses query: [sunset] + [people] + [beach]
- [ ] Performs multi-concept search (AND logic)
- [ ] Returns intersection of matching photos
- [ ] Shows which concepts matched in each photo

**User Stories:**
- As a user, I want to type "photos of Sarah at the beach during sunset" without pre-tagging

### 3.4 AI-Assisted Tagging System

**Requirement ID:** FR-TAG-01 (Critical)
**Priority:** P0 (Blocker - MVP Core)
**Description:** AI automatically suggests tags, user approves/rejects

**Acceptance Criteria:**
- [ ] During import, AI (BLIP-2) generates 5-15 descriptive tags per photo
- [ ] Tags displayed on thumbnail hover
- [ ] User can click individual tags to approve/reject
- [ ] "Approve All" button for batch operations
- [ ] User can add custom tags (beyond AI suggestions)
- [ ] Tags stored in database with confidence scores
- [ ] Tag search: instant results (<1 second)
- [ ] Tag accuracy: 80%+ for descriptive tags

**AI Model:** Salesforce BLIP-2, 1GB model file, background processing

**Tag Categories:**
- Objects: car, person, building, tree, animal
- Scenes: beach, mountain, city, forest
- Actions: running, sitting, eating, dancing
- Qualities: blurry, dark, bright, colorful

**User Stories:**
- As a wedding photographer, I want AI to suggest "ceremony, bride, flowers" so I don't have to manually tag every photo
- As a fast photographer, I want to batch-approve tags so I can organize thousands of photos quickly
- As a commercial photographer, I want to add client-specific tags so I can categorize by project

### 3.5 Virtual Environment & Export

**Requirement ID:** FR-EXP-01 (Critical)
**Priority:** P0 (Blocker - MVP Core)
**Description:** Virtual organization converts to real folders on export

**Acceptance Criteria:**
- [ ] User can select any subset of photos (search results, tagged, etc.)
- [ ] User can choose export directory
- [ ] Options: recreate folder structure OR flatten to single folder
- [ ] Structure options: by date (YYYY/MM/DD), by client name, custom
- [ ] Hard links option (copy reference to save disk space)
- [ ] Progress bar shows photos exported/total
- [ ] Export cancellation allowed (keeps partial export)
- [ ] Export success rate: >98%
- [ ] Originals NEVER modified (source-of-truth preserved)

**Export Speed:**
- 1,000 photos: ~2-3 minutes (disk copy speed)
- Uses file system copy, not database write

**User Stories:**
- As a wedding photographer, I want to export "all ceremony photos" organized by date so I can send to client
- As a photographer, I want to keep my original files untouched so I never risk losing data
- As a power user, I want hard links to save space while organizing

### 3.6 AI Memory & Learning

**Requirement ID:** FR-MEM-01 (Important)
**Priority:** P1 (Important for UX, not blocker)
**Description:** System learns user patterns and suggests repeat actions

**Acceptance Criteria:**
- [ ] Track every user action in SQLite: organize, tag, export settings
- [ ] Analyze frequency: actions performed 3+ times trigger suggestions
- [ ] Suggestion UI: "I notice you usually organize by date. Want me to do that?"
- [ ] One-click "Apply same settings as last time" button
- [ ] User can always override suggestions (never auto-apply)
- [ ] Settings: "Don't show suggestions for this action"
- [ ] Track suggestion acceptance rate (>60% target)

**Pattern Tracking:**
- Organization structure: by date, by client, by event
- Export settings: naming conventions, folder structures
- Tag preferences: which tags user tends to approve/reject
- Search patterns: common query types

**User Stories:**
- As a busy photographer, I want the AI to remember I always organize by date so I don't have to repeat myself
- As a consistency lover, I want one-click "do what I did last time" so my workflow is consistent
- As a control freak, I want to override suggestions so I'm always in control

### 3.7 Conversation History

**Requirement ID:** FR-HIST-01 (Important)
**Priority:** P1 (Useful feature, not blocker)
**Description:** Complete log of all user-AI interactions

**Acceptance Criteria:**
- [ ] Log every search query with timestamp
- [ ] Log every AI suggestion shown
- [ ] Log every tag approval/rejection
- [ ] Log every export action with parameters
- [ ] Display chronological history in sidebar
- [ ] Full-text search across history
- [ ] Export history as CSV file
- [ ] Retention: 90 days (configurable)
- [ ] User can clear history anytime
- [ ] User can disable history logging

**Database Schema:**
```sql
conversations (
    id INTEGER PRIMARY KEY,
    timestamp TIMESTAMP,
    query_type TEXT,  -- 'search', 'tag', 'export', 'organize'
    user_input TEXT,
    ai_response TEXT,
    action_taken TEXT,
    result_count INTEGER
)
```

**User Stories:**
- As a forgetful photographer, I want to see "what did I search for last Tuesday?" so I can find that photo
- As a client manager, I want to export my history to show clients what photos I selected
- As a curious user, I want to see my AI interaction patterns so I understand my workflow

### 3.8 Settings & Preferences

**Requirement ID:** FR-SET-01 (Nice to Have)
**Priority:** P2 (Post-MVP Enhancement)
**Description:** User can configure application behavior

**Acceptance Criteria:**
- [ ] Default import folders (multiple paths)
- [ ] AI confidence thresholds (0.5-0.95 range)
- [ ] Export naming conventions (custom patterns)
- [ ] History retention period (days)
- [ ] Theme: light/dark mode
- [ ] Language: English only (v1.0)
- [ ] Auto-update settings

**User Stories:**
- As a power user, I want to adjust AI confidence so I get more/less aggressive tagging
- As a professional, I want custom naming conventions so my exports match client requirements

---

## 4. Non-Functional Requirements

### 4.1 Performance Requirements

**System Performance:**
- **App Launch:** <5 seconds cold start, <2 seconds warm start
- **Import Speed:** 100-120 photos/minute (including thumbnails and AI processing)
- **Search Response:**
  - Date search: <500ms
  - Visual search: 2-3 seconds
  - Tag search: <1 second
  - Similarity search: 1-2 seconds
- **UI Responsiveness:** 60fps scrolling, no lag on photo grid
- **Export Speed:** Limited by disk I/O (~100-150 photos/minute)

**Scalability Targets:**
- **Library Size:** Support 50,000+ photos per user
- **Import Volume:** Handle 10,000 photos in single import session
- **Database Size:** <2GB for 50,000 photos (thumbnails + embeddings)
- **Memory Usage:** 30-40MB idle, <500MB during import

**Performance Testing:**
- Test with 1,000, 5,000, 10,000, 50,000 photo libraries
- Test on minimum and recommended hardware
- Monitor with SQLite `EXPLAIN QUERY PLAN` to ensure index usage
- Profile Rust code for bottlenecks

### 4.2 Security & Privacy Requirements

**Data Sovereignty (Critical):**
- [ ] ALL processing happens locally on user's machine
- [ ] ZERO data transmitted to external servers
- [ ] AI models run locally (CLIP, BLIP downloaded once)
- [ ] User can verify with network monitoring tools
- [ ] Offline mode fully functional

**File System Security:**
- [ ] Read-only access to original photo files (never modify)
- [ ] Write access only to:
  - App directory (thumbnails, database)
  - User-specified export directory
- [ ] No admin/root permissions required
- [ ] Sandboxed file access (Tauri security)

**Privacy Compliance:**
- [ ] GDPR compliant (local processing = no data transfer)
- [ ] CCPA compliant (user owns all data)
- [ ] DPDPA compliant (India)
- [ ] User can export all data (SQLite file)
- [ ] User can delete all data (single button)

**Security Testing:**
- Network traffic analysis (should show zero outbound)
- File system access audit
- Permission validation on Windows, macOS, Linux

### 4.3 Reliability & Quality Requirements

**Stability:**
- [ ] App crash rate: <0.5% of sessions
- [ ] Import failure rate: <2%
- [ ] Export failure rate: <2%
- [ ] Search failure rate: <1%
- [ ] Graceful degradation when AI models fail

**Error Handling:**
- [ ] Corrupted photos: Skip and log, don't crash
- [ ] Unsupported formats: Log and skip, notify user
- [ ] Disk full: Pause operations, notify user
- [ ] Permission errors: Log specific file, continue
- [ ] AI model load failure: Fallback to metadata search only

**Data Integrity:**
- [ ] Database transactions wrap critical operations
- [ ] Import is resumable (checkpoint system)
- [ ] Export is atomic (no partial corrupt exports)
- [ ] Backup of SQLite database automatically on major updates

**Testing Requirements:**
- Unit tests for core logic (80%+ coverage target)
- Integration tests for photo import pipeline
- End-to-end tests for common workflows
- Manual QA on 1,000 photo library
- Beta testing with 50 photographers before launch

### 4.4 Usability & Accessibility Requirements

**User Experience:**
- [ ] No training required (intuitive interface)
- [ ] First-time user can import photos and search within 5 minutes
- [ ] All features accessible within 3 clicks
- [ ] Progress indicators for all long operations
- [ ] Clear error messages with actionable solutions
- [ ] Undo/redo for accidental actions (where applicable)
- [ ] Keyboard shortcuts for power users (optional v1.1)

**Visual Design:**
- [ ] Clean, modern interface (Tailwind CSS)
- [ ] Dark mode support
- [ ] Responsive grid layout for photo thumbnails
- [ ] Readable fonts (14px minimum)
- [ ] High contrast for readability
- [ ] Hover states for all interactive elements
- [ ] Loading states clearly indicated

**Accessibility (v1.1):**
- [ ] Screen reader compatible (ARIA labels)
- [ ] Keyboard navigation for all features
- [ ] High contrast mode option
- [ ] Scalable UI (zoom to 200%)

### 4.5 Technical Requirements

**Platform Support:**
- [ ] Windows 10 and 11 (x64)
- [ ] macOS 10.15 (Catalina) and newer
- [ ] Ubuntu 18.04+ and major Linux distros
- [ ] Native installers for each platform
- [ ] Automatic updates (Tauri built-in)

**Technology Stack:**
- **Frontend:** Tauri (Rust backend) + HTML/CSS/JS
- **Backend:** Rust 1.70+
- **Database:** SQLite 3.40+
- **AI Models:**
  - CLIP ViT-B/32 (300MB, visual search)
  - BLIP-2 (1GB, captioning/tags)
  - Local deployment only
- **Similarity Index:** FAISS
- **Image Processing:** Pillow (Python) or native Rust

**Installation:**
- [ ] Windows: MSI installer (<10MB)
- [ ] macOS: DMG drag-and-drop (<10MB)
- [ ] Linux: AppImage or .deb (<10MB)
- [ ] No admin/root required for installation
- [ ] Initial AI model download: 1.3GB (one-time)

**Backward Compatibility:**
- [ ] Database migrations preserve user data
- [ ] Export formats compatible with other tools
- [ ] Settings import/export for backup

---

## 5. Epic-Level Breakdown

### Epic 1: Core Photo Import & Library Foundation

**Epic ID:** EPIC-001
**Priority:** P0 (Blocker)
**Effort Estimate:** 3-4 weeks (solo developer)
**User Stories:** 8

**Description:** Build the foundation of the application - photo scanning, thumbnail generation, and virtual library management.

**Key User Stories:**
1. As a photographer, I want to drag a folder into Halum so all my photos are imported
2. As a user, I want to see progress during import so I know it's working
3. As a user, I want scan to be recursive so subfolders are included automatically
4. As a user, I want to see thumbnails generated so I can preview photos
5. As a user, I want duplicate detection so I don't import the same photo twice
6. As a user, I want import to be resumable so I can pause and resume
7. As a user, I want error logging so I know if some photos failed
8. As a user, I want to see my complete photo library in a grid

**MVP Scope:**
- Folder drag-and-drop UI
- Recursive file system scanning
- Thumbnail generation (256x256 PNG)
- SQLite database for metadata
- Duplicate detection (file hash)
- Progress tracking UI
- Error handling and logging
- Photo grid display

**Technical Notes:**
- Use Tauri file system APIs
- Use Pillow or native Rust for thumbnailing
- Store thumbnails as files, paths in DB
- Use SHA256 for duplicate detection

---

### Epic 2: AI Model Integration & Embedding Generation

**Epic ID:** EPIC-002
**Priority:** P0 (Blocker)
**Effort Estimate:** 2-3 weeks
**User Stories:** 5

**Description:** Integrate CLIP and BLIP models, generate embeddings during import for visual search and tagging.

**Key User Stories:**
1. As a system, I need CLIP model loaded so I can generate visual embeddings
2. As a system, I need to generate embeddings for every photo during import
3. As a user, I want embeddings stored so searches are fast later
4. As a user, I want BLIP model for automatic tagging suggestions
5. As a developer, I want background processing so UI isn't blocked

**MVP Scope:**
- CLIP model download and local deployment
- Embedding generation for all photos
- FAISS index creation and storage
- BLIP model for captioning/tagging
- Background processing of AI tasks
- Progress indication for AI tasks

**Technical Notes:**
- CLIP: OpenAI CLIP ViT-B/32 (300MB model)
- BLIP: Salesforce BLIP-2 (1GB model)
- Use HNSW index in FAISS for fast search
- Process in batches (10 photos at a time)
- Show "AI Processing" indicator
- Handle model loading errors gracefully

---

### Epic 3: Search System Implementation

**Epic ID:** EPIC-003
**Priority:** P0 (Blocker)
**Effort Estimate:** 3-4 weeks
**User Stories:** 10

**Description:** Build all search modalities - date search, visual search, similarity search, natural language.

**Key User Stories:**
1. As a user, I want to search by date range so I can find photos from specific periods
2. As a user, I want to type "beach photos" and see relevant results
3. As a user, I want to click "find similar" on a photo to find like images
4. As a user, I want combined searches like "people at beach"
5. As a user, I want search results in <3 seconds
6. As a user, I want to see which concepts matched in each photo
7. As a user, I want confidence scores on visual search results
8. As a user, I can filter search by tags
9. As a user, I can clear search to see all photos
10. As a user, I can save frequent searches (maybe v1.1)

**MVP Scope:**
- Date range picker UI
- Natural language query parser
- CLIP text embedding for queries
- FAISS similarity search
- Results grid display
- Confidence score display
- Search history log
- Filters: date, tags, relevance

**Technical Notes:**
- Parse queries into concept lists
- Embed each concept with CLIP
- Search FAISS index for each concept
- Return intersection of results
- Score by average similarity
- Index all embeddings for fast lookup

---

### Epic 4: Tagging System & AI Suggestions

**Epic ID:** EPIC-004
**Priority:** P0 (Blocker)
**Effort Estimate:** 2-3 weeks
**User Stories:** 7

**Description:** Build tag management system with AI suggestions and approval workflow.

**Key User Stories:**
1. As a user, I want AI to suggest tags for each photo so I don't have to tag manually
2. As a user, I want to see tags on thumbnails so I know what's in each photo
3. As a user, I want to click to approve/reject individual tags
4. As a user, I want "Approve All" button for batch operations
5. As a user, I want to add my own custom tags
6. As a user, I want to search by tags
7. As a user, I want to see AI confidence scores for tags

**MVP Scope:**
- BLIP model integration
- Tag suggestion generation during import
- Tag display UI on thumbnails
- Approval/rejection interface
- Batch approval button
- Custom tag addition
- Tag search functionality
- Tag management (edit/delete)

**Technical Notes:**
- Generate captions with BLIP, extract keywords
- Use confidence threshold (0.7+)
- Store tags in SQLite with photo_id
- Show tags on hover or as small pills
- Tag index for fast search
- Allow multi-select for batch operations

---

### Epic 5: Virtual Export System

**Epic ID:** EPIC-005
**Priority:** P0 (Blocker)
**Effort Estimate:** 2-3 weeks
**User Stories:** 6

**Description:** Build export system that applies virtual organization to real files.

**Key User Stories:**
1. As a user, I want to select photos and export them to a folder
2. As a user, I want to recreate folder structure based on dates
3. As a user, I want to flatten all photos to single folder
4. As a user, I want hard links option to save disk space
5. As a user, I want to see export progress
6. As a user, I want to cancel exports if needed

**MVP Scope:**
- Selection interface (checkboxes, select all)
- Export directory picker
- Structure options: by date, flat, custom
- Hard links vs copy option
- Progress bar with ETA
- Cancellation support
- Export summary (success/failure counts)
- Error handling and retry

**Technical Notes:**
- Use symlinks or hard links for space saving
- Copy files using system copy (preserve metadata)
- Batch operations in chunks of 100
- Show progress: photos/minute
- Rollback on cancellation?
- Transaction-like export (atomic?)

---

### Epic 6: AI Memory & Pattern Recognition

**Epic ID:** EPIC-006
**Priority:** P1 (Important)
**Effort Estimate:** 1-2 weeks
**User Stories:** 5

**Description:** Track user actions and suggest repeat behaviors.

**Key User Stories:**
1. As a user, I want AI to remember how I organize photos so I don't repeat myself
2. As a user, I want suggestions based on my past actions
3. As a user, I want to see "Organize like last time?" one-click option
4. As a user, I want to disable suggestions if I don't like them
5. As a user, I want to see what patterns AI has detected

**MVP Scope:**
- User action tracking (SQLite table)
- Frequency analysis (3+ occurrences)
- Suggestion UI overlay
- One-click "apply same settings"
- Settings to enable/disable suggestions
- Pattern dashboard (what AI learned)

**Technical Notes:**
- Track: organization method, export structure, tag approvals, search types
- Simple frequency counting (not ML)
- Show suggestion with confidence indicator
- User can dismiss permanently
- Track acceptance rate for improvement

---

### Epic 7: Conversation History & Logging

**Epic ID:** EPIC-007
**Priority:** P1 (Useful)
**Effort Estimate:** 1 week
**User Stories:** 4

**Description:** Log all user interactions for repeatability and analysis.

**Key User Stories:**
1. As a user, I want to see my search history so I can revisit past queries
2. As a user, I want to search my history so I can find specific interactions
3. As a user, I want to export my history as CSV for client reporting
4. As a user, I want to clear history if I need privacy

**MVP Scope:**
- Logging of all searches, tags, exports
- SQLite table with timestamps
- History sidebar UI
- Full-text search across history
- CSV export functionality
- Clear history button
- Retention settings (90 days default)

**Technical Notes:**
- Log: timestamp, query_type, user_input, ai_response, action_taken
- Index by timestamp and query type
- Search with SQLite FTS (Full-Text Search)
- Export using CSV writer
- User can disable logging in settings

---

### Epic 8: Settings, Preferences & Polish

**Epic ID:** EPIC-008
**Priority:** P2 (Post-MVP)
**Effort Estimate:** 1 week
**User Stories:** 5

**Description:** Settings panel and UI polish.

**Key User Stories:**
1. As a user, I want to adjust AI confidence thresholds
2. As a user, I want to set default import folders
3. As a user, I want to customize export naming
4. As a user, I want dark mode option
5. As a user, I want to configure history retention

**MVP Scope:**
- Settings panel UI
- AI confidence slider
- Default folder picker(s)
- Export naming pattern editor
- Theme switching (light/dark)
- History retention slider (days)
- Customer support contact link
- About page with version info

**Technical Notes:**
- Store settings in SQLite as key-value
- Apply settings immediately
- No restart required for most changes
- Theme: CSS variables for colors
- Support: Link to email/github

---

## 6. Technical Architecture

### 6.1 Technology Stack

**Frontend Layer:**
- **Framework:** Tauri 1.5+ (Rust backend, Web frontend)
- **UI Technologies:** HTML5, CSS3 (Tailwind CSS), Vanilla JavaScript
- **Bundle Size:** <10MB (before AI models)
- **Build System:** Cargo (Rust) + npm (JS)

**Backend/Logic Layer:**
- **Language:** Rust 1.70+
- **Database:** SQLite 3.40+ (embedded, no server)
- **File Operations:** Rust std::fs and Tauri APIs
- **Concurrency:** Tokio async runtime

**AI/ML Layer:**
- **Visual Search:** OpenAI CLIP ViT-B/32 (300MB model file)
- **Text Generation:** Salesforce BLIP-2 (1GB model file)
- **Similarity Index:** Facebook FAISS (HNSW index)
- **Image Processing:** Pillow (Python) or native Rust
- **All Models:** Local deployment only, no API calls

### 6.2 Database Schema

```sql
-- Photos table (core metadata)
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

-- Tags table (AI and user-generated)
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

-- User actions (AI memory)
CREATE TABLE user_actions (
    id INTEGER PRIMARY KEY,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    action_type TEXT NOT NULL,  -- 'organize_by', 'export_structure', 'tag_approval'
    parameters TEXT,  -- JSON blob
    frequency INTEGER DEFAULT 1,
    last_used TIMESTAMP
);

CREATE INDEX idx_actions_type ON user_actions(action_type);

-- Conversation history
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

-- FAISS index stored separately as file
```

### 6.3 API Boundaries (Internal)

**Between Frontend and Backend:**
```rust
// Photo Management
fn import_folder(path: &str) -> Result<ImportJob>;
fn get_import_status(job_id: i32) -> ImportStatus;

// Search
fn search_by_date(range: DateRange) -> Vec<Photo>;
fn search_by_text(query: &str, limit: i32) -> Vec<SearchResult>;
fn find_similar(photo_id: i32, threshold: f32) -> Vec<Photo>;

// Tags
fn get_tags(photo_id: i32) -> Vec<Tag>;
fn approve_tag(tag_id: i32);
fn reject_tag(tag_id: i32);
fn add_custom_tag(photo_id: i32, tag: &str);

// Export
fn export_photos(photo_ids: Vec<i32>, options: ExportOptions) -> Result<ExportJob>;

// AI Memory
fn get_suggestions() -> Vec<Suggestion>;
fn get_user_patterns() -> Vec<Pattern>;

// History
fn get_conversations(limit: i32) -> Vec<Conversation>;
```

### 6.4 AI Model Integration

**CLIP (Visual Search):**
- Model: OpenAI CLIP ViT-B/32
- Size: 300MB
- Function: Generate 512-dim embeddings for photos and text queries
- Loading: On-demand or at startup (configurable)
- Performance: ~50ms/photo on CPU, ~20ms on GPU
- Storage: Store embeddings in SQLite BLOB

**BLIP-2 (Tag Generation):**
- Model: Salesforce BLIP-2
- Size: ~1GB
- Function: Generate captions and extract tags
- Loading: Background during import
- Performance: ~100ms/photo
- Process: 5-10 photos in parallel

**FAISS (Similarity Search):**
- Index: HNSW (Hierarchical Navigable Small World)
- Dimensions: 512 (CLIP vector size)
- Building: During import, incremental updates
- Search: ~1-2ms per query
- Accuracy: Balanced for speed vs recall

### 6.5 Performance Optimization

**Database Indexing (CRITICAL):**
```sql
CREATE INDEX idx_photos_date ON photos(date_taken);
CREATE INDEX idx_photos_hash ON photos(hash);
CREATE INDEX idx_tags_photo ON tags(photo_id);
CREATE INDEX idx_tags_name ON tags(tag_name);
CREATE INDEX idx_tags_approved ON tags(user_approved) WHERE user_approved = TRUE;
CREATE INDEX idx_conversations_timestamp ON conversations(timestamp);
CREATE INDEX idx_user_actions_type ON user_actions(action_type);
```

**Without indexes:** 30+ second queries on 50K photos
**With indexes:** 200-500ms queries (150x faster)

**Photo Processing Pipeline:**
1. Scan directory: ~10,000 files/second
2. Generate thumbnails: ~100 photos/minute (CPU)
3. CLIP embedding: ~50ms/photo = 1,200 photos/minute
4. BLIP tagging: ~100ms/photo (batched, 600 photos/minute)
5. Database insert: 200 inserts/second (batched)

**Total import time:** ~100-120 photos/minute

**Memory Management:**
- Thumbnails: Cached to disk, loaded lazily
- AI Models: Loaded once, shared across operations
- Embeddings: Loaded in batches of 100 (not all into memory)
- Batches: Process 10 photos at a time, not entire library

### 6.6 Security & Privacy

**Local-First Architecture:**
- ✅ No outbound network traffic (verified with tcpdump)
- ✅ AI models bundled with app
- ✅ All processing on user's machine
- ✅ Works offline completely
- ✅ No analytics/telemetry (unless explicitly opted in)

**File Access Security:**
- Read-only access to original photos
- Write access limited to:
  - App directory (~500MB for thumbnails)
  - User-specified export directory
- No admin/root permissions required
- Tauri sandboxed file access

**Privacy Compliance:**
- GDPR: Local processing = no data transfer = compliant
- CCPA: User owns all data = compliant
- DPDPA: User control = compliant
- Right to erasure: Single button deletes all data
- Right to portability: Export SQLite DB

---

## 7. Success Metrics & KPIs

### 7.1 Product Metrics

**Engagement:**
- **Daily Active Users:** >60% of monthly users
- **Session Duration:** Average 15+ minutes
- **Feature Usage:**
  - Visual search: 70% of users weekly
  - Tagging: 80% of users weekly
  - Export: 90% of users weekly
- **Search Success:** User finds photo in <3 attempts (90%+ success)

**Performance:**
- **Import Speed:** 100-120 photos/minute sustained
- **Search Response:** P95 <3 seconds, P50 <1 second
- **App Stability:** Crash rate <0.5%
- **Export Success:** >98% completion rate
- **AI Accuracy:** 80%+ relevant results for visual search

**Quality:**
- **Support Tickets:** <5 per week for 100 users
- **Bug Reports:** <10 critical bugs in first month
- **User Churn:** <5% monthly
- **User Satisfaction:** NPS >40 (excellent)

### 7.2 Business Metrics

**Financial:**
- **Month 3:** 100 paying users, $1,800 MRR
- **Month 6:** 300 paying users, $5,400 MRR
- **Month 12:** 500 paying users, $9,000 MRR
- **Annual Revenue:** Year 1: $50-75K, Year 2: $150-200K

**Marketing:**
- **Conversion Rate:** Free trial to paid: 35% → 40% → 45%
- **Monthly Retention:** 85% sustained
- **Referral Rate:** 15% of new users from referrals
- **CAC:** <$30 (very low for solopreneur)
- **Organic Growth:** 70% from word-of-mouth/content

### 7.3 Development Metrics

**Timeline:**
- **Development:** 8-9 months to MVP
- **Beta Testing:** 1 month (50 users)
- **Launch:** Month 10
- **v1.1:** Month 12 (features)
- **v1.5:** Month 15 (enhancements)
- **v2.0:** Month 18 (major features)

**Quality:**
- **Code Coverage:** 80%+ unit tests
- **Beta Bugs:** <50 total, <5 critical
- **Launch Readiness:** Zero P0/P1 bugs
- **Support Load:** <10 tickets/week

---

## 8. Dependencies & Assumptions

### 8.1 External Dependencies

**Rust Crates:**
- `tauri` - Desktop framework
- `rusqlite` - SQLite driver
- `image` - Image processing
- `ndarray` - Numerical computing
- `serde` - Serialization
- `tokio` - Async runtime
- `anyhow` - Error handling

**JavaScript Libraries:**
- Tailwind CSS (styling)
- Vanilla JS (no frameworks in v1.0)

**AI Models:**
- CLIP ViT-B/32 (OpenAI, Apache 2.0 license)
- BLIP-2 (Salesforce, BSD 3-clause)
- FAISS (Facebook, MIT license)

**Build Tools:**
- Cargo (Rust)
- npm (Node.js)
- Tauri CLI

### 8.2 Key Assumptions

**User Assumptions:**
- Users have a computer meeting minimum system requirements
- Users have at least 5GB of photos (otherwise tool not needed)
- Users are comfortable with desktop applications
- Users understand basic AI concepts (AI may make mistakes)

**Technical Assumptions:**
- AI models can run on target hardware (CPU baseline)
- SQLite can scale to 50K+ photos per user
- Local storage available for thumbnails (~2GB per 10K photos)
- Users have internet for initial AI model download only

**Market Assumptions:**
- Professional photographers willing to pay $15-20/month
- Market size sufficient for solopreneur sustainability
- Competition won't undercut price significantly
- AI acceptance continues to grow in photography community

### 8.3 Risks & Mitigations

**Technical Risks:**
- **AI Model Performance:** May be slow on old hardware
  - *Mitigation:* Optimize for modern CPUs, use quantization
  - *Backup:* Allow smaller model (ViT-B/16) as option

- **Database Scaling:** SQLite may slow with 100K+ photos
  - *Mitigation:* Proper indexing, pagination
  - *Backup:* PostgreSQL option for power users

- **Import Failures:** Corrupted RAW files may crash
  - *Mitigation:* Try/catch blocks, skip corrupted files
  - *Backup:* Log and notify user, continue processing

**Market Risks:**
- **Slow Adoption:** Photographers resistant to new tool
  - *Mitigation:* Focus on time savings ROI, free trial
  - *Backup:* Lower price or one-time purchase option

- **Competition Response:** Adobe/Excire adds similar features
  - *Mitigation:* Focus on UX and local-first edge
  - *Backup:* Faster iteration, community building

- **Economic Downturn:** Pro photographers reduce spending
  - *Mitigation:* Emphasize time savings = money savings
  - *Backup:* Lower price tier for hobbyists

**Personal Risks (Solopreneur):**
- **Burnout:** Can't sustain development pace
  - *Mitigation:* Set realistic timeline (9-12 months)
  - *Backup:* Take breaks, remember why you started

- **Feature Creep:** Perfectionism delays launch
  - *Mitigation:* Strict MVP scope, "done is better than perfect"
  - *Backup:* Ship early to beta, iterate based on feedback

- **Technical Overwhelm:** AI/ML complexity too high
  - *Mitigation:* Use proven models (CLIP/BLIP), not custom
  - *Backup:* Hire consultant for specific blockers

---

## 9. Open Questions & Issues

**UX Questions:**
1. Should tag approval be per-photo or batch? (Batch option needed)
2. How to show AI confidence scores without confusing users?
3. Should we allow multiple library databases or one global? (Start with one)
4. Dark mode: launch with or add in v1.1? (Add v1.1 if time constrained)

**Technical Questions:**
1. CLIP model size: ViT-B/32 vs ViT-L/14? (Start with B/32, faster)
2. Database: Single SQLite or multiple? (Single easier)
3. Thumbnail storage: DB blob or files? (Files, faster display)
4. Error handling: Panic and recover or prevent? (Prevent with Result types)

**Business Questions:**
1. Pricing: $15 or $20/month? (Start $15 introductory)
2. Free trial: 14 or 30 days? (30 days better for evaluation)
3. One-time purchase option? (Add if >20% of users request)
4. Student discount? (Add post-launch if demand)

**Priority Decisions Needed:**
1. Face detection: v1.0 or v1.1? (v1.1, not core value)
2. Video support: v1.0 or v2.0? (v2.0, different problem)
3. Plugin system: v1.0 or later? (Later, focus on core)
4. Mobile app: v2.0 or never? (v2.0 if demand justifies)

---

## 10. Appendices

### 10.1 Glossary

**AI-Assisted Tagging:** Automatic suggestion of descriptive keywords for photos using computer vision models.

**CLIP:** Contrastive Language-Image Pre-training, OpenAI model that understands text-image relationships.

**Embedding:** 512-dimensional vector representing photo's visual content for similarity search.

**FAISS:** Facebook AI Similarity Search, library for efficient vector similarity search.

**Local-First:** Architecture where all processing happens on user's device, no cloud required.

**MVP:** Minimum Viable Product, smallest set of features that delivers value.

**PRD:** Product Requirements Document, formal specification of product features.

**Tauri:** Framework for building desktop apps with web frontend and Rust backend.

**Thumbnail:** Small preview image (256x256) for fast display in grid.

**Virtual Environment:** Organization layer that doesn't modify original files until export.

### 10.2 References & Resources

**Product Brief:** `docs/product-brief-halum-1.0-2025-11-10.md`
**Market Research:** `docs/research/halum-comprehensive-research-analysis-2025-11-10.md`
**Workflow Status:** `docs/bmm-workflow-status.yaml`

**External Resources:**
- Tauri Documentation: https://tauri.app
- CLIP Paper: https://arxiv.org/abs/2103.00020
- BLIP Paper: https://arxiv.org/abs/2301.12597
- FAISS Documentation: https://github.com/facebookresearch/faiss

### 10.3 Document Change Log

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2025-11-10 | Nick | Initial PRD based on product brief |

---

## Document Approval

**Product Owner:** Nick (Solopreneur)
**Approval Status:** ✅ APPROVED
**Approval Date:** November 10, 2025

**Ready for next phase:** Epic & Story Breakdown

---

**End of PRD**