import { ViewportSize } from '@/hooks/useViewportSize';

export interface ChaosPosition {
    x: number;
    y: number;
    rotate: number;
    scale: number;
}

export interface Photo {
    id: number;
    path: string;
    filename: string;
    similarity: number;
}

/**
 * Seeded random number generator for deterministic chaos
 * Using mulberry32 algorithm
 */
function seededRandom(seed: number): () => number {
    return function () {
        let t = seed += 0x6D2B79F5;
        t = Math.imul(t ^ t >>> 15, t | 1);
        t ^= t + Math.imul(t ^ t >>> 7, t | 61);
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
}

/**
 * Generate deterministic chaos positions for photos
 * Same photo ID will always get same position
 */
export function generateChaosLayout(
    photos: Photo[],
    viewport: ViewportSize
): ChaosPosition[] {
    const photoWidth = 200;
    const photoHeight = 240; // Including polaroid bottom padding
    const margin = 50; // Keep photos away from edges

    return photos.map((photo) => {
        const rng = seededRandom(photo.id);

        return {
            x: rng() * (viewport.width - photoWidth - margin * 2) + margin,
            y: rng() * (viewport.height - photoHeight - margin * 2) + margin,
            rotate: (rng() - 0.5) * 30, // -15deg to +15deg
            scale: 0.95 + rng() * 0.1,  // 0.95 to 1.05
        };
    });
}

/**
 * Stack position for organized state
 */
export interface StackPosition {
    x: number;
    y: number;
    rotate: number;
    stackIndex: number;
    positionInStack: number;
}

/**
 * Categorize photos into 3 stacks based on similarity
 */
export function categorizeIntoStacks(photos: Photo[]): {
    high: Photo[];
    medium: Photo[];
    low: Photo[];
} {
    const sorted = [...photos].sort((a, b) => b.similarity - a.similarity);

    return {
        high: sorted.filter(p => p.similarity >= 0.7),
        medium: sorted.filter(p => p.similarity >= 0.4 && p.similarity < 0.7),
        low: sorted.filter(p => p.similarity < 0.4),
    };
}

/**
 * Calculate organized stack positions
 */
export function generateStackLayout(
    photo: Photo,
    stacks: ReturnType<typeof categorizeIntoStacks>,
    viewport: ViewportSize
): StackPosition {
    // Determine which stack this photo belongs to
    let stackIndex = 0;
    let positionInStack = 0;

    if (stacks.high.includes(photo)) {
        stackIndex = 0;
        positionInStack = stacks.high.indexOf(photo);
    } else if (stacks.medium.includes(photo)) {
        stackIndex = 1;
        positionInStack = stacks.medium.indexOf(photo);
    } else {
        stackIndex = 2;
        positionInStack = stacks.low.indexOf(photo);
    }

    // Calculate stack base positions (left, center, right thirds)
    const stackWidth = viewport.width / 3;
    const baseX = stackWidth * stackIndex + stackWidth / 2 - 100; // Center in third
    const baseY = viewport.height / 2 - 120; // Vertical center

    // Offset within stack (creates layered effect)
    const yOffset = positionInStack * 8; // 8px per card
    const rotationVariance = (Math.sin(positionInStack) * 3); // -3 to +3 degrees

    return {
        x: baseX,
        y: baseY + yOffset,
        rotate: rotationVariance,
        stackIndex,
        positionInStack,
    };
}

/**
 * Get stack position with hover fan-out effect
 */
export function getHoverStackPosition(
    basePosition: StackPosition,
    isStackHovered: boolean
): { y: number; rotate: number } {
    if (!isStackHovered) {
        return { y: basePosition.y, rotate: basePosition.rotate };
    }

    // Fan out effect
    return {
        y: basePosition.y + basePosition.positionInStack * 20, // Increased spacing
        rotate: basePosition.positionInStack * 5, // Fan rotation
    };
}
