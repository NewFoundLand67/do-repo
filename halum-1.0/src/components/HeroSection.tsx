import React, { useEffect, useState } from 'react';
import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const PLACEHOLDER_PHRASES = [
    "Sort by date and time",
    "Find the photos I took of the eiffel tower",
    "I want all the photos I took of my Mom, she looks like this",
    "Show me photos from last summer",
    "Group photos by location",
    "Find photos with red cars",
    "Organize my vacation photos"
];

interface HeroSectionProps {
    onOrganizeComplete?: (prompt: string) => void;
}

export function HeroSection({ onOrganizeComplete }: HeroSectionProps) {
    const [isDragOver, setIsDragOver] = React.useState(false);
    const [isProcessing, setIsProcessing] = React.useState(false);
    const [isSuccess, setIsSuccess] = React.useState(false);
    const [placeholderIndex, setPlaceholderIndex] = useState(0);
    const [fadeOpacity, setFadeOpacity] = useState(1);
    const [droppedPath, setDroppedPath] = useState<string | null>(null);
    const [prompt, setPrompt] = useState('');
    const [importProgress, setImportProgress] = useState<{
        phase: 1 | 2;
        current: number;
        total: number;
        status: string;
    } | null>(null);

    // Placeholder rotation logic
    useEffect(() => {
        const interval = setInterval(() => {
            setFadeOpacity(0); // Fade out

            setTimeout(() => {
                setPlaceholderIndex((prev) => (prev + 1) % PLACEHOLDER_PHRASES.length);
                setFadeOpacity(1); // Fade in
            }, 200); // Wait for fade out (200ms)

        }, 3000); // Change every 3 seconds

        return () => clearInterval(interval);
    }, []);

    // Listen for import progress updates
    useEffect(() => {
        const handleProgress = (_event: any, progress: any) => {
            console.log('📊 Import progress update:', progress);
            setImportProgress(progress);

            // Check if Phase 1 is complete
            const isPhase1Complete = progress.phase === 1 && (
                progress.current >= progress.total ||
                progress.status?.toLowerCase().includes('complete') ||
                progress.status?.toLowerCase().includes('ready')
            );

            console.log('🔍 Phase 1 complete check:', {
                isPhase1Complete,
                phase: progress.phase,
                current: progress.current,
                total: progress.total,
                status: progress.status,
                hasCallback: !!onOrganizeComplete,
                currentPrompt: prompt
            });

            if (isPhase1Complete) {
                console.log('✅ Phase 1 detected complete in HeroSection');
                // Phase 1 complete - show success and trigger callback
                setIsProcessing(false);
                setIsSuccess(true);

                // Call the callback with the prompt
                if (onOrganizeComplete && prompt) {
                    console.log('📝 Passing prompt to gallery:', prompt);
                    setTimeout(() => {
                        onOrganizeComplete(prompt);
                    }, 1000); // Small delay for UX
                } else {
                    console.warn('⚠️ Cannot navigate to gallery:', {
                        hasCallback: !!onOrganizeComplete,
                        hasPrompt: !!prompt,
                        prompt
                    });
                }

                setTimeout(() => {
                    setIsSuccess(false);
                    setImportProgress(null);
                }, 3000);
            } else if (progress.phase === 1 && progress.current < progress.total) {
                // Still processing Phase 1
                setIsProcessing(true);
            }
        };

        if (window.ipcRenderer) {
            window.ipcRenderer.on('import:progress', handleProgress);
            return () => {
                window.ipcRenderer.off('import:progress', handleProgress);
            };
        }
    }, [onOrganizeComplete, prompt]); // Include prompt in dependencies

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = () => {
        setIsDragOver(false);
    };

    const handleDrop = async (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);

        const files = Array.from(e.dataTransfer.files);
        if (files.length === 0) return;

        // Get the path of the first file
        const firstFilePath = (files[0] as any).path;

        if (firstFilePath) {
            // Extract the parent directory from the file path
            const parentDir = firstFilePath.substring(0, firstFilePath.lastIndexOf('\\'));
            console.log('Dropped files from folder:', parentDir);
            setDroppedPath(parentDir);
        }
    };

    const handleBrowseFolder = async () => {
        try {
            const folderPath = await window.ipcRenderer.invoke('dialog:openFolder');
            if (folderPath) {
                console.log('Selected folder:', folderPath);
                setDroppedPath(folderPath);
            }
        } catch (error) {
            console.error('Failed to open folder dialog:', error);
        }
    };

    const handleOrganize = async () => {
        if (!droppedPath || !prompt.trim()) return;

        console.log('🚀 Starting import with path:', droppedPath);
        console.log('📝 Organization prompt:', prompt);

        setIsProcessing(true);
        setImportProgress(null);

        try {
            const result = await window.ipcRenderer.invoke('import:start', droppedPath);

            if (!result.success) {
                console.error('Import failed:', result.message);
                setIsProcessing(false);
            }
            // Success state is now handled by the progress event listener
        } catch (error) {
            console.error('Import error:', error);
            setIsProcessing(false);
        }
    };

    return (
        <div className="min-h-full bg-background flex items-center justify-center p-8 relative">
            <div className="max-w-6xl w-full">
                {/* Hero Content */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    {/* Left Side - Text Content */}
                    <div className="space-y-6">
                        {/* Main Heading */}
                        <div>
                            <h1 className="text-5xl font-bold leading-tight mb-2">
                                Organize, Retrieve,<br />
                                <span className="text-primary">Simplify</span> - Halum
                            </h1>
                        </div>

                        {/* Description */}
                        <p className="text-lg text-muted-foreground max-w-md leading-relaxed">
                            Drop your files and describe how you want them organized. AI does the rest.
                        </p>

                        {/* Feature Pills */}
                        <div className="flex gap-4">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-success"></div>
                                <span className="text-sm text-muted-foreground">Local Processing</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-primary"></div>
                                <span className="text-sm text-muted-foreground">Instant Results</span>
                            </div>
                        </div>
                    </div>

                    {/* Right Side - Drop Zone */}
                    <div className="space-y-6">
                        {/* Drop Zone */}
                        <div
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            className={`
                                relative border-2 border-dashed rounded-2xl p-12
                                transition-all duration-300 theme-transition
                                ${isDragOver
                                    ? 'border-primary bg-primary/5'
                                    : 'border-border bg-surface/50'
                                }
                                hover:border-primary cursor-pointer
                            `}
                        >
                            <div className="flex flex-col items-center justify-center text-center space-y-4">
                                {/* Upload Icon */}
                                <div className="w-16 h-16 rounded-full bg-muted/30 flex items-center justify-center">
                                    <Upload className="w-8 h-8 text-muted-foreground" />
                                </div>

                                {/* Text */}
                                <div>
                                    <h3 className="text-xl font-semibold mb-2">Drop Files Here</h3>
                                    <p className="text-sm text-muted-foreground">
                                        Drag & drop your images or folders
                                    </p>
                                </div>

                                {/* Browse Button */}
                                <Button
                                    variant="outline"
                                    onClick={handleBrowseFolder}
                                    className="mt-2"
                                >
                                    Browse Folder
                                </Button>

                                {/* Supported Formats */}
                                <p className="text-xs text-muted-foreground">
                                    Supported: PNG, JPG, GIF, WEBP, RAW, HEIC
                                </p>

                                {/* Show selected path */}
                                {droppedPath && (
                                    <p className="text-xs text-primary font-medium mt-2">
                                        📁 {droppedPath.split('\\').pop()}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Input Field with Fading Placeholder */}
                        <div className="space-y-2">
                            <label htmlFor="organization" className="text-sm font-medium">
                                How should we organize?
                            </label>
                            <div className="relative">
                                <Input
                                    id="organization"
                                    value={prompt}
                                    onChange={(e) => setPrompt(e.target.value)}
                                    className="h-14 text-base"
                                    placeholder=""
                                    disabled={!droppedPath || isProcessing}
                                />

                                {/* Custom Fading Placeholder */}
                                {!prompt && (
                                    <div
                                        className="absolute inset-0 flex items-center px-3 pointer-events-none text-muted-foreground transition-opacity duration-200"
                                        style={{ opacity: fadeOpacity }}
                                    >
                                        {PLACEHOLDER_PHRASES[placeholderIndex]}
                                    </div>
                                )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {droppedPath ? 'Describe your preferred organization method' : 'Drop files first to enable'}
                            </p>
                        </div>

                        {/* CTA Button */}
                        <Button
                            size="lg"
                            variant={isSuccess ? 'success' : 'default'}
                            className="w-full"
                            onClick={handleOrganize}
                            disabled={!droppedPath || !prompt.trim() || isProcessing}
                        >
                            {isProcessing && (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            )}
                            {isSuccess && <span>✓</span>}
                            {!isProcessing && !isSuccess && <span>🚀</span>}
                            {isProcessing
                                ? importProgress
                                    ? `Processing... (${importProgress.current}/${importProgress.total})`
                                    : 'Processing...'
                                : isSuccess ? 'Success!' : 'Organize Files'
                            }
                        </Button>
                    </div>
                </div>

                {/* Feature Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20">
                    <FeatureCard
                        icon="📄"
                        title="Local First"
                        description="All processing happens on your device. Your data stays private and secure."
                    />
                    <FeatureCard
                        icon="⚡"
                        title="Smart AI"
                        description="Advanced AI understands your files and organizes them intelligently."
                    />
                    <FeatureCard
                        icon="🚀"
                        title="Lightning Fast"
                        description="Get organized in seconds. Instant processing and results."
                    />
                </div>
            </div>
        </div>
    );
}

interface FeatureCardProps {
    icon: string;
    title: string;
    description: string;
}

function FeatureCard({ icon, title, description }: FeatureCardProps) {
    return (
        <div className="p-6 rounded-xl border border-border bg-surface/50 theme-transition hover:-translate-y-1 transition-transform duration-300">
            <div className="text-4xl mb-4">{icon}</div>
            <h3 className="text-lg font-semibold mb-2">{title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
        </div>
    );
}
