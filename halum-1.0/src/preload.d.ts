export interface Photo {
    id: number;
    path: string;
    filename: string;
    similarity: number;
}

export interface ChatResponse {
    success: boolean;
    results: Photo[];
    message: string;
    intent?: string;
    search_query?: string;
}

export interface ImportProgress {
    phase: 1 | 2;
    current: number;
    total: number;
    status: string;
    estimated_time_remaining?: number;
}

export interface Conversation {
    id: number;
    title: string;
    created_at: string;
    updated_at: string;
}

export interface Message {
    id: number;
    conversation_id: number;
    role: 'user' | 'assistant' | 'system';
    content: string;
    created_at: string;
}

declare global {
    interface Window {
        ipcRenderer: {
            // Dialog operations
            invoke(channel: 'dialog:openFolder'): Promise<string | null>;

            // Chat operations
            invoke(channel: 'chat:search', query: string, context?: any): Promise<ChatResponse>;

            // Import operations
            invoke(channel: 'import:start', folderPath: string): Promise<{ success: boolean; message: string }>;
            invoke(channel: 'import:get-progress'): Promise<ImportProgress>;
            invoke(channel: 'import:cancel'): Promise<{ success: boolean }>;

            // Database - Conversations
            invoke(channel: 'db:get-conversations'): Promise<Conversation[]>;
            invoke(channel: 'db:create-conversation', title: string): Promise<number>;

            // Database - Messages
            invoke(channel: 'db:get-messages', conversationId: number): Promise<Message[]>;
            invoke(channel: 'db:add-message', conversationId: number, role: string, content: string): Promise<number>;

            // Database - Photos
            invoke(channel: 'db:get-recent-photos'): Promise<{ success: boolean; photos: Photo[]; message: string }>;
            invoke(channel: 'db:get-photos-by-ids', ids: number[]): Promise<Photo[]>;

            // Session management
            invoke(channel: 'session:reset'): Promise<{ success: boolean; error?: string }>;

            // Event listeners
            on(channel: string, callback: Function): void;
            off(channel: string, ...args: any[]): void;
            send(channel: string, ...args: any[]): void;
            removeAllListeners?(channel: string): void;
        };

        // Electron API for OS integration
        electron?: {
            showItemInFolder(path: string): Promise<{ success: boolean; error?: string }>;
        };
    }
}

export { };
