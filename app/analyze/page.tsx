'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useVideoStore } from '@/lib/stores/video.store';
import { useAnalysisStore } from '@/lib/stores/analysis.store';
import { useVideoAnalysis } from '@/hooks/useVideoAnalysis';
import { VideoUpload } from '@/components/upload/video-upload';
import { SettingsPanel } from '@/components/analyzer/settings-panel';
import { PipelineProgress } from '@/components/analyzer/pipeline-progress';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

export default function AnalyzePage() {
    const router = useRouter();
    const { file, videoUrl } = useVideoStore();
    const { status, result, reset } = useAnalysisStore();
    const { startAnalysis, cancelAnalysis, isRunning } = useVideoAnalysis();

    // Redirect to highlights when done
    useEffect(() => {
        if (status.stage === 'done' && result) {
            const timer = setTimeout(() => {
                router.push('/highlights');
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, [status.stage, result, router]);

    const isAnalyzing =
        status.stage !== 'idle' &&
        status.stage !== 'done' &&
        status.stage !== 'error';

    return (
        <div className="min-h-screen flex flex-col">
            {/* Nav */}
            <nav className="flex items-center justify-between px-6 py-4 border-b border-white/5 shrink-0">
                <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                    <div className="w-7 h-7 rounded-lg bg-court/20 flex items-center justify-center">
                        <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="text-court"
                        >
                            <circle cx="12" cy="12" r="10" />
                            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                        </svg>
                    </div>
                    <span className="font-semibold text-sm text-foreground tracking-tight">
                        Rally
                    </span>
                </Link>
                <div className="flex items-center gap-2">
                    {result && (
                        <Link
                            href="/highlights"
                            className="text-xs text-court hover:text-court-light transition-colors"
                        >
                            View Highlights →
                        </Link>
                    )}
                </div>
            </nav>

            {/* Main two-column layout */}
            <div className="flex-1 flex overflow-hidden">
                {/* Left Sidebar */}
                <aside className="w-80 border-r border-white/5 p-5 overflow-y-auto shrink-0 space-y-5">
                    <div>
                        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                            Video
                        </h2>
                        <VideoUpload />
                    </div>

                    {file && (
                        <>
                            <Separator className="bg-white/5" />
                            <SettingsPanel />
                        </>
                    )}
                </aside>

                {/* Right Main Area */}
                <main className="flex-1 p-6 overflow-y-auto">
                    {/* Empty State */}
                    {!file && (
                        <div className="h-full flex flex-col items-center justify-center text-center">
                            <div className="w-20 h-20 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-center mb-6">
                                <svg
                                    width="32"
                                    height="32"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1"
                                    className="text-muted-foreground/30"
                                >
                                    <rect x="2" y="2" width="20" height="20" rx="2.18" />
                                    <line x1="7" y1="2" x2="7" y2="22" />
                                    <line x1="17" y1="2" x2="17" y2="22" />
                                    <line x1="2" y1="12" x2="22" y2="12" />
                                    <line x1="2" y1="7" x2="7" y2="7" />
                                    <line x1="2" y1="17" x2="7" y2="17" />
                                    <line x1="17" y1="7" x2="22" y2="7" />
                                    <line x1="17" y1="17" x2="22" y2="17" />
                                </svg>
                            </div>
                            <h2 className="text-lg font-semibold text-foreground mb-2">
                                No video loaded
                            </h2>
                            <p className="text-sm text-muted-foreground max-w-sm">
                                Upload a tennis match recording using the panel on the left to
                                get started with analysis.
                            </p>
                        </div>
                    )}

                    {/* Video uploaded, not yet analyzing */}
                    {file && !isAnalyzing && status.stage === 'idle' && (
                        <div className="space-y-6 animate-fade-in">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-lg font-semibold text-foreground">
                                        Ready to Analyze
                                    </h2>
                                    <p className="text-sm text-muted-foreground">
                                        Your video is loaded. Click below to start the analysis
                                        pipeline.
                                    </p>
                                </div>
                            </div>

                            {/* Large video preview */}
                            {videoUrl && (
                                <div className="rounded-xl overflow-hidden bg-black/30 border border-white/5">
                                    <video
                                        src={videoUrl}
                                        controls
                                        className="w-full max-h-[500px] object-contain"
                                    />
                                </div>
                            )}

                            <div className="flex gap-3">
                                <Button
                                    onClick={startAnalysis}
                                    className="bg-court hover:bg-court-dark text-black font-semibold px-6"
                                    size="lg"
                                >
                                    <svg
                                        width="18"
                                        height="18"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        className="mr-2"
                                    >
                                        <polygon points="5 3 19 12 5 21 5 3" />
                                    </svg>
                                    Start Analysis
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* Analyzing */}
                    {isAnalyzing && (
                        <div className="max-w-lg mx-auto py-12 space-y-8 animate-fade-in">
                            <div className="text-center space-y-2">
                                <div className="inline-flex w-16 h-16 rounded-2xl bg-court/10 items-center justify-center mb-2 animate-pulse-glow">
                                    <svg
                                        width="24"
                                        height="24"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.5"
                                        className="text-court"
                                    >
                                        <path d="M2 12h4l3-9 4 18 3-9h4" />
                                    </svg>
                                </div>
                                <h2 className="text-lg font-semibold text-foreground">
                                    Analyzing Your Match
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    Processing video frames to detect highlights...
                                </p>
                            </div>

                            <PipelineProgress />

                            <div className="flex justify-center">
                                <Button
                                    variant="ghost"
                                    onClick={cancelAnalysis}
                                    className="text-muted-foreground hover:text-destructive text-sm"
                                >
                                    Cancel Analysis
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* Error State */}
                    {status.stage === 'error' && (
                        <div className="max-w-lg mx-auto py-12 space-y-6 animate-fade-in text-center">
                            <div className="inline-flex w-16 h-16 rounded-2xl bg-destructive/10 items-center justify-center mb-2">
                                <svg
                                    width="24"
                                    height="24"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className="text-destructive"
                                >
                                    <circle cx="12" cy="12" r="10" />
                                    <line x1="15" y1="9" x2="9" y2="15" />
                                    <line x1="9" y1="9" x2="15" y2="15" />
                                </svg>
                            </div>
                            <h2 className="text-lg font-semibold text-foreground">
                                Analysis Failed
                            </h2>
                            <p className="text-sm text-destructive">{status.error}</p>
                            <div className="flex gap-3 justify-center">
                                <Button
                                    onClick={() => {
                                        reset();
                                        startAnalysis();
                                    }}
                                    className="bg-court hover:bg-court-dark text-black font-semibold"
                                >
                                    Retry Analysis
                                </Button>
                                <Button
                                    variant="ghost"
                                    onClick={reset}
                                    className="text-muted-foreground"
                                >
                                    Reset
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* Done — transitioning to highlights */}
                    {status.stage === 'done' && (
                        <div className="max-w-lg mx-auto py-12 space-y-6 animate-fade-in text-center">
                            <div className="inline-flex w-16 h-16 rounded-2xl bg-court/10 items-center justify-center mb-2">
                                <svg
                                    width="28"
                                    height="28"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className="text-court"
                                >
                                    <path d="M20 6L9 17l-5-5" />
                                </svg>
                            </div>
                            <h2 className="text-lg font-semibold text-foreground">
                                Analysis Complete!
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Found{' '}
                                <span className="font-mono text-court">
                                    {result?.moments.length ?? 0}
                                </span>{' '}
                                highlight moments. Redirecting to review...
                            </p>
                            <div className="flex justify-center">
                                <div className="w-6 h-6 border-2 border-court border-t-transparent rounded-full animate-spin" />
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
