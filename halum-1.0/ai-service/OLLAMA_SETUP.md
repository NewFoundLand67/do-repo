# Setting Up Conversational AI with Ollama + Moondream 2

## Overview

Halum uses **Moondream 2** as its vision-language model for intent classification and photo understanding. Moondream 2 is a fast, efficient 1.8B parameter model optimized for visual tasks.

### Why Moondream 2?

| Feature | Moondream 2 | Previous (Llama 3.2) |
|---------|-------------|----------------------|
| Model Size | ~1.7GB | ~22GB |
| RAM Required | 4-8GB | 16GB+ |
| Inference Speed | 0.3-0.8s | 2-5s |
| Download Time | ~5 min | ~30 min |
| OCR Quality | Excellent | Moderate |
| JSON Output | Native | Requires prompting |

## Prerequisites

### 1. Install Ollama

**Windows:**
1. Download Ollama from: https://ollama.com/download
2. Run the installer
3. Verify installation:
   ```powershell
   ollama --version
   ```

**Alternative (if Ollama installer doesn't work):**
- Use Docker: `docker pull ollama/ollama`

### 2. Pull the Moondream Model

After installing Ollama, pull the Moondream model:

```powershell
ollama pull moondream
```

**Alternative models** (if you want to try different ones):
- `ollama pull moondream` - **Recommended** (fast, efficient, vision-optimized)
- `ollama pull qwen2.5-vl:3b` - Higher quality, larger size
- `ollama pull smolvlm` - Ultra-lightweight option

### 3. Verify Ollama is Running

```powershell
ollama list
```

You should see `moondream:latest` in the list.

## Update Python Dependencies

Navigate to the `ai-service` directory and update dependencies:

```powershell
cd ai-service
.\venv\Scripts\activate
pip install -r requirements.txt
```

This will install the `ollama` Python package.

## Test the AI Service

1. Start the AI service:
   ```powershell
   cd ai-service
   .\venv\Scripts\activate
   python ai-service.py
   ```

2. In another terminal, test the chat endpoint:
   ```powershell
   curl -X POST http://127.0.0.1:8002/chat `
     -H "Content-Type: application/json" `
     -d '{
       "messages": [{"role": "user", "content": "Show me beach photos"}],
       "photo_count": 100
     }'
   ```

## How It Works

### Conversational Flow

1. **User Input** → Frontend (`ChatInterface.tsx`)
2. **Context Gathering** → `PhotoGalleryView.tsx` adds current photo IDs
3. **IPC Call** → `ChatService.ts` receives message + context
4. **LLM Processing** → `ai-service.py` calls Ollama/Moondream for intent classification
5. **Action Execution**:
   - **Search**: Encode query → CLIP embedding → Database search
   - **Filter**: Same as search but limited to current photo IDs
   - **Answer**: Return conversational response (no search)
   - **Clarify**: Ask user for more info

### Intent Classification

Moondream classifies user intent into:

- **SEARCH**: "Show me outdoor photos" → Global search
- **FILTER**: "Only the red ones" → Filter current view
- **ANSWER**: "How many photos?" → Conversational response
- **CLARIFY**: Unclear input → Ask for clarification

### Example Conversations

**Scenario 1: New Search**
```
User: "Show me beach photos"
AI: Intent=SEARCH → Searches entire library
Result: 15 beach photos displayed
```

**Scenario 2: Refinement**
```
User: "Only the ones with blue sky"
AI: Intent=FILTER → Filters current 15 photos
Result: 8 photos with blue sky
```

**Scenario 3: Question**
```
User: "How many photos do I have?"
AI: Intent=ANSWER → No search
Result: "You have 100 photos in your library."
```

## Troubleshooting

### Ollama Not Found
- Make sure Ollama is installed and in your PATH
- Try running `ollama serve` manually

### Model Not Loaded
- Pull the model: `ollama pull moondream`
- Check available models: `ollama list`

### Slow Responses
- First request is always slow (model loading into memory)
- Subsequent requests should be very fast (0.3-0.8s with Moondream)
- Ensure no other heavy processes are using GPU/RAM

### Python Package Issues
- Reinstall: `pip install --upgrade ollama`
- Check version: `pip show ollama`

## Performance Notes (Moondream 2)

- **First message**: ~2-4 seconds (model loading)
- **Subsequent messages**: ~0.3-0.8 seconds
- **GPU acceleration**: Ollama will use GPU if available
- **Memory usage**: ~4-6GB RAM (vs 16GB+ for Llama 3.2)
- **Disk space**: ~1.7GB (vs 22GB for Llama 3.2)

## Migrating from Llama 3.2

If you previously had Llama 3.2 installed, you can optionally remove it to free up ~20GB:

```powershell
# List all models
ollama list

# Remove old model (optional - keeps disk space)
ollama rm llama3.2:latest

# Verify Moondream is installed
ollama list
```

## Port Configuration

| Service | Port | Purpose |
|---------|------|---------|
| AI Service | 8002 | CLIP embeddings + Moondream chat |
| Backend API | 8001 | Health checks |
| Ollama | 11434 | LLM inference (managed by Ollama) |

## Next Steps

Once everything is working:
1. Test the full flow in the Electron app
2. Try different conversation patterns
3. Adjust the system prompt in `ai-service.py` if needed
4. Consider fine-tuning the intent classification
