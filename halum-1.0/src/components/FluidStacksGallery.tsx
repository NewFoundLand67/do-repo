import { useState, useMemo, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { PhotoCard } from './PhotoCard';
import { useViewportSize } from '@/hooks/useViewportSize';
import {
    Photo,
    generateChaosLayout,
    categorizeIntoStacks,
    generateStackLayout,
} from '@/utils/layoutAlgorithms';

interface FluidStacksGalleryProps {
    photos: Photo[];
    query?: string;
}

export function FluidStacksGallery({ photos, query }: FluidStacksGalleryProps) {
    const [viewState, setViewState] = useState<'chaos' | 'organized'>('chaos');
    const [hoveredStack, setHoveredStack] = useState<number | null>(null);
    const viewport = useViewportSize();

    // Auto-switch to organized view when a query is present
    useEffect(() => {
        if (query && query.trim().length > 0) {
            setViewState('organized');
        } else {
            setViewState('chaos');
        }
    }, [query]);

    // Generate chaos positions (deterministic based on photo IDs)
    const chaosPositions = useMemo(
        () => generateChaosLayout(photos, viewport),
        [photos, viewport.width, viewport.height]
    );

    // Categorize into stacks
    const stacks = useMemo(() => categorizeIntoStacks(photos), [photos]);

    // Generate stack positions for each photo
    const stackPositions = useMemo(
        () => photos.map(photo => generateStackLayout(photo, stacks, viewport)),
        [photos, stacks, viewport.width, viewport.height]
    );

    return (
        <div className="fluid-stacks-container relative w-full h-full bg-[hsl(240,10%,8%)] overflow-hidden">
            {/* Query display - Optional, since it's in the chat now, but good for context */}
            {query && (
                <div className="absolute top-8 left-1/2 transform -translate-x-1/2 z-10 pointer-events-none">
                    <div className="bg-[hsl(240,8%,12%)]/80 backdrop-blur-md border border-[hsl(240,6%,20%)] rounded-lg px-6 py-3 shadow-2xl">
                        <p className="text-[hsl(0,0%,95%)] text-sm">
                            <span className="font-semibold">&quot;{query}&quot;</span>
                        </p>
                        <p className="text-[hsl(240,5%,60%)] text-xs mt-1 text-center">
                            {photos.length} results
                        </p>
                    </div>
                </div>
            )}

            {/* Photo Canvas */}
            <div className="photo-canvas relative w-full h-full">
                <AnimatePresence>
                    {photos.map((photo, index) => (
                        <PhotoCard
                            key={photo.id}
                            photo={photo}
                            state={viewState}
                            chaosPosition={chaosPositions[index]}
                            stackPosition={stackPositions[index]}
                            isStackHovered={hoveredStack === stackPositions[index].stackIndex}
                            zIndex={index}
                        />
                    ))}
                </AnimatePresence>

                {/* Stack containers for hover detection (organized view only) */}
                {viewState === 'organized' && (
                    <div className="stack-hover-areas absolute inset-0 pointer-events-none">
                        {[0, 1, 2].map((stackIndex) => {
                            const stackWidth = viewport.width / 3;
                            return (
                                <div
                                    key={stackIndex}
                                    className="absolute pointer-events-auto"
                                    style={{
                                        left: stackWidth * stackIndex,
                                        top: 0,
                                        width: stackWidth,
                                        height: '100%',
                                    }}
                                    onMouseEnter={() => setHoveredStack(stackIndex)}
                                    onMouseLeave={() => setHoveredStack(null)}
                                >
                                    {/* Stack label */}
                                    <div className="absolute top-16 left-1/2 transform -translate-x-1/2 text-center pointer-events-none">
                                        <p className="text-[hsl(0,0%,95%)] font-semibold text-sm">
                                            {stackIndex === 0 && `High Match (${stacks.high.length})`}
                                            {stackIndex === 1 && `Medium Match (${stacks.medium.length})`}
                                            {stackIndex === 2 && `Low Match (${stacks.low.length})`}
                                        </p>
                                        <p className="text-[hsl(240,5%,60%)] text-xs mt-1">
                                            {stackIndex === 0 && '≥ 70% similarity'}
                                            {stackIndex === 1 && '40-70% similarity'}
                                            {stackIndex === 2 && '< 40% similarity'}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
