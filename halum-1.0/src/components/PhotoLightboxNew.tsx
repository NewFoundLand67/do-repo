import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, FolderOpen, FileImage, ChevronLeft, ChevronRight } from 'lucide-react';
import { SearchResult } from '@/types/session';
import { Button } from '@/components/ui/button';

// RAW file extensions that need preview conversion
const RAW_EXTENSIONS = new Set([
  '.arw', '.cr2', '.cr3', '.nef', '.nrw', '.dng', '.orf', '.pef',
  '.raf', '.rw2', '.rwl', '.srw', '.x3f', '.3fr', '.erf', '.kdc',
  '.dcr', '.raw', '.srf', '.sr2', '.heic', '.heif'
]);

interface PhotoLightboxNewProps {
  isOpen: boolean;
  photo: SearchResult | null;
  onClose: () => void;
  onShowInFolder: (path: string) => void;
  // Optional navigation
  onNext?: () => void;
  onPrevious?: () => void;
  hasNext?: boolean;
  hasPrevious?: boolean;
}

const tierColors = {
  green: 'text-green-500',
  orange: 'text-orange-500',
  red: 'text-red-500',
};

const tierBgColors = {
  green: 'bg-green-500',
  orange: 'bg-orange-500',
  red: 'bg-red-500',
};

export function PhotoLightboxNew({
  isOpen,
  photo,
  onClose,
  onShowInFolder,
  onNext,
  onPrevious,
  hasNext,
  hasPrevious,
}: PhotoLightboxNewProps) {
  const [imageError, setImageError] = useState(false);

  // Determine the image source URL based on file type
  const imageSrc = useMemo(() => {
    if (!photo) return '';
    const ext = photo.path.substring(photo.path.lastIndexOf('.')).toLowerCase();
    if (RAW_EXTENSIONS.has(ext)) {
      // Use preview endpoint for RAW/HEIC files
      return `http://127.0.0.1:8002/preview?path=${encodeURIComponent(photo.path)}`;
    }
    // Standard file:// protocol for regular images
    return `file://${photo.path}`;
  }, [photo?.path]);

  // Handle keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'Escape':
          onClose();
          break;
        case 'ArrowRight':
          if (hasNext && onNext) onNext();
          break;
        case 'ArrowLeft':
          if (hasPrevious && onPrevious) onPrevious();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, onNext, onPrevious, hasNext, hasPrevious]);

  // Reset image error when photo changes
  useEffect(() => {
    setImageError(false);
  }, [photo?.path]);

  const handleShowInFolder = async () => {
    if (photo) {
      onShowInFolder(photo.path);
    }
  };

  if (!photo) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-colors z-50"
          >
            <X size={24} />
          </button>

          {/* Navigation Arrows */}
          {hasPrevious && onPrevious && (
            <button
              onClick={(e) => { e.stopPropagation(); onPrevious(); }}
              className="absolute left-4 top-1/2 -translate-y-1/2 p-3 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-colors z-50"
            >
              <ChevronLeft size={28} />
            </button>
          )}
          {hasNext && onNext && (
            <button
              onClick={(e) => { e.stopPropagation(); onNext(); }}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-3 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-colors z-50"
            >
              <ChevronRight size={28} />
            </button>
          )}

          {/* Content Container */}
          <motion.div
            className="relative w-full max-w-6xl max-h-[90vh] mx-4 flex flex-col"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Image */}
            <div className="flex-1 flex items-center justify-center min-h-0 mb-4">
              {!imageError ? (
                <img
                  src={imageSrc}
                  alt={photo.filename}
                  className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-2xl"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="w-64 h-64 flex items-center justify-center bg-muted/20 rounded-lg">
                  <span className="text-muted-foreground">Failed to load image</span>
                </div>
              )}
            </div>

            {/* Info Bar */}
            <div className="p-4 bg-surface/95 backdrop-blur-md rounded-xl border border-white/10">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                {/* File Info */}
                <div className="flex items-center gap-3 min-w-0">
                  <FileImage className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="font-medium text-foreground truncate" title={photo.filename}>
                      {photo.filename}
                    </p>
                    <p className="text-xs text-muted-foreground truncate max-w-md" title={photo.path}>
                      {photo.path}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-4 flex-shrink-0">
                  {/* Match Score */}
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${tierBgColors[photo.tier]}`} />
                    <span className={`text-lg font-bold ${tierColors[photo.tier]}`}>
                      {photo.percentage}%
                    </span>
                    <span className="text-sm text-muted-foreground">match</span>
                  </div>

                  {/* Show in Folder Button */}
                  <Button
                    onClick={handleShowInFolder}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                  >
                    <FolderOpen size={16} />
                    Show in Folder
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
