---
description: Verify database state and photo import results
---

# Verify Database State

## Quick Check

### Using PowerShell Script
```powershell
.\check-database.ps1
```

This script queries the database and shows:
- Total number of photos
- Photos with embeddings
- Total conversations
- Recent messages

## Manual Database Inspection

### Option 1: Using SQLite CLI

1. **Install SQLite** (if not already installed):
   ```powershell
   winget install SQLite.SQLite
   ```

2. **Locate database file**:
   - Path: `%APPDATA%\halum-1-0\halum.db`
   - Full path example: `C:\Users\YourName\AppData\Roaming\halum-1-0\halum.db`

3. **Open database**:
   ```powershell
   sqlite3 "$env:APPDATA\halum-1-0\halum.db"
   ```

4. **Run queries**:
   ```sql
   -- Show all tables
   .tables
   
   -- Count photos
   SELECT COUNT(*) FROM photos;
   
   -- Show recent photos
   SELECT id, filename, analysis_phase, created_at 
   FROM photos 
   ORDER BY created_at DESC 
   LIMIT 10;
   
   -- Check embeddings (should not be null)
   SELECT id, filename, 
          CASE WHEN embedding IS NULL THEN 'NO' ELSE 'YES' END as has_embedding
   FROM photos
   LIMIT 10;
   
   -- Show conversations
   SELECT * FROM conversations;
   
   -- Show messages for a conversation
   SELECT * FROM messages WHERE conversation_id = 1;
   ```

### Option 2: Using DB Browser for SQLite (GUI)

1. **Download**: https://sqlitebrowser.org/dl/
2. **Open**: `%APPDATA%\halum-1-0\halum.db`
3. **Browse Data** tab to view tables
4. **Execute SQL** tab to run custom queries

## Verification Checklist

After importing photos, verify:

- [ ] **Photos table populated**
  ```sql
  SELECT COUNT(*) as total FROM photos;
  ```
  Should match number of imported photos

- [ ] **All photos have embeddings**
  ```sql
  SELECT COUNT(*) as with_embedding 
  FROM photos 
  WHERE embedding IS NOT NULL;
  ```
  Should equal total photo count

- [ ] **Embeddings are correct size**
  ```sql
  SELECT LENGTH(embedding) as embedding_bytes 
  FROM photos 
  WHERE embedding IS NOT NULL 
  LIMIT 1;
  ```
  Should be `2048` bytes (512 floats × 4 bytes/float for CLIP ViT-B/32)

- [ ] **Analysis phase is set**
  ```sql
  SELECT analysis_phase, COUNT(*) as count 
  FROM photos 
  GROUP BY analysis_phase;
  ```
  Phase 1 = CLIP embeddings complete

- [ ] **File paths are valid**
  ```sql
  SELECT file_path FROM photos LIMIT 5;
  ```
  Paths should point to actual image files

## Test Data Queries

### Find photos without embeddings (indicates import issue)
```sql
SELECT id, filename, created_at 
FROM photos 
WHERE embedding IS NULL;
```

### Get photo statistics
```sql
SELECT 
  COUNT(*) as total_photos,
  COUNT(embedding) as photos_with_embeddings,
  COUNT(caption) as photos_with_captions,
  MIN(created_at) as first_import,
  MAX(created_at) as last_import
FROM photos;
```

### Check conversation activity
```sql
SELECT 
  c.id,
  c.title,
  COUNT(m.id) as message_count,
  c.updated_at
FROM conversations c
LEFT JOIN messages m ON c.id = m.conversation_id
GROUP BY c.id;
```

## Troubleshooting

### Database file not found
- Ensure app has run at least once
- Check `app.getPath('userData')` is pointing to correct location
- On Windows, should be: `C:\Users\<username>\AppData\Roaming\halum-1-0`

### No photos in database
- Verify import workflow completed
- Check console logs for errors
- Ensure folder path was valid
- Verify AI service was running

### Embeddings are NULL
- AI service may not be running
- Check network errors in Electron console
- Verify `http://127.0.0.1:8000/status` is accessible
- Review ImportService logs

### Wrong embedding size
- Model may not be CLIP ViT-B/32
- Check AI service startup logs
- Verify model loaded correctly

## Advanced: Query Embeddings

### Convert binary to array (for debugging)
```sql
-- This won't display properly, but verifies data exists
SELECT id, filename, HEX(SUBSTR(embedding, 1, 16)) as embedding_hex_sample
FROM photos 
WHERE embedding IS NOT NULL
LIMIT 3;
```

### Export photo metadata to CSV
```powershell
sqlite3 "$env:APPDATA\halum-1-0\halum.db" -csv -header "SELECT id, filename, file_path, created_at FROM photos;" > photos_export.csv
```

## Reset Database (for testing)

**⚠️ WARNING: This deletes all data!**

```powershell
# Close the Electron app first!
Remove-Item "$env:APPDATA\halum-1-0\halum.db"
# Restart app to recreate database
```

## Success Criteria

Database is healthy if:
- ✅ Total photos match imported count
- ✅ All photos have non-null embeddings
- ✅ Embedding size is 2048 bytes
- ✅ analysis_phase is 1 or 2
- ✅ Timestamps are recent
- ✅ No duplicate file_path entries
