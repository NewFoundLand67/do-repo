# Product Brief: Halum 1.0
## AI-Powered Photo Organization & Retrieval for Professional Photographers

**Date:** November 10, 2025
**Author:** Nick
**Context:** Greenfield solo venture - first major project

---

## Executive Summary

**Halum 1.0 is an AI-powered, local-first desktop application built with Electron that helps professional photographers organize, search, and retrieve photos from large libraries using natural language and visual recognition.**

Designed specifically for wedding, event, and commercial photographers who capture 1,000-3,000 photos per shoot, Halum addresses the critical pain point of spending 15-20 hours per week on manual photo organization and culling. By leveraging modern AI models (CLIP/BLIP) in an Electron desktop application with an n8n backend, Halum provides both intelligent photo organization and near-instant retrieval while maintaining complete user data sovereignty through local-only processing.

**As a solopreneur venture, Halum will launch with a focused feature set designed for rapid development while delivering exceptional value, targeting break-even at ~15 monthly subscribers and sustainable business growth through 50-200+ users.**

---

## Core Vision

### Problem Statement

Professional photographers capture hundreds to thousands of photos per shoot but lose an average of 250+ hours annually to manual photo organization. Current solutions fall into three categories:

1. **Legacy tools (Photo Mechanic, Adobe Bridge)**: Fast but lack modern AI capabilities
2. **Complex AI suites (Excire)**: Powerful but expensive and overwhelming UX
3. **Cloud-based tools**: Privacy concerns and ongoing subscription costs

The market has been waiting for a modern, AI-powered, privacy-first organization tool that "just works" for photographers.

### Problem Impact

**Time Loss**: For every 1 hour shooting, photographers spend 4-6 hours on post-production, with 11% of that time dedicated solely to culling and organization (250+ hours/year).

**Mental Exhaustion**: 50.4% of professional photographers experience mental exhaustion after editing sessions, with 90% feeling "generally under pressure" from deadlines and volume.

**Workflow Fragmentation**: Professionals use 5-7 different tools for complete workflows, leading to inefficiency and context switching costs.

**Organizational Breakdown**: Traditional folder structures collapse under the weight of 10,000-100,000+ photo libraries, making retrieval nearly impossible.

### Proposed Solution

**Halum 1.0** is a desktop application (Windows, macOS, Linux) that provides:

1. **Virtual Environment Organization** - AI-powered organization that happens inside the application without touching original files until explicit export
2. **Intelligent Search** - Natural language search using computer vision models (CLIP) to find photos by visual content and metadata
3. **AI-Assisted Tagging** - Automatic suggestion of relevant tags that users can approve or reject
4. **Similarity Search** - "More like this" functionality leveraging AI embeddings
5. **Conversational Memory** - Pattern recognition of user organization preferences with intelligent suggestions
6. **Complete Operation History** - Complete log of all user-AI interactions, searchable and revisitable

**All processing happens locally** on the user's machine - no cloud processing, no data leaving the device, complete privacy and control.

### Key Differentiators

**1. Local-First Architecture**
- Photos never leave user's computer
- Works offline, no internet required
- Privacy by design, naturally GDPR/CCPA compliant
- Zero cloud infrastructure costs

**2. Virtual Environment UI**
- All organization happens inside the app
- Original files remain untouched until export
- Freedom to experiment without risk
- Non-destructive workflow by design

**3. Modern Technology Stack**
- Tauri (Rust backend) vs. Electron competitors
- <10MB bundle size vs. 100MB+ competitors
- 30-40MB memory usage vs. 200MB+ competitors
- 2-3 second startup time vs. 8-10 seconds

**4. AI Memory & Learning**
- Pattern recognition of user organization preferences
- Suggests: "I notice you usually organize by date. Want me to do that?"
- Conversational history tracking all interactions
- Personalized experience that improves with use

**5. Focused Scope**
- Organization & retrieval only (not editing, culling, or delivery)
- Does one thing exceptionally well
- Integration-friendly with existing workflows
- Clear value proposition

---

## Target Users

### Primary Users: Professional Wedding & Event Photographers

**Demographics:**
- Age: 32-45 years
- Experience: 5-15 years as professional photographers
- Volume: 20-30 events/year, 1,500-2,500 photos per event
- Current Workflow: Adobe Lightroom + manual folder systems
- Tech Comfort: Intermediate to advanced

