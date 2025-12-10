/**
 * AIServiceClient - Electron service to communicate with Python AI backend
 * Handles all AI-related operations: photo analysis, embeddings, conversations
 */

import { app } from 'electron';
import path from 'path';
import { spawn, ChildProcess } from 'child_process';

interface AnalysisResult {
    photo_id?: string;
    embedding: number[];
    caption?: string;
    tags: string[];
    confidence: number;
}

interface BatchAnalysisRequest {
    photo_paths: string[];
}

interface HealthResponse {
    status: string;
    models_loaded: boolean;
    device: string;
}

export class AIServiceClient {
    private baseUrl: string = 'http://127.0.0.1:8002';  // AI service on port 8002
    private serviceProcess: ChildProcess | null = null;
    private isServiceRunning: boolean = false;
    private serviceReadyPromise: Promise<void> | null = null;

    constructor() {
        // Only auto-start in production (when packaged)
        // In development, AI service is started via npm run dev:ai
        if (app.isPackaged) {
            this.serviceReadyPromise = this.startService();
        } else {
            console.log('🔧 Development mode: AI service should be started via npm run dev:ai');
            // Still wait for service to be ready
            this.serviceReadyPromise = this.waitForService().then(() => {
                this.isServiceRunning = true;
                console.log('✅ AI service detected and ready');
            }).catch(err => {
                console.error('❌ AI service not available:', err.message);
                console.error('💡 Make sure to run: npm run dev:ai');
                throw err;
            });
        }
    }

    /**
     * Ensure the service is ready before making requests
     */
    private async ensureReady(): Promise<void> {
        if (this.serviceReadyPromise) {
            await this.serviceReadyPromise;
        }
        if (!this.isServiceRunning) {
            throw new Error('AI service is not running. Please start the AI service.');
        }
    }

    /**
     * Start the Python AI service as a child process
     */
    private async startService(): Promise<void> {
        try {
            const aiServicePath = path.join(app.getAppPath(), 'ai-service');
            const venvPython = path.join(aiServicePath, 'venv', 'Scripts', 'python.exe');
            const servicePath = path.join(aiServicePath, 'ai-service.py');

            console.log('🚀 Starting AI service...');

            this.serviceProcess = spawn(venvPython, [servicePath], {
                cwd: aiServicePath,
                stdio: 'pipe',
                env: {
                    ...process.env,
                    PORT: '8002'  // Set AI service to use port 8002
                }
            });

            this.serviceProcess.stdout?.on('data', (data) => {
                console.log(`[AI Service] ${data.toString()}`);
            });

            this.serviceProcess.stderr?.on('data', (data) => {
                console.error(`[AI Service Error] ${data.toString()}`);
            });

            this.serviceProcess.on('close', (code) => {
                console.log(`AI service exited with code ${code}`);
                this.isServiceRunning = false;
            });

            // Wait for service to be ready
            await this.waitForService();
            this.isServiceRunning = true;
            console.log('✅ AI service is ready');

        } catch (error) {
            console.error('Failed to start AI service:', error);
            throw error;
        }
    }

    /**
     * Wait for the service to be ready by polling the health endpoint
     */
    private async waitForService(maxAttempts: number = 60): Promise<void> {
        console.log(`⏳ Waiting for AI service to be ready (max ${maxAttempts}s)...`);
        let lastError: any = null;

        for (let i = 0; i < maxAttempts; i++) {
            try {
                const response = await fetch(`${this.baseUrl}/status`);
                if (response.ok) {
                    console.log(`✅ AI service responded after ${i + 1}s`);
                    return;
                } else {
                    lastError = `HTTP ${response.status}: ${response.statusText}`;
                    if (i % 5 === 0) {
                        console.log(`...waiting for service (${i + 1}/${maxAttempts}) - Last response: ${lastError}`);
                    }
                }
            } catch (error) {
                // Service not ready yet
                lastError = error;
                if (i % 5 === 0) {
                    console.log(`...waiting for service (${i + 1}/${maxAttempts}) - Error: ${error instanceof Error ? error.message : String(error)}`);
                }
            }
            await new Promise(resolve => setTimeout(resolve, 1000));
        }

        console.error(`❌ AI service failed to start within ${maxAttempts}s timeout`);
        console.error(`Last error:`, lastError);
        throw new Error(`AI service failed to start within timeout. Last error: ${lastError instanceof Error ? lastError.message : String(lastError)}`);
    }

