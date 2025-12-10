import { ipcMain } from 'electron';
import { getAIServiceClient } from './AIServiceClient';
import { getDatabaseService } from './DatabaseService';

/**
 * Search context for refinement
 */
interface SearchContext {
    currentPhotoIds?: number[];
    history?: Array<{ role: 'user' | 'assistant', content: string }>;
}

/**
 * Chat intent from AI service
 */
interface ChatIntent {
    intent: 'search' | 'filter' | 'answer' | 'clarify';
    query: string | null;
    response: string;
    confidence: number;
}

interface ChatResponse {
    intent: ChatIntent;
    should_search: boolean;
    search_query: string | null;
    filter_current: boolean;
}

export class ChatService {
    private aiClient: ReturnType<typeof getAIServiceClient> | null = null;
    private dbService = getDatabaseService();

    constructor() {
        this.setupIpcHandlers();
    }

    /**
     * Get AI client lazily to ensure app is ready before initialization
     */
    private getAIClient() {
        if (!this.aiClient) {
            this.aiClient = getAIServiceClient();
        }
        return this.aiClient;
    }

    private setupIpcHandlers(): void {
        ipcMain.handle('chat:search', async (_event, query: string, context?: SearchContext) => {
            return await this.processChat(query, context);
        });
    }

    /**
     * Process chat message with LLM and execute appropriate action
     */
    async processChat(query: string, context?: SearchContext): Promise<{
        success: boolean;
        results: Array<{ id: number, path: string, filename: string, similarity: number }>;
        message: string;
        intent?: string;
        search_query?: string;
    }> {
        try {
            console.log(`\n${'='.repeat(60)}`);
            console.log(`💬 Processing chat: "${query}"`);
            if (context?.currentPhotoIds) {
                console.log(`   Context: ${context.currentPhotoIds.length} photos in view`);
            }

            // 1. Get total photo count for context
            const photoCount = this.dbService.getPhotoCount();
            console.log(`📊 Total photos in database: ${photoCount}`);

            // 2. Call LLM to understand intent
            const chatResponse = await this.getAIClient().chat({
                messages: [
                    ...(context?.history || []),
                    { role: 'user', content: query }
                ],
                current_photo_ids: context?.currentPhotoIds,
                photo_count: photoCount
            });

            console.log(`🤖 Intent: ${chatResponse.intent.intent} (confidence: ${chatResponse.intent.confidence})`);
            console.log(`💭 Response: ${chatResponse.intent.response}`);
            if (chatResponse.search_query) {
                console.log(`🔍 Search query: "${chatResponse.search_query}"`);
            }

            // 3. Execute action based on intent
            if (chatResponse.should_search && chatResponse.search_query) {
                console.log(`🎯 Encoding search query to embedding...`);
                // Encode query to embedding
                const queryEmbedding = await this.getAIClient().encodeText(chatResponse.search_query);
                console.log(`✅ Embedding generated (dimension: ${queryEmbedding.length})`);

                // Determine if we should filter current results
                const filterIds = chatResponse.filter_current ? context?.currentPhotoIds : undefined;
                if (filterIds) {
                    console.log(`🔎 Filtering within ${filterIds.length} current photos`);
                }

                // Search database with no hard limit - let similarity threshold decide
                const allResults = this.dbService.searchByEmbedding(queryEmbedding, 1000, filterIds);

                // Normalize CLIP scores to intuitive 0-100% scale
                // CLIP cosine similarity typically ranges ~0.15-0.40 for relevant matches
                // We map this to 0-100% where: 0.15 = 0%, 0.40 = 100%
                const CLIP_MIN = 0.15;  // Below this is irrelevant
                const CLIP_MAX = 0.40;  // Excellent match
                const normalizeScore = (clipScore: number): number => {
                    const normalized = (clipScore - CLIP_MIN) / (CLIP_MAX - CLIP_MIN);
                    return Math.max(0, Math.min(1, normalized)); // Clamp to 0-1
                };

                // Apply normalization to all results
                const normalizedResults = allResults.map(r => ({
                    ...r,
                    similarity: normalizeScore(r.similarity)
                }));

                // Log raw results for debugging
                if (allResults.length > 0) {
                    console.log(`📊 Top 5 scores (raw CLIP → normalized):`);
                    allResults.slice(0, 5).forEach((r, i) => {
                        const normalized = normalizeScore(r.similarity);
                        console.log(`   ${i + 1}. ${r.filename}: ${(r.similarity * 100).toFixed(1)}% → ${(normalized * 100).toFixed(0)}%`);
                    });
                }

                // Filter by 50% threshold (normalized score)
                // This ensures only relevant photos are shown
                const SIMILARITY_THRESHOLD = 0.50;
                const relevantResults = normalizedResults.filter(r => r.similarity >= SIMILARITY_THRESHOLD);

                // Cap at 20 results for UI performance
                const results = relevantResults.slice(0, 20);

                console.log(`✅ Found ${results.length} photos above ${SIMILARITY_THRESHOLD * 100}% threshold (from ${allResults.length} total)`);
                if (results.length > 0) {
                    console.log(`   Top 3 results:`);
                    results.slice(0, 3).forEach((r, i) => {
                        console.log(`   ${i + 1}. ${r.filename} (${(r.similarity * 100).toFixed(0)}%)`);
                    });
                } else {
                    console.log(`⚠️ No results above ${SIMILARITY_THRESHOLD * 100}% threshold`);
                    if (normalizedResults.length > 0) {
                        console.log(`   Best match was: ${normalizedResults[0].filename} (${(normalizedResults[0].similarity * 100).toFixed(0)}%)`);
                    }
                }
                console.log(`${'='.repeat(60)}\n`);

                return {
                    success: true,
                    results,
                    message: chatResponse.intent.response,
                    intent: chatResponse.intent.intent,
                    search_query: chatResponse.search_query
                };
            } else {
                // No search needed - just return the AI's response
                console.log(`ℹ️ No search needed for this query`);
                return {
                    success: true,
                    results: context?.currentPhotoIds
                        ? this.getPhotosByIds(context.currentPhotoIds)
                        : [],
                    message: chatResponse.intent.response,
                    intent: chatResponse.intent.intent
                };
            }

        } catch (error) {
            console.error('Chat processing failed:', error);
            return {
                success: false,
                results: [],
                message: error instanceof Error ? error.message : 'Chat processing failed',
                intent: 'error'
            };
        }
    }

    /**
     * Helper to get photos by IDs (for answer intent)
     */
    private getPhotosByIds(ids: number[]): Array<{ id: number, path: string, filename: string, similarity: number }> {
        // This is a simplified version - you might want to add this to DatabaseService
        const stmt = this.dbService['db'].prepare(`
            SELECT id, file_path as path, filename
            FROM photos
            WHERE id IN (${ids.map(() => '?').join(',')})
        `);

        const photos = stmt.all(...ids) as Array<{ id: number, path: string, filename: string }>;

        return photos.map(p => ({
            ...p,
            similarity: 1.0 // No similarity score for direct ID lookup
        }));
    }
}

// Singleton
let chatService: ChatService | null = null;

export function getChatService(): ChatService {
    if (!chatService) {
        chatService = new ChatService();
    }
    return chatService;
}