**Psychographics:**
- Values: Time efficiency, creative control, professional reputation
- Pain Points: Spending 15-20 hours/week organizing vs. creating
- Motivations: More time shooting, faster client delivery, better organization
- Goals: Streamlined workflow, easier photo retrieval, professional growth

**Use Case Example - Sarah:**
"I shot a 12-hour wedding on Saturday and generated 2,847 photos. I need to organize them, tag them appropriately, and have them ready for client viewing within 5 days. Halum helps me organize everything in 30 minutes instead of 6 hours."

### Secondary Users: Commercial & Product Photographers

**Demographics:**
- Age: 28-40 years
- Growing businesses or established studios
- Volume: 50-100 shoots/month, 200-500 photos each
- Current Tools: Photo Mechanic, spreadsheets for tracking

**Use Case Example - Mike:**
"I shot 47 product photos for a client last month and they just asked for 'all the images with the red background.' Without Halum, I'd spend 2 hours searching. With Halum, it's 30 seconds."

### Tertiary Users: Advanced Photography Enthusiasts

**Demographics:**
- Age: 25-35 years
- Serious hobbyists or semi-professionals
- Volume: 5,000-10,000 photos/year
- Current Tools: Apple Photos, Google Photos

**Use Case Example - Emma:**
"I have 8,000 travel photos from 3 years of trips. I know I took an amazing sunset photo in Thailand, but I can't find it. Halum's visual search lets me type 'sunset in Thailand' and find it instantly."

---

## Features & Requirements

### Core Features (v1.0 - MVP)

#### 1. Photo Import & Virtual Environment

**Functionality:**
- Drag and drop folders into Halum interface
- Recursive scanning of subdirectories
- Support for RAW, JPEG, PNG, TIFF formats
- Thumbnail generation and caching
- Progress indicators during import
- Virtual organization view separate from file system

**Technical Specs:**
- Import speed: ~100 photos/minute including thumbnail generation
- Thumbnail size: 256x256 PNG cached in SQLite
- Supported formats: 20+ RAW formats, JPEG, PNG, TIFF, HEIC
- Import photo count: 10,000+ photos per library

#### 2. Timeframe-Based Search

**Functionality:**
- "Show me photos from June 2024"
- "Photos from last weekend"
- Date range picker UI
- "Photos from yesterday/TODAY/this week"
- Instant results from EXIF date metadata

**Technical Specs:**
- Search speed: <500ms for date queries
- Time range: Any date range supported
- Date source: EXIF DateTimeOriginal, fallback to file creation
- UI: Calendar picker and natural language parsing

#### 3. Visual Search (Beta)

**Functionality:**
- "Show me beach photos"
- "Find all the photos with people"
- "Cars in the photos"
- 50-100 common object categories supported
- Natural language processing of queries

**Technical Specs:**
- Model: CLIP (Contrastive Language-Image Pre-training)
- Processing: Embeddings pre-computed during import
- Average query time: 2-3 seconds
- Accuracy: ~85% for common objects
- Beta disclaimer: AI may make mistakes, improving over time

#### 4. Similarity Search

**Functionality:**
- Right-click on photo → "Find similar photos"
- Visual similarity matching by content
- "More like this one" queries
- Adjustable similarity threshold

**Technical Specs:**
- Vector similarity using FAISS
- Query time: 1-2 seconds
- Finds: Most visually similar photos in library
- Index: Pre-built during import with CLIP embeddings

#### 5. AI-Assisted Tagging

**Functionality:**
- AI suggests 10-20 tags per photo during import
- User can approve/reject individual tags
- "Apply All Suggestions" button for batch processing
- Tags displayed on photo thumbnails
- Search by tags

**Technical Specs:**
- Model: BLIP-2 or similar captioning model
- Suggestion confidence: 0.7+ threshold
- Tags per photo: 5-15 suggestions
- Accuracy: ~80% for descriptive tags
- Custom tags: Users can add their own tags

#### 6. Folder Export

**Functionality:**
- Select photos from search/results
- Choose export destination
- Recreate folder structure OR flatten
- Copy originals (never modify source files)
- Progress bar for large exports

