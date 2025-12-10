"""
Halum AI Service - Local AI-powered photo analysis with conversational AI
FastAPI service for photo embedding, captioning, and natural language conversation

AI Model: Llama 3.2 (via Ollama)
- 3B parameters, excellent text understanding
- Reliable JSON structured output
- Strong intent classification for photo search queries
- CLIP handles semantic image search (no vision model needed)
"""

from fastapi import FastAPI, File, UploadFile, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel
from typing import List, Optional, Literal
from contextlib import asynccontextmanager
import torch
import clip
from PIL import Image
import io
import numpy as np
from pathlib import Path
import ollama
import json
import re
import os

# RAW file support
RAW_EXTENSIONS = {'.arw', '.cr2', '.cr3', '.nef', '.nrw', '.dng', '.orf', '.pef', '.raf', '.rw2', '.rwl', '.srw', '.x3f', '.3fr', '.erf', '.kdc', '.dcr', '.raw', '.srf', '.sr2'}

# Try to import rawpy for RAW file support
try:
    import rawpy
    HAS_RAWPY = True
    print("[OK] rawpy loaded - RAW file support enabled")
except ImportError:
    HAS_RAWPY = False
    print("[WARN] rawpy not installed - RAW files will be skipped")

# Try to import pillow_heif for HEIC support
try:
    import pillow_heif
    pillow_heif.register_heif_opener()
    HAS_HEIF = True
    print("[OK] pillow_heif loaded - HEIC file support enabled")
except ImportError:
    HAS_HEIF = False
    print("[WARN] pillow_heif not installed - HEIC files may not work")

