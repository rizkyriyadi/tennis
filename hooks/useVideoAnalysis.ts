'use client';

import { useCallback, useRef, useState } from 'react';
import { useVideoStore } from '@/lib/stores/video.store';
import { useAnalysisStore } from '@/lib/stores/analysis.store';
import { analyzeMotion } from '@/lib/pipeline/motion';
import { analyzePose } from '@/lib/pipeline/pose';
import { analyzeAudio } from '@/lib/pipeline/audio';
import { scoreMoments } from '@/lib/pipeline/scorer';
import { extractClips } from '@/lib/pipeline/extractor';
import type { PipelineStage, PoseEvent, AudioEvent } from '@/lib/types/highlight';

export function useVideoAnalysis() {
    const videoUrl = useVideoStore((s) => s.videoUrl);
    const duration = useVideoStore((s) => s.duration);
    const settings = useAnalysisStore((s) => s.settings);
    const setStatus = useAnalysisStore((s) => s.setStatus);
    const setResult = useAnalysisStore((s) => s.setResult);
    const [isRunning, setIsRunning] = useState(false);
    const cancelledRef = useRef(false);

    const updateStage = useCallback(
        (stage: PipelineStage, progress: number) => {
            setStatus({
                stage,
                progress,
                stageProgress: { [stage]: progress },
            });
        },
        [setStatus]
    );

    const startAnalysis = useCallback(async () => {
        if (!videoUrl || isRunning) return;

        setIsRunning(true);
        cancelledRef.current = false;

        try {
            // Stage 1: Stabilizing (skip heavy processing, mark complete)
            updateStage('stabilizing', 0);
            // For browser-based analysis, we skip full stabilization
            // and work directly with the uploaded video
            await simulateProgress('stabilizing', 1500);

            if (cancelledRef.current) return;

            // Stage 2: Motion Analysis
            updateStage('motion', 0);
            const motionFrames = await analyzeMotion(
                videoUrl,
                settings.frameSampleRate,
                (p) => updateStage('motion', p)
            );

            if (cancelledRef.current) return;

            // Stage 3: Pose Estimation
            updateStage('pose', 0);
            let poseEvents: PoseEvent[] = [];
            if (settings.enablePose) {
                try {
                    poseEvents = await analyzePose(
                        videoUrl,
                        settings.frameSampleRate,
                        (p) => updateStage('pose', p)
                    );
                } catch {
                    console.warn('Pose analysis failed, continuing without it');
                    updateStage('pose', 100);
                }
            } else {
                await simulateProgress('pose', 500);
            }

            if (cancelledRef.current) return;

            // Stage 4: Audio Analysis
            updateStage('audio', 0);
            let audioEvents: AudioEvent[] = [];
            if (settings.enableAudio) {
                try {
                    audioEvents = await analyzeAudio(
                        videoUrl,
                        (p) => updateStage('audio', p)
                    );
                } catch {
                    console.warn('Audio analysis failed, continuing without it');
                    updateStage('audio', 100);
                }
            } else {
                await simulateProgress('audio', 500);
            }

            if (cancelledRef.current) return;

            // Stage 5: Score Fusion
            updateStage('scoring', 0);
            const moments = scoreMoments(
                motionFrames,
                poseEvents,
                audioEvents,
                settings,
                duration
            );
            updateStage('scoring', 100);

            if (cancelledRef.current) return;

            // Stage 6: Clip Extraction
            updateStage('extracting', 0);
            const momentsWithClips = await extractClips(
                videoUrl,
                moments,
                (p) => updateStage('extracting', p)
            );

            // Done!
            setResult({
                videoId: `video-${Date.now()}`,
                videoDuration: duration,
                moments: momentsWithClips,
                processedAt: new Date(),
            });
            updateStage('done', 100);
        } catch (error) {
            const message =
                error instanceof Error ? error.message : 'Analysis failed';
            setStatus({ stage: 'error', progress: 0, error: message });
        } finally {
            setIsRunning(false);
        }
    }, [videoUrl, duration, settings, isRunning, updateStage, setStatus, setResult]);

    const cancelAnalysis = useCallback(() => {
        cancelledRef.current = true;
        setIsRunning(false);
        setStatus({ stage: 'idle', progress: 0 });
    }, [setStatus]);

    /** Simulate progress for quick stages */
    async function simulateProgress(
        stage: PipelineStage,
        durationMs: number
    ) {
        const steps = 10;
        for (let i = 0; i <= steps; i++) {
            if (cancelledRef.current) return;
            updateStage(stage, (i / steps) * 100);
            await new Promise((r) => setTimeout(r, durationMs / steps));
        }
    }

    return { startAnalysis, cancelAnalysis, isRunning };
}