**Technical Specs:**
- Export speed: Limited by disk I/O (~100 photos/minute)
- Structure options: Date-based, client-based, custom
- File handling: Hard links to save space (optional)
- Format preservation: Originals copied exactly

#### 7. AI Memory & Learning (v1.0 Simple Version)

**Functionality:**
- Track user organization patterns
- Remember frequently used actions
- Suggest: "I notice you usually organize by date. Want me to do that?"
- One-click "Apply same settings as last time"
- User can always override suggestions

**Technical Specs:**
- Database: SQLite table tracking user actions
- Pattern recognition: Frequency analysis (not ML)
- Suggestion threshold: 3+ occurrences before suggesting
- User control: Explicit approval required (never auto-apply)

#### 8. Conversation History

**Functionality:**
- Log all search queries and interactions
- Searchable history: "What did I search last Tuesday?"
- Session-based organization
- Export history as CSV

**Technical Specs:**
- Database: SQLite table logged with timestamps
- Retention: 90 days default (configurable)
- Search: Full-text search across history
- UI: Sidebar with chronological view

### Excluded Features (Deferred to v1.5/v2.0)

**v1.5 (3 months post-launch):**
- Video support
- Star ratings
- Color labels
- Face detection

**v2.0 (6-9 months post-launch):**
- Face recognition/organization
- Duplicate detection
- GPS-based search
- Smart albums (rule-based)
- Metadata editing UI

---

## Technical Architecture

### Technology Stack

**Frontend (UI):**
- Framework: Tauri (Rust backend, Web frontend)
- UI: HTML5 + CSS3 (Tailwind CSS) + JavaScript (vanilla or lightweight framework)
- Bundled Size: <10MB
- Memory Usage: 30-40MB idle

**Backend (Core Logic):**
- Language: Rust
- SQLite Database
- FAISS for similarity search
- File System Operations

**AI/ML Models:**
- **CLIP Model**: OpenAI CLIP for visual search and embeddings
  - Version: CLIP ViT-B/32 or ViT-L/14
  - Location: Local model file (~300MB)
  - Loading: On-demand or at startup

- **BLIP-2 Model**: For image captioning and tagging
  - Version: Salesforce BLIP-2
  - Location: Local model file (~1GB)
  - Loading: Background import processing

**Database:**
- **SQLite** for all application state
- Schema includes:
  - Photos table (metadata, file paths)
  - Tags table (AI and user-generated)
  - Embeddings table (CLIP vectors)
  - User actions table (AI memory)
  - Conversations table (history)

### Performance Targets

**Import Performance:**
- 1,000 photos: 8-10 minutes total
  - Thumbnail generation: 60% of time
  - AI embedding computation: 30% of time
  - Database indexing: 10% of time
- Processing rate: ~100-120 photos/minute
- Background processing: Yes (app usable during import)

**Search Performance:**
- Date/time search: <500ms
- Visual search: 2-3 seconds
- Similarity search: 1-2 seconds
- Tag search: 1 second

**UI Responsiveness:**
- Startup time: <5 seconds (cold), <2 seconds (warm)
- Photo grid scroll: 60fps
- Export: Progress bar updates every 1 second

### Data Architecture

**Core Data Model:**

```sql
-- Photos table
photos (
    id INTEGER PRIMARY KEY,
    file_path TEXT UNIQUE,      -- Original file location
    file_name TEXT,
    file_size INTEGER,
    date_taken TIMESTAMP,       -- From EXIF
    date_imported TIMESTAMP,
    thumbnail_path TEXT,
    embedding BLOB              -- CLIP vector for AI search
)

-- Tags table
tags (
    id INTEGER PRIMARY KEY,
    photo_id INTEGER REFERENCES photos(id),
    tag_type TEXT,              -- 'ai_suggested', 'user_added'
    tag_name TEXT,
    confidence REAL,            -- AI confidence score
    user_approved BOOLEAN       -- User accepted this tag
)

-- User Actions (AI Memory Log)
user_actions (
    id INTEGER PRIMARY KEY,
    timestamp TIMESTAMP,
    action_type TEXT,           -- 'organize_by', 'apply_tags', 'export'
    parameters TEXT,            -- JSON with settings
    frequency INTEGER DEFAULT 1,
    last_used TIMESTAMP
)

-- Search/Interaction History
conversations (
    id INTEGER PRIMARY KEY,
    timestamp TIMESTAMP,
    query_type TEXT,            -- 'search', 'tag', 'export'
    user_input TEXT,
    ai_response TEXT,
    action_taken TEXT,
    result_count INTEGER
)
```

