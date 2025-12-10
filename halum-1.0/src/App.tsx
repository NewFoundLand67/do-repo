import React, { useState, useEffect, useCallback } from 'react';
import { toast, Toaster } from 'sonner';
import { Header } from '@/components/Header';
import { DragDropZone } from '@/components/DragDropZone';
import { QueryInput } from '@/components/QueryInput';
import { RetrieveButton } from '@/components/RetrieveButton';
import { OutputContainer } from '@/components/OutputContainer';
import { LinearGalleryView } from '@/components/LinearGalleryView';
import { ConversationalResponse } from '@/components/ConversationalResponse';
import { RestartButton } from '@/components/RestartButton';
import { PhotoLightboxNew } from '@/components/PhotoLightboxNew';
import { SearchResult, toSearchResult, ImportProgress } from '@/types/session';

// Initial empty state
const initialState = {
  folderPath: null as string | null,
  folderName: null as string | null,
  fileCount: 0,
  query: '',
  searchResults: [] as SearchResult[],
  aiResponse: null as string | null,
  isProcessing: false,
  isSearching: false,
  processingProgress: null as ImportProgress | null,
  outputExpanded: false,
  selectedPhotoIndex: -1,
  lightboxOpen: false,
};

function App() {
  // Session state (ephemeral - all in memory)
  const [state, setState] = useState(initialState);

  // Destructure for convenience
  const {
    folderPath,
    folderName,
    fileCount,
    query,
    searchResults,
    aiResponse,
    isProcessing,
    isSearching,
    processingProgress,
    outputExpanded,
    selectedPhotoIndex,
    lightboxOpen,
  } = state;

  // Selected photo for lightbox
  const selectedPhoto = selectedPhotoIndex >= 0 ? searchResults[selectedPhotoIndex] : null;

  // Listen for import progress events
  useEffect(() => {
    if (!window.ipcRenderer) return;

    const handleProgress = (_event: any, progress: ImportProgress) => {
      console.log('Import progress:', progress);
      setState(prev => ({
        ...prev,
        processingProgress: progress,
      }));

      // Check if Phase 1 is complete (files scanned)
      if (progress.phase === 1 &&
        (progress.current >= progress.total ||
          progress.status?.toLowerCase().includes('complete'))) {
        setState(prev => ({
          ...prev,
          isProcessing: false,
          fileCount: progress.total,
        }));
      }
    };

    window.ipcRenderer.on('import:progress', handleProgress);
    return () => {
      window.ipcRenderer.off('import:progress', handleProgress);
    };
  }, []);

  // Handle files selected from DragDropZone
  const handleFilesSelected = useCallback(async (paths: string[]) => {
    if (paths.length === 0) return;

    const path = paths[0];
    const name = path.split(/[/\\]/).pop() || 'Selected Folder';

    setState(prev => ({
      ...prev,
      folderPath: path,
      folderName: name,
      isProcessing: true,
      processingProgress: null,
      outputExpanded: false,
      searchResults: [],
      aiResponse: null,
    }));

    try {
      // Start the import process
      const result = await window.ipcRenderer.invoke('import:start', path);
      if (!result.success) {
        console.error('Import failed:', result.message);
        toast.error('Import Failed', {
          description: result.message || 'Failed to start import process'
        });
        setState(prev => ({ ...prev, isProcessing: false }));
      } else {
        toast.success('Import Started', {
          description: `Processing photos from ${name}`
        });
      }
      // Success handling is done via progress event listener
    } catch (error) {
      console.error('Import error:', error);
      toast.error('Import Error', {
        description: error instanceof Error ? error.message : 'Failed to start import'
      });
      setState(prev => ({ ...prev, isProcessing: false }));
    }
  }, []);

  // Handle search/retrieve
  const handleRetrieve = useCallback(async () => {
    if (!query.trim() || !folderPath) return;

    setState(prev => ({
      ...prev,
      isSearching: true,
      outputExpanded: true,
    }));

    try {
      const response = await window.ipcRenderer.invoke('chat:search', query.trim());
      console.log('Search response:', response);

      if (response.success && response.results) {
        const results: SearchResult[] = response.results.map(toSearchResult);

        toast.success('Search Complete', {
          description: `Found ${results.length} matching photo${results.length !== 1 ? 's' : ''}`
        });

        setState(prev => ({
          ...prev,
          searchResults: results,
          aiResponse: response.message || null,
          isSearching: false,
        }));
      } else {
        toast.info('No Results', {
          description: response.message || 'No photos matched your search'
        });
        setState(prev => ({
          ...prev,
          searchResults: [],
          aiResponse: response.message || 'No results found.',
          isSearching: false,
        }));
      }
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Search Failed', {
        description: error instanceof Error ? error.message : 'An error occurred while searching'
      });
      setState(prev => ({
        ...prev,
        isSearching: false,
        aiResponse: 'An error occurred while searching. Please try again.',
      }));
    }
  }, [query, folderPath]);

  // Handle query input change
  const handleQueryChange = useCallback((value: string) => {
    setState(prev => ({ ...prev, query: value }));
  }, []);

  // Handle photo click - open lightbox
  const handlePhotoClick = useCallback((photo: SearchResult) => {
    const index = searchResults.findIndex(r => r.path === photo.path);
    setState(prev => ({
      ...prev,
      selectedPhotoIndex: index,
      lightboxOpen: true,
    }));
  }, [searchResults]);

  // Handle show in folder
  const handleShowInFolder = useCallback(async (path: string) => {
    try {
      const result = await window.electron?.showItemInFolder(path);
      if (result && !result.success) {
        console.error('Failed to show in folder:', result.error);
        toast.error('Failed to Open Folder', {
          description: result.error || 'Could not open file location'
        });
      }
    } catch (error) {
      console.error('Error showing in folder:', error);
      toast.error('Error', {
        description: 'Failed to open file location'
      });
    }
  }, []);

  // Handle lightbox close
  const handleLightboxClose = useCallback(() => {
    setState(prev => ({
      ...prev,
      lightboxOpen: false,
      selectedPhotoIndex: -1,
    }));
  }, []);

  // Handle lightbox navigation
  const handleLightboxNext = useCallback(() => {
    setState(prev => ({
      ...prev,
      selectedPhotoIndex: Math.min(prev.selectedPhotoIndex + 1, prev.searchResults.length - 1),
    }));
  }, []);

  const handleLightboxPrevious = useCallback(() => {
    setState(prev => ({
      ...prev,
      selectedPhotoIndex: Math.max(prev.selectedPhotoIndex - 1, 0),
    }));
  }, []);

  // Handle session restart
  const handleRestart = useCallback(async () => {
    try {
      const result = await window.ipcRenderer?.invoke('session:reset');
      if (result?.success) {
        setState(initialState);
        toast.success('Session Reset', {
          description: 'All data cleared. Ready for new import.'
        });
      } else {
        toast.error('Reset Failed', {
          description: result?.error || 'Failed to reset session'
        });
      }
    } catch (error) {
      console.error('Reset error:', error);
      toast.error('Reset Error', {
        description: 'Failed to reset session'
      });
    }
  }, []);

  // Determine button states
  const canRetrieve = !isProcessing && !isSearching && query.trim().length > 0 && fileCount > 0;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Header */}
      <Header />

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">

          {/* Drag & Drop Zone */}
          <DragDropZone
            onFilesSelected={handleFilesSelected}
            fileCount={fileCount}
            isProcessing={isProcessing}
            folderName={folderName}
          />

          {/* Retrieve Button */}
          <div className="flex justify-center">
            <RetrieveButton
              onClick={handleRetrieve}
              disabled={!canRetrieve}
              isLoading={isSearching || isProcessing}
              progress={processingProgress}
            />
          </div>

          {/* Query Input */}
          <QueryInput
            value={query}
            onChange={handleQueryChange}
            onSubmit={handleRetrieve}
            disabled={isProcessing || fileCount === 0}
          />

          {/* Output Container (Animated) */}
          <OutputContainer isExpanded={outputExpanded}>
            {/* Linear Gallery View */}
            <LinearGalleryView
              results={searchResults}
              onPhotoClick={handlePhotoClick}
              onShowInFolder={handleShowInFolder}
              isLoading={isSearching}
            />

            {/* Conversational Response */}
            <ConversationalResponse
              message={aiResponse}
              resultCount={searchResults.length}
              query={query}
              isLoading={isSearching}
            />
          </OutputContainer>

          {/* Restart Button */}
          {(outputExpanded || fileCount > 0) && (
            <div className="flex justify-center pt-4">
              <RestartButton
                onClick={handleRestart}
                disabled={isProcessing || isSearching}
              />
            </div>
          )}
        </div>
      </main>

      {/* Photo Lightbox */}
      <PhotoLightboxNew
        isOpen={lightboxOpen}
        photo={selectedPhoto}
        onClose={handleLightboxClose}
        onShowInFolder={handleShowInFolder}
        onNext={handleLightboxNext}
        onPrevious={handleLightboxPrevious}
        hasNext={selectedPhotoIndex < searchResults.length - 1}
        hasPrevious={selectedPhotoIndex > 0}
      />

      {/* Toast Notifications */}
      <Toaster position="top-right" richColors closeButton />
    </div>
  );
}

export default App;