    /**
     * Check service health and model status
     */
    async checkServiceHealth(): Promise<HealthResponse> {
        try {
            const response = await fetch(`${this.baseUrl}/status`);
            if (!response.ok) {
                throw new Error(`Health check failed: ${response.statusText}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Health check failed:', error);
            throw error;
        }
    }

    /**
     * Analyze a single photo
     */
    async analyzeSinglePhoto(photoPath: string): Promise<AnalysisResult> {
        try {
            const formData = new FormData();
            const fileBlob = await fetch(`file://${photoPath}`).then(r => r.blob());
            formData.append('file', fileBlob, path.basename(photoPath));

            const response = await fetch(`${this.baseUrl}/analyze/single`, {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                throw new Error(`Analysis failed: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Single photo analysis failed:', error);
            throw error;
        }
    }

    /**
     * Analyze multiple photos in batch for better performance
     */
    async analyzeBatch(photoPaths: string[]): Promise<{ results: any[], count: number }> {
        // Ensure service is ready before making request
        await this.ensureReady();

        // Create abort controller for timeout
        const controller = new AbortController();
        const timeoutMs = 120000; // 2 minutes timeout for batch processing
        const timeout = setTimeout(() => controller.abort(), timeoutMs);

        try {
            const request: BatchAnalysisRequest = { photo_paths: photoPaths };
            console.log(`🔄 Sending ${photoPaths.length} photos to AI service for analysis...`);

            const response = await fetch(`${this.baseUrl}/analyze/batch`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(request),
                signal: controller.signal
            });

            clearTimeout(timeout);

            if (!response.ok) {
                const errorText = await response.text();
                console.error(`❌ AI service returned error: ${response.status} - ${errorText}`);
                throw new Error(`Batch analysis failed: ${response.statusText}`);
            }

            const result = await response.json();
            console.log(`✅ AI service returned ${result.count} results`);
            return result;
        } catch (error) {
            clearTimeout(timeout);

            if (error instanceof Error && error.name === 'AbortError') {
                throw new Error(`Batch analysis timeout after ${timeoutMs / 1000} seconds. The AI service may be overloaded or unresponsive.`);
            }

            console.error('Batch analysis failed:', error);
            throw error;
        }
    }

    /**
     * Encode text query to CLIP embedding for search
     */
    async encodeText(query: string): Promise<number[]> {
        // Create abort controller for timeout
        const controller = new AbortController();
        const timeoutMs = 60000; // 60 seconds timeout
        const timeout = setTimeout(() => controller.abort(), timeoutMs);

        try {
            const response = await fetch(`${this.baseUrl}/encode/text`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ query }),
                signal: controller.signal
            });

            clearTimeout(timeout);

            if (!response.ok) {
                throw new Error(`Text encoding failed: ${response.statusText}`);
            }

            const result = await response.json();
            return result.embedding;
        } catch (error) {
            clearTimeout(timeout);

            if (error instanceof Error && error.name === 'AbortError') {
                throw new Error(`Text encoding timeout after ${timeoutMs / 1000} seconds. CLIP encoding may be slow.`);
            }

            console.error('Text encoding failed:', error);
            throw error;
        }
    }

    /**
     * Process chat message with conversational AI
     */
    async chat(request: {
        messages: Array<{ role: 'user' | 'assistant' | 'system', content: string }>;
        current_photo_ids?: number[];
        photo_count?: number;
    }): Promise<{
        intent: {
            intent: 'search' | 'filter' | 'answer' | 'clarify';
            query: string | null;
            response: string;
            confidence: number;
        };
        should_search: boolean;
        search_query: string | null;
        filter_current: boolean;
    }> {
        // Create abort controller for timeout
        const controller = new AbortController();
        const timeoutMs = 60000; // 60 seconds timeout for LLM
        const timeout = setTimeout(() => controller.abort(), timeoutMs);

        try {
            const response = await fetch(`${this.baseUrl}/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(request),
                signal: controller.signal
            });

            clearTimeout(timeout);

            if (!response.ok) {
                throw new Error(`Chat failed: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            clearTimeout(timeout);

            if (error instanceof Error && error.name === 'AbortError') {
                throw new Error(`Chat timeout after ${timeoutMs / 1000} seconds. The AI service (Ollama) may be slow or unresponsive.`);
            }

            console.error('Chat failed:', error);
            throw error;
        }
    }

    /**
     * Stop the AI service when app closes
     */
    async stopService(): Promise<void> {
        if (this.serviceProcess) {
            console.log('🛑 Stopping AI service...');
            this.serviceProcess.kill();
            this.serviceProcess = null;
            this.isServiceRunning = false;
        }
    }

    /**
     * Check if service is running
     */
    isRunning(): boolean {
        return this.isServiceRunning;
    }
}

// Singleton instance
let aiServiceClient: AIServiceClient | null = null;

export function getAIServiceClient(): AIServiceClient {
    if (!aiServiceClient) {
        aiServiceClient = new AIServiceClient();
    }
    return aiServiceClient;
}

export async function stopAIService(): Promise<void> {
    if (aiServiceClient) {
        await aiServiceClient.stopService();
        aiServiceClient = null;
    }
}