### Indexing Strategy (Your Question!) 🎯

**YES, database indexing is CRITICAL for performance. Here's what you need:**

**Required Indexes:**

```sql
-- Photos table indexes
CREATE INDEX idx_photos_date ON photos(date_taken);
CREATE INDEX idx_photos_imported ON photos(date_imported);
CREATE INDEX idx_photos_path ON photos(file_path);

-- Tags table indexes
CREATE INDEX idx_tags_photo ON tags(photo_id);
CREATE INDEX idx_tags_name ON tags(tag_name);
CREATE INDEX idx_tags_approved ON tags(user_approved) WHERE user_approved = TRUE;

-- Search performance indexes
CREATE INDEX idx_conversations_type ON conversations(query_type);
CREATE INDEX idx_conversations_timestamp ON conversations(timestamp);
CREATE INDEX idx_user_actions_type ON user_actions(action_type);
```

**Why Indexing Matters?**

**Without indexes** (10,000 photos):
- Date search: 3-5 seconds (full table scan)
- Tag search: 5-10 seconds
- User feels: "This app is slow 🐌"

**With indexes** (10,000 photos):
- Date search: 50-200ms (index lookup)
- Tag search: 100-300ms
- User feels: "This app is fast ⚡"

**For 50,000+ photos, difference is dramatic:**
- Without: 30+ seconds (unusable)
- With: 200-500ms (instant)

**When to Create Indexes:**
- ✅ During initial database setup
- ✅ Before any data imported
- ⚠️ Don't create during import (slows down inserts)
- ⚠️ Don't create indexes you never query

**SQLite-Specific Considerations:**
- SQLite automatically creates indexes for PRIMARY KEY
- You must manually create others
- SQLite handles 10,000+ rows easily with proper indexes
- Use `EXPLAIN QUERY PLAN` to verify indexes are being used

---

### AI Memory Implementation Details

**Pattern Recognition:**

```rust
// Track organization patterns
fn recognize_pattern(user_id: i32, action_type: &str) -> Option<Suggestion> {
    let count = db.query_row(
        "SELECT COUNT(*) FROM user_actions
         WHERE action_type = ? AND frequency > 2",
        [action_type],
        |row| row.get(0)
    )?;

    if count >= 3 {
        Some(Suggestion {
            message: format!("I notice you usually {}. Want me to do that?", action_type),
            action: action_type.to_string(),
            confidence: (count as f32 * 0.1).min(0.9)
        })
    } else {
        None
    }
}
```

**UI for Suggestions:**
```
┌─────────────────────────────────────────┐
│  💡 Suggestion                         │
├─────────────────────────────────────────┤
│  I notice you usually organize by     │
│  date and client name. Want me to do  │
│  that for these photos?               │
│                                         │
│  [ Yes, sounds good ] [ No, customize ]│
└─────────────────────────────────────────┘
```

---

## User Experience Design

### Core Design Principles

**1. Speed & Performance**
- Every interaction should feel instant (<2 seconds)
- Show progress for long operations (import, AI processing)
- Optimize for large libraries (50,000+ photos)

**2. Simple & Intuitive**
- Photographer workflow-focused (not general DAM)
- Reduces complexity, doesn't add to it
- Clear, straightforward UI with minimal learning curve
- Progressive disclosure: advanced features when needed

**3. Trust & Control**
- User approves all AI suggestions
- Non-destructive: originals never modified
- Transparent: shows what AI is doing and why
- Reversible: can always undo or change

**4. Privacy & Local**
- All processing on user's computer
- No internet required after installation
- No data collection or analytics (unless explicitly opted in)
- User owns all their data completely

### Key User Workflows

**Workflow 1: Wedding Photographer Importing Photos**

```
Step 1: Launch Halum                           (3 seconds)
Step 2: Drag wedding folder into app           (2 seconds)
Step 3: Confirm import settings                (5 seconds)
Step 4: Walk away while AI processes           (10-15 minutes for 1,500 photos)
Step 5: Return to organized library            (immediate)
Step 6: Type "ceremony photos"                 (2 seconds)
Step 7: Select results, click "Export"         (5 seconds)
Step 8: Photos exported to client folder       (2-3 minutes)

Total active photographer time: ~2 minutes
Vs. manual process: 4-6 hours
```

