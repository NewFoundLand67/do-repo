import { X } from 'lucide-react';
import { Photo } from '@/utils/layoutAlgorithms';
import { useEffect } from 'react';

interface PhotoLightboxProps {
    photo: Photo | null;
    onClose: () => void;
}

export function PhotoLightbox({ photo, onClose }: PhotoLightboxProps) {
    // Handle Escape key
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    if (!photo) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm animate-in fade-in duration-200">
            {/* Close Button */}
            <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-colors z-50"
            >
                <X size={24} />
            </button>

            <div className="flex w-full h-full max-w-7xl mx-auto p-4 md:p-8 gap-8">
                {/* Image Container */}
                <div className="flex-1 flex items-center justify-center relative">
                    <img
                        src={`file://${photo.path}`}
                        alt={photo.filename}
                        className="max-w-full max-h-full object-contain shadow-2xl rounded-lg"
                    />
                </div>

                {/* Metadata Sidebar */}
                <div className="w-80 bg-surface/95 backdrop-blur-md border-l border-white/10 p-6 flex flex-col gap-6 text-foreground rounded-xl h-fit self-center shadow-xl">
                    <div>
                        <h2 className="text-xl font-semibold mb-1 truncate" title={photo.filename}>
                            {photo.filename}
                        </h2>
                        <p className="text-sm text-muted-foreground break-all">
                            {photo.path}
                        </p>
                    </div>

                    <div className="space-y-4">
                        {/* Similarity Score */}
                        {photo.similarity !== undefined && (
                            <div>
                                <label className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
                                    Match Score
                                </label>
                                <div className="flex items-center gap-3 mt-1">
                                    <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-primary rounded-full"
                                            style={{ width: `${photo.similarity * 100}%` }}
                                        />
                                    </div>
                                    <span className="text-lg font-bold text-primary">
                                        {Math.round(photo.similarity * 100)}%
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* File Info (Mocked for now, real data would come from DB) */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
                                    Type
                                </label>
                                <p className="mt-1 text-sm">
                                    {photo.filename.split('.').pop()?.toUpperCase() || 'UNKNOWN'}
                                </p>
                            </div>
                            <div>
                                <label className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
                                    Size
                                </label>
                                <p className="mt-1 text-sm">-- MB</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
