'use client';

import { useState, useCallback, useRef } from 'react';

export function useMediaPipe() {
    const [loaded, setLoaded] = useState(false);
    const [loading, setLoading] = useState(false);
    const poseRef = useRef<any>(null);

    const load = useCallback(async () => {
        if (poseRef.current) return poseRef.current;

        setLoading(true);
        try {
            const mediapipe = await import('@mediapipe/pose' as any);
            const pose = new mediapipe.Pose({
                locateFile: (file: string) =>
                    `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`,
            });

            pose.setOptions({
                modelComplexity: 1,
                smoothLandmarks: true,
                minDetectionConfidence: 0.5,
                minTrackingConfidence: 0.5,
            });

            poseRef.current = pose;
            setLoaded(true);
            return pose;
        } catch (error) {
            console.error('Failed to load MediaPipe Pose:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    return { pose: poseRef.current, loaded, loading, load };
}
