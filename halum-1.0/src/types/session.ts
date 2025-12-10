// Halum 1.0 Session Types
// All data is ephemeral - cleared on session restart

export interface ProcessedFile {
  path: string;
  filename: string;
  size: number;
  dimensions?: { width: number; height: number };
}

export interface SearchResult {
  path: string;
  filename: string;
  score: number;        // 0.0 to 1.0
  percentage: number;   // 0 to 100
  tier: 'green' | 'orange' | 'red';
  size?: number;
  dimensions?: { width: number; height: number };
}

export interface SessionState {
  // File state
  files: ProcessedFile[];
  isProcessing: boolean;
  processingProgress: number;
  fileCount: number;

  // Query state
  query: string;
  searchResults: SearchResult[];
  isSearching: boolean;

  // UI state
  outputExpanded: boolean;
  selectedPhoto: SearchResult | null;
  lightboxOpen: boolean;

  // AI response
  aiResponse: string | null;
}

export interface ImportProgress {
  phase: 1 | 2;
  current: number;
  total: number;
  status: string;
}

export interface ShowInFolderResult {
  success: boolean;
  error?: string;
}

// IPC Response types
export interface ChatResponse {
  success: boolean;
  results?: SearchResult[];
  message?: string;
  intent?: string;
  search_query?: string;
}

/**
 * Rescale CLIP similarity scores for user-friendly display.
 *
 * CLIP cosine similarity scores between text and image embeddings
 * typically range from 0.15 to 0.35 for relevant matches.
 * Raw scores rarely exceed 0.40 even for near-perfect matches.
 *
 * This function maps the CLIP range to a more intuitive 0-100% scale:
 * - CLIP 0.35+ → 95% (excellent match)
 * - CLIP 0.30  → 75% (good match)
 * - CLIP 0.25  → 50% (moderate match)
 * - CLIP 0.20  → 25% (weak match)
 * - CLIP 0.15  → 0% (threshold)
 */
export function rescaleClipScore(rawScore: number): number {
  // CLIP similarity range for text-image matching
  const MIN_CLIP = 0.15;  // Below this is essentially random
  const MAX_CLIP = 0.35;  // Excellent matches rarely exceed this

  // Clamp to expected range
  const clamped = Math.max(MIN_CLIP, Math.min(MAX_CLIP, rawScore));

  // Linear rescale from [0.15, 0.35] to [0, 100]
  const rescaled = ((clamped - MIN_CLIP) / (MAX_CLIP - MIN_CLIP)) * 100;

  return Math.round(Math.min(100, Math.max(0, rescaled)));
}

// Helper function to determine tier from rescaled percentage
export function getTierFromScore(score: number): 'green' | 'orange' | 'red' {
  // Use rescaled percentage for tier determination
  const percentage = rescaleClipScore(score);
  if (percentage >= 70) return 'green';   // CLIP ~0.29+
  if (percentage >= 40) return 'orange';  // CLIP ~0.23+
  return 'red';
}

// Helper to convert raw result to SearchResult
export function toSearchResult(item: any): SearchResult {
  const score = item.score ?? item.similarity ?? 0;
  // Use rescaled percentage for display
  const percentage = rescaleClipScore(score);
  return {
    path: item.path || item.file_path,
    filename: item.filename || item.path?.split(/[/\\]/).pop() || 'Unknown',
    score,
    percentage,
    tier: getTierFromScore(score),
    size: item.size,
    dimensions: item.dimensions,
  };
}