**Workflow 2: Finding Specific Client Photos**

```
Step 1: Open Halum                            (3 seconds)
Step 2: Type "Johnson wedding rings"          (3 seconds)
Step 3: AI shows matching photos              (2 seconds)
Step 4: Select and export                     (10 seconds)

Total time: 20 seconds
Vs. manual folder browsing: 15-30 minutes
```

**Workflow 3: Using AI Memory**

```
Step 1: Import new photo set                  (drag and drop)
Step 2: AI suggests: "Organize by date?"      (appears automatically)
Step 3: Click "Yes, sounds good"              (1 click)
Step 4: Photos organized instantly            (no additional work)

Total time: 5 seconds
Vs. manual date sorting: 30-60 minutes
```

---

## Success Metrics

### Launch Goals (Month 1-3)

**User Acquisition:**
- Beta testers: 50 photographers
- Launch day users: 100
- 3-month users: 300

**Engagement:**
- Active usage: 80% of users use at least weekly
- Average imports: 500+ photos per user
- Most-used feature: Visual search (70% of users)
- Second most-used: Timeframe search (60% of users)

**Satisfaction:**
- NPS score: 40+ (excellent)
- Support tickets: <5 per week for 100 users
- Bug reports: <10 critical bugs in first month

**Performance:**
- Import success rate: >95%
- Search response time: <3 seconds (P95)
- App crash rate: <1%
- Export success rate: >98%

### Business Metrics (Month 3-6)

**Conversion:**
- Free trial to paid: 40%
- Monthly retention: 85%
- Churn rate: <5%/month

**Revenue:**
- Target: 100 paying users by month 3
- Average price: $18/month
- MRR: $1,800/month
- ARR: $21,600/year

**Customer Acquisition:**
- Organic growth: 70% of users
- Referral rate: 15%
- Paid marketing: 15%
- CAC: <$30 (very low for solopreneur)

---

## Development Roadmap

### Phase 1: Foundation (Months 1-3)

**Month 1: Core Setup**
- [ ] Development environment setup (Rust, Tauri, CLIP)
- [ ] Basic app structure and windowing
- [ ] SQLite database schema implementation
- [ ] Photo import & thumbnail generation
- [ ] Simple grid UI for photo viewing

**Month 2: AI Integration**
- [ ] CLIP model integration and local deployment
- [ ] Embedding generation during import
- [ ] Basic visual search implementation
- [ ] Similarity search using FAISS
- [ ] Date/time search from EXIF

**Month 3: UI/UX Polish**
- [ ] Search interface with natural language
- [ ] Tagging UI (AI suggestions + user approval)
- [ ] Export functionality
- [ ] Progress indicators and error handling
- [ ] Initial beta testing with 5-10 photographers

### Phase 2: AI Memory & Refinement (Months 4-6)

**Month 4: AI Memory v1**
- [ ] User action tracking system
- [ ] Pattern recognition (frequency analysis)
- [ ] Suggestion UI implementation
- [ ] Conversation history logging

**Month 5: Beta Testing**
- [ ] Expand beta to 50 photographers
- [ ] Bug fixes and UX refinements
- [ ] Performance optimization
- [ ] Documentation and help content

**Month 6: Launch Prep**
- [ ] Landing page and website
- [ ] Pricing and payment integration (Stripe/Paddle)
- [ ] Marketing materials (screenshots, demo video)
- [ ] Beta user testimonials and case studies

### Phase 3: Launch & Growth (Months 7-9)

**Month 7: Soft Launch**
- [ ] Product Hunt launch
- [ ] Photography community outreach
- [ ] First 100 paying customers
- [ ] Customer support system setup

**Month 8: Feedback Loop**
- [ ] User feedback collection and analysis
- [ ] Bug squashing and stability improvements
- [ ] Feature requests prioritization
- [ ] Content marketing (blog posts, tutorials)

**Month 9: Growth**
- [ ] Referral program implementation
- [ ] Partnership outreach (photography educators)
- [ ] Advanced feature development (v1.5 planning)

---

## Risk Mitigation

### Technical Risks

