# Halum Photo Project - Gemini 1.0 Planning Summary

## Project Vision
Halum Photo is envisioned as a local AI-powered desktop application that revolutionizes photo organization for photographers. Its core innovation lies in "prompt-driven relationship mapping," dynamically reconfiguring file relationships based on user intent to create an intelligent visual knowledge graph, moving beyond static folder hierarchies. The initial focus is on photographers, with future expansion to general knowledge management.

## Core Technology Stack (Proof-of-Concept)
*   **Backend/AI Logic:** Python
*   **Local AI Server:** Ollama (for running local large language models)
*   **Vision-Language Model:** LLaVA (for visual analysis and understanding prompts)
*   **Desktop Application Framework:** Electron or Tauri (to be decided, for building the user interface with web technologies)

## Immediate Next Steps: Technical Spike
The primary immediate goal is to validate the core technical assumptions. As a solo developer, you would begin with the following:

1.  **Ollama Installation:** Set up Ollama on your local machine.
2.  **LLaVA Model Deployment:** Download and run the LLaVA model via Ollama.
3.  **Python Script for AI Interaction:** Develop a simple Python script to:
    *   Take an image file path and a text prompt as input.
    *   Send these to the LLaVA model via the Ollama API.
    *   Process and display the model's response.
    This step aims to confirm that the local AI can effectively analyze images based on prompts.

4.  **Basic UI Shell (Post-AI Validation):** Once the AI core is proven, start building a minimal user interface using Electron or Tauri, featuring:
    *   A drag-and-drop area for photos.
    *   A text input for user prompts.
    *   Display of AI analysis results.

This document serves as a foundational guide for the initial development phase of Halum Photo.