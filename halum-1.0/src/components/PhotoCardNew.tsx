import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { SearchResult } from '@/types/session';

// RAW file extensions that need preview conversion
const RAW_EXTENSIONS = new Set([
  '.arw', '.cr2', '.cr3', '.nef', '.nrw', '.dng', '.orf', '.pef',
  '.raf', '.rw2', '.rwl', '.srw', '.x3f', '.3fr', '.erf', '.kdc',
  '.dcr', '.raw', '.srf', '.sr2', '.heic', '.heif'
]);

interface PhotoCardNewProps {
  photo: SearchResult;
  index: number;
  onClick: () => void;
  onShowInFolder: () => void;
}

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
    },
  },
};

const tierColors = {
  green: 'bg-green-500',
  orange: 'bg-orange-500',
  red: 'bg-red-500',
};

const tierBorderColors = {
  green: 'ring-green-500/50',
  orange: 'ring-orange-500/50',
  red: 'ring-red-500/50',
};

export function PhotoCardNew({ photo, index, onClick, onShowInFolder }: PhotoCardNewProps) {
  const [imageError, setImageError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Determine the image source URL based on file type
  const imageSrc = useMemo(() => {
    const ext = photo.path.substring(photo.path.lastIndexOf('.')).toLowerCase();
    if (RAW_EXTENSIONS.has(ext)) {
      // Use preview endpoint for RAW/HEIC files
      return `http://127.0.0.1:8002/preview?path=${encodeURIComponent(photo.path)}`;
    }
    // Standard file:// protocol for regular images
    return `file://${photo.path}`;
  }, [photo.path]);

  const handleClick = (e: React.MouseEvent) => {
    // Ctrl+Click (Windows) or Cmd+Click (macOS) - Show in folder
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      e.stopPropagation();
      onShowInFolder();
    } else {
      // Regular click - open lightbox
      onClick();
    }
  };

  return (
    <motion.div
      variants={cardVariants}
      className={`
        relative cursor-pointer group rounded-lg overflow-hidden
        transition-all duration-200
        hover:ring-2 ${tierBorderColors[photo.tier]}
      `}
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      title="Click to preview | Ctrl+Click to show in folder"
    >
      {/* Image Container */}
      <div className="relative aspect-square bg-muted/20">
        {!imageError ? (
          <img
            src={imageSrc}
            alt={photo.filename}
            className="w-full h-full object-cover"
            onError={() => setImageError(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
            Failed to load
          </div>
        )}

        {/* Match Percentage Badge */}
        <div
          className={`
            absolute top-2 right-2 px-2 py-0.5 rounded-full
            text-xs font-bold text-white shadow-lg
            ${tierColors[photo.tier]}
          `}
        >
          {photo.percentage}%
        </div>

        {/* Hover Overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-1 p-2"
        >
          <span className="text-white text-xs text-center font-medium">
            Click to preview
          </span>
          <span className="text-white/70 text-[10px] text-center">
            Ctrl+Click for folder
          </span>
        </motion.div>
      </div>

      {/* Filename */}
      <div className="p-2 bg-surface/50">
        <p className="text-xs text-muted-foreground truncate" title={photo.filename}>
          {photo.filename}
        </p>
      </div>
    </motion.div>
  );
}
