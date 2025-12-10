import React from 'react';
import { motion } from 'framer-motion';
import { SearchResult } from '@/types/session';
import { PhotoCardNew } from '@/components/PhotoCardNew';

interface LinearGalleryViewProps {
  results: SearchResult[];
  onPhotoClick: (photo: SearchResult) => void;
  onShowInFolder: (path: string) => void;
  isLoading?: boolean;
}

const galleryVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

export function LinearGalleryView({ results, onPhotoClick, onShowInFolder, isLoading }: LinearGalleryViewProps) {
  // Show loading state while search is in progress
  if (isLoading) {
    return (
      <div className="p-8 text-center">
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
          <p className="text-muted-foreground text-sm">Searching your photos...</p>
        </div>
      </div>
    );
  }

  // Only show "no photos" message when not loading AND no results
  if (results.length === 0) {
    return (
      <div className="p-8 text-center">
        <p className="text-muted-foreground">No photos found. Try a different search query.</p>
      </div>
    );
  }

  return (
    <div className="p-4">
      {/* Results count */}
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Found <span className="text-foreground font-medium">{results.length}</span> matching photos
        </p>
        <div className="flex items-center gap-4 text-xs">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            80-100%
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-orange-500"></span>
            50-79%
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500"></span>
            0-49%
          </span>
        </div>
      </div>

      {/* Photo Grid */}
      <motion.div
        variants={galleryVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4"
      >
        {results.map((photo, index) => (
          <PhotoCardNew
            key={photo.path}
            photo={photo}
            index={index}
            onClick={() => onPhotoClick(photo)}
            onShowInFolder={() => onShowInFolder(photo.path)}
          />
        ))}
      </motion.div>
    </div>
  );
}
