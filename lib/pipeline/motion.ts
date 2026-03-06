import type { MotionFrame } from '@/lib/types/highlight';

type ProgressCallback = (progress: number) => void;

/**
 * Analyze motion using frame-to-frame difference (simplified optical flow).
 * Uses canvas-based pixel differencing when OpenCV.js is not available.
 * For each pair of consecutive frames, computes the mean absolute pixel difference.
 */
export async function analyzeMotion(
    videoUrl: string,
    sampleRate: number = 3,
    onProgress?: ProgressCallback
): Promise<MotionFrame[]> {
    const motionFrames: MotionFrame[] = [];

    return new Promise((resolve, reject) => {
        const video = document.createElement('video');
        video.crossOrigin = 'anonymous';
        video.muted = true;
        video.playsInline = true;

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        if (!ctx) {
            reject(new Error('Canvas context not available'));
            return;
        }

        video.onloadedmetadata = async () => {
            const duration = video.duration;
            const fps = 30;
            const totalFrames = Math.floor(duration * fps);
            const framesToSample = Math.floor(totalFrames / sampleRate);

            // Downscale for performance
            canvas.width = Math.min(video.videoWidth, 320);
            canvas.height = Math.floor(canvas.width * (video.videoHeight / video.videoWidth));

            let prevFrame: ImageData | null = null;
            let maxDiff = 0;
            const rawScores: { timestamp: number; diff: number }[] = [];

            for (let i = 0; i < framesToSample; i++) {
                const time = (i * sampleRate) / fps;
                video.currentTime = time;

                await new Promise<void>((res) => {
                    video.onseeked = () => {
                        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                        const currentFrame = ctx.getImageData(0, 0, canvas.width, canvas.height);

                        if (prevFrame) {
                            const diff = computeFrameDifference(prevFrame, currentFrame);
                            rawScores.push({ timestamp: time, diff });
                            if (diff > maxDiff) maxDiff = diff;
                        }

                        prevFrame = currentFrame;
                        onProgress?.(Math.round((i / framesToSample) * 100));
                        res();
                    };
                });
            }

            // Normalize scores to 0-1
            for (const score of rawScores) {
                motionFrames.push({
                    timestamp: score.timestamp,
                    score: maxDiff > 0 ? score.diff / maxDiff : 0,
                });
            }

            onProgress?.(100);
            resolve(motionFrames);
        };

        video.onerror = () => reject(new Error('Failed to load video for motion analysis'));
        video.src = videoUrl;
    });
}

/**
 * Compute mean absolute pixel difference between two frames.
 */
function computeFrameDifference(frame1: ImageData, frame2: ImageData): number {
    const len = frame1.data.length;
    let totalDiff = 0;
    const pixelCount = len / 4;

    for (let i = 0; i < len; i += 4) {
        // Compare RGB channels (skip alpha)
        const dr = Math.abs(frame1.data[i] - frame2.data[i]);
        const dg = Math.abs(frame1.data[i + 1] - frame2.data[i + 1]);
        const db = Math.abs(frame1.data[i + 2] - frame2.data[i + 2]);
        totalDiff += (dr + dg + db) / 3;
    }

    return totalDiff / pixelCount; // Mean absolute diff per pixel (0-255)
}