# Global model storage
models = {
    "clip": None,
    "clip_preprocess": None,
    "device": None,
    # Single model architecture: Llama 3.2 for intent classification + CLIP for search
    "chat_model": "llama3.2:3b",  # Text LLM for intent classification (3b for better understanding)
}

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load models on startup, cleanup on shutdown"""
    global models
    
    # Determine device (GPU if available, else CPU)
    device = "cuda" if torch.cuda.is_available() else "cpu"
    models["device"] = device
    
    print(f"[*] Loading models on device: {device}")
    
    try:
        # Load CLIP model
        clip_model, clip_preprocess = clip.load("ViT-B/32", device=device)
        models["clip"] = clip_model
        models["clip_preprocess"] = clip_preprocess
        
        print("[OK] CLIP model loaded successfully")
        
        # Check Ollama availability and models
        try:
            ollama.list()
            print("[OK] Ollama is available")

            # Check chat model (Llama 3.2 for intent classification)
            try:
                ollama.show(models["chat_model"])
                print(f"[OK] Chat model {models['chat_model']} is ready")
            except:
                print(f"[*] Pulling {models['chat_model']}...")
                ollama.pull(models["chat_model"])
                print(f"[OK] Chat model {models['chat_model']} pulled successfully")

        except Exception as e:
            print(f"[WARN] Ollama not available: {e}")
            print("[WARN] Conversational AI will be limited")
        
    except Exception as e:
        print(f"[ERROR] Error loading models: {e}")
        raise
    
    yield
    
    # Cleanup on shutdown
    print("[*] Shutting down AI service...")

# Initialize FastAPI app with lifespan
app = FastAPI(title="Halum AI Service", version="2.0.0", lifespan=lifespan)

# CORS middleware for Electron app
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def load_image(img_path: str) -> Image.Image:
    """
    Load an image from path, supporting RAW files, HEIC, and standard formats.
    Returns a PIL Image in RGB mode.
    """
    ext = os.path.splitext(img_path)[1].lower()

    # Handle RAW files
    if ext in RAW_EXTENSIONS:
        if not HAS_RAWPY:
            raise ValueError(f"RAW file support requires rawpy: {img_path}")

        with rawpy.imread(img_path) as raw:
            # Process RAW to RGB array
            rgb = raw.postprocess(
                use_camera_wb=True,
                half_size=True,  # Faster processing, still good quality for CLIP
                no_auto_bright=False,
                output_bps=8
            )
            img = Image.fromarray(rgb)
    else:
        # Standard image formats (including HEIC if pillow_heif is installed)
        img = Image.open(img_path)

    # Convert to RGB if needed
    if img.mode != 'RGB':
        img = img.convert('RGB')

    return img

# Request/Response Models
class AnalysisResult(BaseModel):
    photo_id: Optional[str] = None
    embedding: List[float]
    caption: Optional[str] = None
    tags: List[str] = []
    confidence: float

class BatchAnalysisRequest(BaseModel):
    photo_paths: List[str]

class HealthResponse(BaseModel):
    status: str
    models_loaded: bool
    device: str
    ollama_available: bool
    chat_model: str

class TextEncodeRequest(BaseModel):
    query: str

class ChatMessage(BaseModel):
    role: Literal["user", "assistant", "system"]
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    current_photo_ids: Optional[List[int]] = None
    photo_count: Optional[int] = None

class ChatIntent(BaseModel):
    intent: Literal["search", "filter", "answer", "clarify"]
    query: Optional[str] = None
    response: str
    confidence: float

class ChatResponse(BaseModel):
    intent: ChatIntent
    should_search: bool
    search_query: Optional[str] = None
    filter_current: bool

# Health check endpoint
@app.get("/status", response_model=HealthResponse)
async def health_check():
    """Check service health and model status"""
    ollama_available = False
    try:
        ollama.list()
        ollama_available = True
    except:
        pass
    
    return HealthResponse(
        status="healthy" if models["clip"] is not None else "initializing",
        models_loaded=models["clip"] is not None,
        device=models["device"] or "unknown",
        ollama_available=ollama_available,
        chat_model=models["chat_model"]
    )

# Conversational AI endpoint
@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Process conversational input and determine intent
    Returns: intent classification and action to take
    """
    
    try:
        # Build system prompt for intent classification
        system_prompt = """You are Halum AI, a photo organization assistant. Your job is to understand user intent and classify it.

Intent Types:
- SEARCH: User wants to find photos globally (e.g., "show me beaches", "find photos of my dog", "I want sunset pictures", "looking for images with cars")
- FILTER: User wants to refine current results (e.g., "only the red ones", "just the outdoor photos")
- ANSWER: User is asking a question about their photos (e.g., "how many photos?", "when was this taken?")
- CLARIFY: User input is unclear, ask for clarification

IMPORTANT: Most queries are SEARCH queries. Be very liberal in classifying as SEARCH. Users may use various phrasings:
- Direct: "show me X", "find X", "search for X"
- Indirect: "I want X", "looking for X", "I need X", "can you get X"
- Descriptive: "photos of X", "pictures with X", "images containing X"
- Conversational: "do you have X", "are there any X", "let me see X"

Context:
"""
        
        if request.current_photo_ids and len(request.current_photo_ids) > 0:
            system_prompt += f"- User is currently viewing {len(request.current_photo_ids)} photos\n"
        else:
            system_prompt += "- User is not viewing any photos yet\n"
        
        if request.photo_count:
            system_prompt += f"- Total photos in library: {request.photo_count}\n"
        
        system_prompt += """
Respond in JSON format:
{
  "intent": "search|filter|answer|clarify",
  "query": "simplified search query if intent is search or filter, null otherwise",
  "response": "natural language response to user",
  "confidence": 0.0-1.0
}

Examples:
User: "Show me beach photos"
{"intent": "search", "query": "beach photos", "response": "I'll search for beach photos in your library.", "confidence": 0.95}

User: "I want pictures of sunsets"
{"intent": "search", "query": "sunsets", "response": "Searching for sunset photos.", "confidence": 0.9}

User: "Looking for images with dogs playing"
{"intent": "search", "query": "dogs playing", "response": "I'll find photos with dogs playing.", "confidence": 0.9}

User: "Can you help me find my vacation photos?"
{"intent": "search", "query": "vacation", "response": "I'll search for vacation photos.", "confidence": 0.85}

User: "Do you have any photos of cars?"
{"intent": "search", "query": "cars", "response": "Searching for car photos.", "confidence": 0.9}

User (viewing 20 photos): "Only the ones with blue sky"
{"intent": "filter", "query": "blue sky", "response": "I'll filter these photos to show only ones with blue sky.", "confidence": 0.9}

User: "How many photos do I have?"
{"intent": "answer", "query": null, "response": "You have X photos in your library.", "confidence": 1.0}

REMEMBER: When in doubt, classify as SEARCH. Extract the key visual concept from the user's message as the query.
"""
        
        # Prepare messages for Ollama
        ollama_messages = [{"role": "system", "content": system_prompt}]

        # Add conversation history
        for msg in request.messages:
            ollama_messages.append({
                "role": msg.role,
                "content": msg.content
            })

        # Call Ollama with Llama 3.2 for intent classification
        try:
            response = ollama.chat(
                model=models["chat_model"],  # llama3.2:3b
                messages=ollama_messages,
                format="json",  # Llama 3.2 supports JSON format
                options={
                    "num_ctx": 2048,      # Reduced context window for speed
                    "num_predict": 200,   # Limit output tokens (JSON response is small)
                    "temperature": 0.1,   # Lower = faster, more deterministic
                }
            )
        except Exception as json_err:
            # Fallback: call without format parameter if JSON not supported
            print(f"[INFO] JSON format not supported, using plain text: {json_err}")
            response = ollama.chat(
                model=models["chat_model"],
                messages=ollama_messages,
                options={
                    "num_ctx": 2048,
                    "num_predict": 200,
                    "temperature": 0.1,
                }
            )

        # Parse response - handle both JSON and plain text responses
        response_content = response['message']['content']

        # Try to extract JSON from response
        try:
            # First try direct JSON parse
            intent_data = json.loads(response_content)
        except json.JSONDecodeError:
            # Try to find JSON in the response (model might add extra text)
            json_match = re.search(r'\{[^{}]*"intent"[^{}]*\}', response_content, re.DOTALL)
            if json_match:
                try:
                    intent_data = json.loads(json_match.group())
                except json.JSONDecodeError:
                    intent_data = None
            else:
                intent_data = None

        # If we couldn't parse JSON, use heuristic fallback
        if intent_data is None:
            print(f"[WARN] Could not parse JSON from response: {response_content[:200]}")
            user_message = request.messages[-1].content.lower() if request.messages else ""
            intent_data = {
                "intent": "search",
                "query": user_message,
                "response": f"Searching for: {user_message}",
                "confidence": 0.6
            }
        
        # Create intent object
        intent = ChatIntent(
            intent=intent_data.get("intent", "clarify"),
            query=intent_data.get("query"),
            response=intent_data.get("response", "I'm not sure I understand. Could you rephrase that?"),
            confidence=intent_data.get("confidence", 0.5)
        )
        
        # Determine actions
        should_search = intent.intent in ["search", "filter"]
        filter_current = intent.intent == "filter" and request.current_photo_ids is not None
        
        # Replace photo count placeholder
        if request.photo_count and "X photos" in intent.response:
            intent.response = intent.response.replace("X photos", f"{request.photo_count} photos")
        
        return ChatResponse(
            intent=intent,
            should_search=should_search,
            search_query=intent.query if should_search else None,
            filter_current=filter_current
        )
        
    except Exception as e:
        import traceback
        print(f"[ERROR] Chat processing failed: {e}")
        print(f"[ERROR] Traceback: {traceback.format_exc()}")
        # Fallback to simple keyword matching
        user_message = request.messages[-1].content.lower() if request.messages else ""
        
        # Enhanced heuristics - more permissive
        # Check for filter keywords first (more specific)
        if any(word in user_message for word in ["only", "just", "filter", "refine"]) and request.current_photo_ids:
            intent_type = "filter"
            query = user_message
            response = f"I'll filter the current photos for: {user_message}"
        # Check for question keywords
        elif any(word in user_message for word in ["how many", "count", "total", "when", "where", "what time"]):
            intent_type = "answer"
            query = None
            response = "I'm having trouble processing that question. Could you try rephrasing?"
        # Default to search for most queries (very permissive)
        else:
            intent_type = "search"
            query = user_message
            response = f"I'll search for: {user_message}"
        
        return ChatResponse(
            intent=ChatIntent(
                intent=intent_type,
                query=query,
                response=response,
                confidence=0.3
            ),
            should_search=intent_type in ["search", "filter"],
            search_query=query if intent_type in ["search", "filter"] else None,
            filter_current=intent_type == "filter"
        )

