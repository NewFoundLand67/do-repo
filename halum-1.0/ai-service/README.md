# Halum AI Service

Local AI-powered photo analysis service for Halum 1.0 Alpha.

## Features

- **CLIP Embeddings**: Fast visual embeddings for semantic search
- **Batch Processing**: Optimized for processing 1000+ photos
- **Local-First**: All processing happens on your machine
- **GPU Accelerated**: Automatic GPU detection and utilization

## Setup

### 1. Activate Virtual Environment

```powershell
.\venv\Scripts\Activate.ps1
```

### 2. Install Dependencies

```powershell
pip install -r requirements.txt
```

### 3. Run the Service

```powershell
python ai-service.py
```

The service will start on `http://127.0.0.1:8001`

## API Endpoints

### Health Check
```
GET /status
```

### Single Photo Analysis
```
POST /analyze/single
Content-Type: multipart/form-data
Body: file (image file)
```

### Batch Photo Analysis
```
POST /analyze/batch
Content-Type: application/json
Body: { "photo_paths": ["path1.jpg", "path2.jpg", ...] }
```

## Performance

- **CLIP Embedding**: ~0.08s per photo (batched, GPU)
- **Batch Size**: 32 photos optimal
- **1000 photos**: ~3-4 minutes

## Requirements

- Python 3.9+
- NVIDIA GPU (recommended) or CPU fallback
- 8GB RAM minimum, 16GB recommended
