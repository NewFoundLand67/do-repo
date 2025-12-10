---
description: Comprehensive testing workflow for all components working together
---

# Full Integration Testing Workflow

This workflow tests that all parts of Halum work together correctly as a complete system.

## Test Layers

### Layer 1: Service Startup ✓
Verify all services start correctly and can communicate.

**Steps:**
1. Start the application: `npm run dev`
2. Wait 10 seconds for all services to initialize

**Checks:**
- [ ] Vite dev server running on port 5173
- [ ] Electron window opens
- [ ] AI service starts (check logs for "Model loaded successfully")
- [ ] No errors in console

**Expected logs:**
```
[AIService] Starting Python service...
[AIService] Python service started with PID: XXXXX
[AIService] Service is healthy - Models: true, Device: cpu/cuda
```

---

### Layer 2: UI Rendering ✓
Verify all UI components display correctly.

**Steps:**
1. Observe the application window

**Checks:**
- [ ] Sidebar visible on left with logo
- [ ] Navigation items present (History, Tagging, Library, etc.)
- [ ] Theme toggle button visible in sidebar footer
- [ ] Hero section visible with drop zone
- [ ] Placeholder text animating in input field
- [ ] "Organize Files" button visible

**Test theme switching:**
- [ ] Click theme toggle
- [ ] All components update colors immediately
- [ ] Logo switches between dark/light versions

---

### Layer 3: IPC Communication ✓
Verify renderer ↔ main process communication.

**Steps:**
1. Open DevTools Console (Ctrl+Shift+I)
2. Run test commands:
   ```javascript
   // Test database IPC
   await window.ipcRenderer.invoke('db:get-conversations')
   // Should return array (may be empty)
   
   // Test import IPC (without actual import)
   await window.ipcRenderer.invoke('import:get-progress')
   // Should return null (no import in progress)
   ```

**Checks:**
- [ ] `window.ipcRenderer` is defined
- [ ] IPC calls return expected responses
- [ ] No "invoke is not defined" errors

---

### Layer 4: Database Integration ✓
Verify database operations work.

**Test conversation creation:**
1. In DevTools Console:
   ```javascript
   const convId = await window.ipcRenderer.invoke('db:create-conversation', 'Test Conversation');
   console.log('Created conversation:', convId);
   
   const convs = await window.ipcRenderer.invoke('db:get-conversations');
   console.log('All conversations:', convs);
   ```

**Checks:**
- [ ] Conversation created with valid ID
- [ ] Conversation appears in list
- [ ] Sidebar "History" dropdown shows new conversation

**Test message storage:**
```javascript
await window.ipcRenderer.invoke('db:add-message', convId, 'user', 'Test message');
const messages = await window.ipcRenderer.invoke('db:get-messages', convId);
console.log('Messages:', messages);
```

**Checks:**
- [ ] Message added successfully
- [ ] Message retrieval works
- [ ] Timestamps are correct

---

### Layer 5: AI Service Integration ✓
Verify Electron can communicate with Python AI service.

**Steps:**
1. Open browser to `http://127.0.0.1:8000/status`
2. Verify JSON response:
   ```json
   {
     "status": "healthy",
     "models_loaded": true,
     "device": "cuda" or "cpu"
   }
   ```

**Test from Electron (Console):**
```javascript
// This simulates what ImportService does internally
fetch('http://127.0.0.1:8000/status')
  .then(r => r.json())
  .then(data => console.log('AI Service Status:', data));
```

**Checks:**
- [ ] AI service responds to HTTP requests
- [ ] Models are loaded
- [ ] Device is detected correctly

---

### Layer 6: End-to-End Photo Import ✓
The full workflow from UI to database.

**Prerequisites:**
- Prepare test folder with 10-20 sample photos
- Ensure photos are JPG, PNG, or WebP

**Steps:**

1. **Initiate Import**
   - Drag test folder onto drop zone
   - Drop folder
   
2. **Observe UI States**
   - [ ] Drop zone highlights on drag over
   - [ ] Button shows "Processing..." with spinner
   - [ ] Button shows "Success!" with checkmark after ~30 seconds
   - [ ] Success message disappears after 3 seconds

3. **Check Console Logs**
   Expected logs in order:
   ```
   window.ipcRenderer: Object { ... }
   📁 Found X photos
   🚀 Starting Phase 1: Fast Pass
   ✅ Phase 1 complete - Ready to chat!
   ```

