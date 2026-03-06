'use client';

import { useCallback, useRef, useState } from 'react';
import { useVideoStore } from '@/lib/stores/video.store';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const ACCEPTED_TYPES = [
    'video/mp4',
    'video/quicktime',
    'video/x-msvideo',
    'video/webm',
    'video/avi',
];
const MAX_FILE_SIZE = 2 * 1024 * 1024 * 1024; // 2GB
const ACCEPTED_EXTENSIONS = '.mp4,.mov,.avi,.webm';

export function VideoUpload() {
    const { file, videoUrl, setFile, setDuration, clear } = useVideoStore();
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);

    const validateFile = useCallback((f: File): string | null => {
        if (f.size > MAX_FILE_SIZE) {
            return `File too large (${(f.size / (1024 * 1024 * 1024)).toFixed(1)}GB). Maximum is 2GB.`;
        }
        const ext = f.name.split('.').pop()?.toLowerCase();
        if (!ext || !['mp4', 'mov', 'avi', 'webm'].includes(ext)) {
            return `Unsupported format (.${ext}). Please use MP4, MOV, AVI, or WebM.`;
        }
        return null;
    }, []);

    const handleFile = useCallback(
        (f: File) => {
            const validationError = validateFile(f);
            if (validationError) {
                setError(validationError);
                return;
            }
            setError(null);
            setFile(f);
        },
        [validateFile, setFile]
    );

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setIsDragging(false);
            const f = e.dataTransfer.files[0];
            if (f) handleFile(f);
        },
        [handleFile]
    );

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback(() => {
        setIsDragging(false);
    }, []);

    const handleInputChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
        },
        [handleFile]
    );

    const handleVideoLoad = useCallback(() => {
        if (videoRef.current) {
            setDuration(videoRef.current.duration);
        }
    }, [setDuration]);

    if (file && videoUrl) {
        return (
            <div className="space-y-3">
                <div className="relative rounded-lg overflow-hidden bg-black/50 border border-white/5">
                    <video
                        ref={videoRef}
                        src={videoUrl}
                        controls
                        className="w-full max-h-[250px] object-contain"
                        onLoadedMetadata={handleVideoLoad}
                    />
                </div>
                <div className="flex items-center justify-between">
                    <div className="min-w-0">
                        <p className="text-sm font-medium truncate text-foreground">
                            {file.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {(file.size / (1024 * 1024)).toFixed(1)} MB
                        </p>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                            clear();
                            setError(null);
                        }}
                        className="text-muted-foreground hover:text-destructive shrink-0"
                    >
                        Remove
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => fileInputRef.current?.click()}
                className={`
          relative flex flex-col items-center justify-center
          border-2 border-dashed rounded-xl p-8 cursor-pointer
          transition-all duration-300 min-h-[200px]
          ${isDragging
                        ? 'border-court bg-court/5 scale-[1.01]'
                        : 'border-white/10 hover:border-white/20 hover:bg-white/[0.02]'
                    }
        `}
            >
                <div className="flex flex-col items-center gap-3 text-center">
                    <div
                        className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${isDragging ? 'bg-court/10' : 'bg-white/5'
                            }`}
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            className={isDragging ? 'text-court' : 'text-muted-foreground'}
                        >
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="17 8 12 3 7 8" />
                            <line x1="12" y1="3" x2="12" y2="15" />
                        </svg>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-foreground">
                            {isDragging ? 'Drop your video here' : 'Drag & drop your match video'}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                            MP4, MOV, AVI, or WebM • Max 2GB
                        </p>
                    </div>
                    <Button variant="outline" size="sm" className="mt-1" type="button">
                        Browse Files
                    </Button>
                </div>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept={ACCEPTED_EXTENSIONS}
                    onChange={handleInputChange}
                    className="hidden"
                />
            </div>
            {error && (
                <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
                    {error}
                </div>
            )}
        </div>
    );
}
