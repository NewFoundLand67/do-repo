import React, { useState } from 'react';
import { Upload, FolderOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface DragDropZoneProps {
  onFilesSelected: (paths: string[]) => void;
  fileCount: number;
  isProcessing: boolean;
  folderName: string | null;
}

// Standard image formats
const STANDARD_FORMATS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.heic', '.heif', '.avif', '.bmp', '.tiff', '.tif'];

// RAW formats from various camera manufacturers
const RAW_FORMATS = [
  '.raw',   // Generic RAW
  '.cr2', '.cr3',  // Canon
  '.nef', '.nrw',  // Nikon
  '.arw', '.srf', '.sr2',  // Sony
  '.dng',   // Adobe Digital Negative (universal)
  '.orf',   // Olympus
  '.pef',   // Pentax
  '.raf',   // Fujifilm
  '.rw2',   // Panasonic
  '.rwl',   // Leica
  '.srw',   // Samsung
  '.x3f',   // Sigma
  '.3fr',   // Hasselblad
  '.erf',   // Epson
  '.kdc', '.dcr',  // Kodak
];

const VALID_EXTENSIONS = [...STANDARD_FORMATS, ...RAW_FORMATS];

function getExtension(filename: string): string {
  const idx = filename.lastIndexOf('.');
  return idx >= 0 ? filename.substring(idx).toLowerCase() : '';
}

export function DragDropZone({ onFilesSelected, fileCount, isProcessing, folderName }: DragDropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const items = Array.from(e.dataTransfer.files);
    if (items.length === 0) return;

    // Filter for valid image files
    const imagePaths = items
      .filter(file => VALID_EXTENSIONS.includes(getExtension(file.name)))
      .map(file => (file as any).path)
      .filter(Boolean);

    // If we got image files directly, use them
    if (imagePaths.length > 0) {
      onFilesSelected(imagePaths);
      return;
    }

    // Otherwise, assume it's a folder and get its path
    const firstItem = items[0] as any;
    if (firstItem.path) {
      // Use the exact path of the dropped item (folder)
      onFilesSelected([firstItem.path]);
    }
  };

  const handleBrowseFolder = async () => {
    try {
      const folderPath = await window.ipcRenderer.invoke('dialog:openFolder');
      if (folderPath) {
        onFilesSelected([folderPath]);
      }
    } catch (error) {
      console.error('Failed to open folder dialog:', error);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        w-full border-2 border-dashed rounded-xl p-8
        transition-all duration-300
        ${isDragOver
          ? 'border-primary bg-primary/10 scale-[1.01]'
          : 'border-border/50 bg-surface/30 hover:border-primary/50 hover:bg-surface/50'
        }
        ${isProcessing ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}
      `}
    >
      <div className="flex flex-col items-center justify-center text-center space-y-4">
        {/* Icon */}
        <div className={`
          w-16 h-16 rounded-full flex items-center justify-center
          transition-colors duration-300
          ${isDragOver ? 'bg-primary/20' : 'bg-muted/30'}
        `}>
          {isDragOver ? (
            <FolderOpen className="w-8 h-8 text-primary" />
          ) : (
            <Upload className="w-8 h-8 text-muted-foreground" />
          )}
        </div>

        {/* Text */}
        <div>
          <h3 className="text-lg font-semibold mb-1">
            {isDragOver ? 'Drop to upload' : 'Drop Files Here'}
          </h3>
          <p className="text-sm text-muted-foreground">
            Drag & drop your images or folders
          </p>
        </div>

        {/* Browse Button */}
        <Button
          variant="outline"
          onClick={handleBrowseFolder}
          disabled={isProcessing}
          className="mt-2"
        >
          <FolderOpen className="w-4 h-4 mr-2" />
          Browse Folder
        </Button>

        {/* Supported Formats */}
        <p className="text-xs text-muted-foreground">
          Supported: JPG, PNG, GIF, WEBP, HEIC, RAW (CR2, NEF, ARW, DNG, etc.)
        </p>

        {/* Status Display */}
        {folderName && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-full">
            <FolderOpen className="w-4 h-4 text-primary" />
            <span className="text-sm text-primary font-medium">{folderName}</span>
            {fileCount > 0 && (
              <span className="text-xs text-primary/70">({fileCount} images)</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