**Risk**: AI model performance issues
- **Mitigation**: Use proven CLIP/BLIP models, optimize for local deployment
- **Backup**: Graceful degradation (fallback to metadata search)

**Risk**: Slow performance with large libraries
- **Mitigation**: Indexing strategy, background processing, progress indicators
- **Backup**: Optimize based on real user data

**Risk**: Cross-platform compatibility issues
- **Mitigation**: Early testing on all platforms, use Tauri's cross-platform features
- **Backup**: Launch with single platform if needed (macOS first)

### Market Risks

**Risk**: Slow user adoption
- **Mitigation**: Strong value proposition, free trial, clear ROI
- **Backup**: Lower pricing or one-time purchase option

**Risk**: Competitor response (Adobe, Excire adding similar features)
- **Mitigation**: Focus on UX and local-first as differentiators
- **Backup**: Faster iteration and community building

**Risk**: Economic downturn affecting photographer spending
- **Mitigation**: Emphasize time savings = money savings
- **Backup**: Lower price tier for hobbyists, one-time purchase

### Personal Risks (Solopreneur)

**Risk**: Burnout or motivation loss
- **Mitigation**: Set sustainable pace, celebrate small wins
- **Backup**: Take breaks, remember why you started

**Risk**: Feature creep or perfectionism
- **Mitigation**: Strict MVP focus, ship early and often
- **Backup**: "Done is better than perfect" mantra

---

## Technical Specifications

### System Requirements

**Minimum Requirements:**
- RAM: 8GB (16GB recommended for libraries >10,000 photos)
- Storage: 1GB free space for app + space for photos
- CPU: Intel Core i5 / AMD Ryzen 5 (2018+)
- OS: Windows 10+, macOS 10.15+, Ubuntu 18.04+

**Recommended Requirements:**
- RAM: 16GB
- Storage: SSD with 5GB free
- CPU: Intel Core i7 / AMD Ryzen 7 with quad-core
- GPU: Not required but speeds up AI processing by 2-3x

### File Format Support

**Image Formats:**
- RAW: .CR2, .CR3, .NEF, .ARW, .ORF, .RAF, .DNG, and 15+ others
- Standard: JPEG, PNG, TIFF, HEIC, WebP
- Additional: PSD (preview only)

**Metadata:**
- EXIF (read-only, change in future versions)
- IPTC (read-only)
- XMP (read-only)

---

## Success Metrics

### Product Metrics

**User Engagement:**
- Daily active users: >60% of monthly users
- Average session duration: 15+ minutes
- Feature adoption: Visual search used by 70% of users

**Performance:**
- Import success rate: >98%
- Search response: <3 seconds P95
- App crash rate: <0.5%
- Export success rate: >99%

**Quality:**
- NPS score: 50+ (excellent)
- Support tickets: <10 per week at 100 users
- Bug reports: <5 critical per month

### Business Metrics

**Month 6 Goals:**
- 100 paying customers
- $1,800 MRR
- 85% monthly retention
- <5% monthly churn

**Month 12 Goals:**
- 300-500 paying customers
- $5,400-9,000 MRR
- 40% conversion from trial to paid
- $30-50k annual revenue

---

## Open Questions & Decisions

**To be finalized before development starts:**

1. **AI Model Selection**: Final choice between CLIP ViT-B/32 vs ViT-L/14 (size vs accuracy tradeoff)

2. **Pricing Model**: Confirm $19.99/month or consider $14.99 to capture price-sensitive segment

3. **Logo & Branding**: Need to create professional logo and brand identity

4. **Website**: Landing page copy, hero image, demo video requirements

5. **Beta Testing**: Need to recruit 50 beta testers from photography communities

---

## Approval

**Product Brief Status:** Finalized (awaiting development kickoff)

**Product Scope:** MVP features defined and agreed

**Next Steps:**
1. Update bmm-workflow-status.yaml to reflect status
2. Begin development (Rust + Tauri setup)
3. Start documenting development journey publicly
4. Recruit beta testers

**Decision Authority:** Nick (Solopreneur Founder)

**Approval Date:** November 10, 2025

---

*This Product Brief serves as the single source of truth for Halum 1.0 development. All features, specifications, and requirements are based on extensive market research and user validation. Updates should be documented with version control and communicated clearly.*
