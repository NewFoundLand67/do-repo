---
description: Manual testing workflow for photo import feature
---

# Test Photo Import Workflow

## Prerequisites
- [ ] Application running via `npm run dev`
- [ ] AI service running (automatically started by Electron)
- [ ] Test folder prepared with 10-20 sample photos (JPG, PNG, etc.)

## Test Steps

### 1. Visual Test - Drag & Drop Interface
1. Open the Halum application
2. Observe the hero section with drop zone
3. Drag a folder containing photos over the drop zone
4. **Expected**: Drop zone highlights with blue border and background
5. Release the folder
6. **Expected**: 
   - Button shows "Processing..." with spinner
   - After completion, button shows "Success!" with checkmark
   - Success state persists for 3 seconds

### 2. Database Verification
1. Wait for import to complete
2. Open PowerShell in project directory
3. Run database check:
   ```powershell
   .\check-database.ps1
   ```
4. **Expected Output**:
   - `Total photos: <number matching imported count>`
   - `Photos with embeddings: <same number>`
   - `Total conversations: 0` (unless you've created some)

### 3. Console Log Verification
1. Open Developer Tools (Ctrl+Shift+I or Cmd+Option+I)
2. Go to Console tab
3. Look for import logs:
   ```
   window.ipcRenderer: Object { invoke: function, ... }
   📁 Found X photos
   🚀 Starting Phase 1: Fast Pass
   ✅ Phase 1 complete - Ready to chat!
   ```
4. **Expected**: No red error messages

### 4. AI Service Health Check
1. Open browser and navigate to `http://127.0.0.1:8000/status`
2. **Expected JSON response**:
   ```json
   {
     "status": "healthy",
     "models_loaded": true,
     "device": "cuda" // or "cpu" if no GPU
   }
   ```

## Edge Cases to Test

### Test with Empty Folder
1. Create an empty folder
2. Drag into drop zone
3. **Expected**: Import completes quickly with 0 photos

### Test with Mixed Files
1. Create folder with photos + text files + videos
2. Drag into drop zone
3. **Expected**: Only supported image formats imported

### Test with Nested Folders
1. Create folder structure: `Parent/Child1/photos`, `Parent/Child2/photos`
2. Drag parent folder
3. **Expected**: All photos from all subdirectories imported

## Common Issues

### Issue: "require is not defined" error
**Solution**: Ensure preload script is correctly configured in `electron/main.ts`

### Issue: No success message appears
**Solution**: Check console for IPC errors, verify AI service is running

### Issue: Database not updated
**Solution**: Check file permissions, verify `userData` path is writable

## Success Criteria
- [ ] Drop zone interaction works smoothly
- [ ] Processing state shows during import
- [ ] Success message displays after completion
- [ ] Database contains all imported photos
- [ ] Embeddings are stored (not null)
- [ ] No console errors
- [ ] AI service remains healthy