4. **Verify Database**
   ```powershell
   .\check-database.ps1
   ```
   - [ ] Total photos matches imported count
   - [ ] All photos have embeddings
   - [ ] analysis_phase is 1

5. **Inspect Database Directly (Optional)**
   ```powershell
   sqlite3 "$env:APPDATA\halum-1-0\halum.db" "SELECT COUNT(*) FROM photos;"
   ```

---

### Layer 7: Progress Tracking (Partial) ⚠️
Import progress is tracked but not yet displayed in UI.

**Steps:**
1. During an import, run in console:
   ```javascript
   const progress = await window.ipcRenderer.invoke('import:get-progress');
   console.log('Progress:', progress);
   ```

**Expected output:**
```javascript
{
  phase: 1,
  current: 15,
  total: 100,
  status: "Analyzing photos...",
  estimated_time_remaining: 45
}
```

**Checks:**
- [ ] Progress object returned
- [ ] Current increases over time
- [ ] Estimated time decreases

**Note:** UI doesn't show this yet - future feature.

---

### Layer 8: Error Handling ✓
Test system behavior with invalid inputs.

**Test 1: Import non-existent folder**
```javascript
await window.ipcRenderer.invoke('import:start', 'C:\\Invalid\\Path');
// Should return { success: false, message: "..." }
```

**Test 2: Import empty folder**
- Create empty folder, drag into app
- [ ] Import completes immediately
- [ ] Shows success (0 photos imported)

**Test 3: AI service offline**
1. Stop AI service manually
2. Try import
3. [ ] Should fail gracefully with error message

---

## Performance Benchmarks

### Small Dataset (10 photos)
- **Import time**: < 5 seconds
- **Memory usage**: < 500MB
- **UI responsiveness**: No lag

### Medium Dataset (100 photos)
- **Import time**: < 30 seconds
- **Memory usage**: < 1GB
- **UI responsiveness**: Remains interactive

### Large Dataset (1000 photos)
- **Import time**: < 5 minutes (Phase 1)
- **Memory usage**: < 2GB
- **UI responsiveness**: Background processing doesn't block UI

---

## Regression Testing Checklist

Run this checklist after any major code change:

### Basic Functionality
- [ ] App starts without errors
- [ ] UI renders correctly
- [ ] Theme switching works
- [ ] Sidebar navigation clickable

### Data Operations
- [ ] Can create conversation
- [ ] Conversations appear in sidebar
- [ ] Can add messages to conversation
- [ ] Messages persist after restart

### Import Workflow
- [ ] Can import small folder (10 photos)
- [ ] All photos added to database
- [ ] All embeddings generated
- [ ] No memory leaks
- [ ] Can import again without errors

### AI Service
- [ ] Service starts automatically
- [ ] Health check passes
- [ ] Batch analysis works
- [ ] Service restarts if crashed

---

## Common Integration Issues

### Issue: IPC not working
**Symptoms:** `invoke is not defined` errors
**Solution:** 
- Check preload script is loaded
- Verify `contextBridge` is exposing IPC
- Check `nodeIntegration` is false

### Issue: AI service not responding
**Symptoms:** Import hangs, no embeddings
**Solution:**
- Check port 8000 is not in use
- Verify Python venv is activated
- Check model files downloaded

### Issue: Database locked
**Symptoms:** "database is locked" errors
**Solution:**
- Close all SQLite connections
- Ensure only one app instance running
- Restart application

### Issue: Import doesn't start
**Symptoms:** No logs after dropping folder
**Solution:**
- Check file permissions
- Verify folder contains supported image formats
- Look for errors in main process logs

---

## Success Criteria

All layers pass if:
- ✅ All services start successfully
- ✅ UI renders without errors
- ✅ IPC communication works bidirectionally
- ✅ Database operations succeed
- ✅ AI service responds correctly
- ✅ End-to-end import completes
- ✅ Data persists after restart
- ✅ No memory leaks detected
- ✅ Performance benchmarks met

---

## Continuous Testing

**Daily:**
- Run manual import test with sample photos
- Check console for warnings/errors

**Weekly:**
- Full regression checklist
- Performance benchmark tests
- Database cleanup and verification

**Before Release:**
- Complete integration test suite
- Large dataset stress test
- Cross-platform verification (if applicable)