# Single photo analysis
@app.post("/analyze/single", response_model=AnalysisResult)
async def analyze_single_photo(file: UploadFile = File(...)):
    """Analyze a single photo and return embeddings"""
    
    if models["clip"] is None:
        raise HTTPException(status_code=503, detail="Models not loaded yet")
    
    try:
        # Read image
        image_bytes = await file.read()
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        
        # Preprocess and get CLIP embedding
        image_input = models["clip_preprocess"](image).unsqueeze(0).to(models["device"])
        
        with torch.no_grad():
            embedding = models["clip"].encode_image(image_input)
            embedding = embedding.cpu().numpy().flatten().tolist()
        
        return AnalysisResult(
            embedding=embedding,
            caption=None,
            tags=[],
            confidence=0.0
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

# Batch photo analysis
@app.post("/analyze/batch")
async def analyze_batch(request: BatchAnalysisRequest):
    """Analyze multiple photos in batch for better performance"""

    if models["clip"] is None:
        raise HTTPException(status_code=503, detail="Models not loaded yet")

    results = []
    print(f"[*] Received batch request for {len(request.photo_paths)} photos")

    try:
        # Batch size for processing (smaller batches = more frequent progress updates)
        # GPU: 32 images, CPU: 8 images
        batch_size = 32 if models["device"] == "cuda" else 8

        for i in range(0, len(request.photo_paths), batch_size):
            batch_paths = request.photo_paths[i:i + batch_size]
            print(f"[*] Processing sub-batch {i}-{i + len(batch_paths)}")

            # Load and preprocess images with error handling
            images = []
            valid_paths = []
            for img_path in batch_paths:
                try:
                    # Use load_image helper which handles RAW, HEIC, and standard formats
                    img = load_image(img_path)

                    # Resize large images to speed up processing (CLIP uses 224x224 anyway)
                    max_size = 512
                    if max(img.size) > max_size:
                        img.thumbnail((max_size, max_size), Image.Resampling.LANCZOS)

                    images.append(models["clip_preprocess"](img))
                    valid_paths.append(img_path)
                except Exception as img_err:
                    print(f"[WARN] Failed to load {img_path}: {img_err}")
                    continue

            if not images:
                print(f"[WARN] No valid images in sub-batch {i}")
                continue

            # Stack into batch tensor
            image_batch = torch.stack(images).to(models["device"])
            print(f"[*] Created tensor batch of {len(images)} images")

            # Get embeddings with inference mode for extra speed
            with torch.inference_mode():
                embeddings = models["clip"].encode_image(image_batch)
                embeddings = embeddings.cpu().numpy()

            print(f"[OK] Generated {len(embeddings)} embeddings (dim: {embeddings.shape[1] if len(embeddings) > 0 else 0})")

            # Create results
            for j, embedding in enumerate(embeddings):
                results.append({
                    "photo_path": valid_paths[j],
                    "embedding": embedding.tolist(),
                    "caption": None,
                    "tags": []
                })

        print(f"[OK] Batch complete: {len(results)} photos processed successfully")
        return {"results": results, "count": len(results)}

    except Exception as e:
        print(f"[ERROR] Batch analysis failed: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Batch analysis failed: {str(e)}")

# Text encoding for search
@app.post("/encode/text")
async def encode_text(request: TextEncodeRequest):
    """Encode text query into CLIP embedding for search"""
    
    if models["clip"] is None:
        raise HTTPException(status_code=503, detail="Models not loaded yet")
    
    try:
        # Tokenize text
        text_tokens = clip.tokenize([request.query]).to(models["device"])
        
        # Encode to embedding
        with torch.no_grad():
            text_embedding = models["clip"].encode_text(text_tokens)
            text_embedding = text_embedding.cpu().numpy().flatten().tolist()
        
        return {"embedding": text_embedding, "query": request.query}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Text encoding failed: {str(e)}")

# Preview endpoint for RAW and HEIC files
@app.get("/preview")
async def get_preview(path: str = Query(..., description="Path to the image file")):
    """
    Generate a JPEG preview for RAW and HEIC files.
    Standard image formats are passed through as-is.
    Returns the image as JPEG bytes.
    """
    try:
        if not os.path.exists(path):
            raise HTTPException(status_code=404, detail=f"File not found: {path}")

        ext = os.path.splitext(path)[1].lower()

        # For RAW and HEIC files, convert to JPEG
        if ext in RAW_EXTENSIONS or ext in {'.heic', '.heif'}:
            img = load_image(path)

            # Resize for preview (max 1200px for gallery thumbnails)
            max_size = 1200
            if max(img.size) > max_size:
                img.thumbnail((max_size, max_size), Image.Resampling.LANCZOS)

            # Convert to JPEG bytes
            buffer = io.BytesIO()
            img.save(buffer, format='JPEG', quality=85)
            buffer.seek(0)

            return Response(
                content=buffer.getvalue(),
                media_type="image/jpeg",
                headers={"Cache-Control": "max-age=3600"}  # Cache for 1 hour
            )
        else:
            # For standard formats, read and return as-is
            with open(path, 'rb') as f:
                content = f.read()

            # Determine media type
            media_types = {
                '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
                '.png': 'image/png', '.gif': 'image/gif',
                '.webp': 'image/webp', '.bmp': 'image/bmp'
            }
            media_type = media_types.get(ext, 'image/jpeg')

            return Response(
                content=content,
                media_type=media_type,
                headers={"Cache-Control": "max-age=3600"}
            )

    except HTTPException:
        raise
    except Exception as e:
        print(f"[ERROR] Preview generation failed for {path}: {e}")
        raise HTTPException(status_code=500, detail=f"Preview generation failed: {str(e)}")

# Root endpoint
@app.get("/")
async def root():
    """API root"""
    return {
        "service": "Halum AI Service",
        "version": "2.0.0",
        "status": "running",
        "features": ["photo_embeddings", "conversational_ai", "intent_classification", "raw_preview"],
        "endpoints": {
            "health": "/status",
            "chat": "/chat",
            "single_analysis": "/analyze/single",
            "batch_analysis": "/analyze/batch",
            "text_encoding": "/encode/text",
            "preview": "/preview?path=<file_path>"
        }
    }

if __name__ == "__main__":
    import uvicorn
    import os
    
    # Use port 8002 for AI service (8001 is for backend API)
    port = int(os.getenv('PORT', 8002))
    
    print(f"[*] Starting AI service on port {port}")
    uvicorn.run(app, host="127.0.0.1", port=port, log_level="info")
