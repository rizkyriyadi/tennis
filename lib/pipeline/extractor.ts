import type { HighlightMoment, ExportSettings } from '@/lib/types/highlight';

type ProgressCallback = (progress: number) => void;

/**
 * Extract individual clips from the video for each highlight moment.
 */
export async function extractClips(
    videoUrl: string,
    moments: HighlightMoment[],
    onProgress?: ProgressCallback
): Promise<HighlightMoment[]> {
    const updatedMoments = [...moments];

    for (let i = 0; i < updatedMoments.length; i++) {
        const moment = updatedMoments[i];

        try {
            const clipBlob = await extractSingleClip(
                videoUrl,
                moment.startTime,
                moment.endTime
            );

            updatedMoments[i] = {
                ...moment,
                clipBlob,
                clipUrl: URL.createObjectURL(clipBlob),
            };
        } catch {
            // If clip extraction fails, continue with remaining clips
            console.warn(`Failed to extract clip at ${moment.timestamp}s`);
        }

        onProgress?.(Math.round(((i + 1) / updatedMoments.length) * 100));
    }

    return updatedMoments;
}

/**
 * Extract a single clip from a video using canvas-based recording.
 * Falls back to this method when ffmpeg.wasm clip extraction is not available.
 */
async function extractSingleClip(
    videoUrl: string,
    startTime: number,
    endTime: number
): Promise<Blob> {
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

        video.onloadedmetadata = () => {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;

            // Use MediaRecorder to capture the clip
            const stream = canvas.captureStream(30);
            const recorder = new MediaRecorder(stream, {
                mimeType: 'video/webm;codecs=vp9',
                videoBitsPerSecond: 5000000, // 5Mbps
            });

            const chunks: Blob[] = [];
            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) chunks.push(e.data);
            };

            recorder.onstop = () => {
                const blob = new Blob(chunks, { type: 'video/webm' });
                resolve(blob);
            };

            video.currentTime = startTime;
            video.onseeked = () => {
                recorder.start();
                video.muted = true;
                video.play();

                const drawFrame = () => {
                    if (video.currentTime >= endTime || video.ended) {
                        video.pause();
                        recorder.stop();
                        return;
                    }
                    ctx.drawImage(video, 0, 0);
                    requestAnimationFrame(drawFrame);
                };
                drawFrame();
            };
        };

        video.onerror = () => reject(new Error('Failed to load video for clip extraction'));
        video.src = videoUrl;
    });
}

/**
 * Stitch multiple clips into a single highlight reel.
 */
export async function stitchHighlightReel(
    moments: HighlightMoment[],
    exportSettings: ExportSettings,
    onProgress?: ProgressCallback
): Promise<Blob> {
    const includedMoments = moments.filter((m) => m.included && m.clipBlob);

    if (includedMoments.length === 0) {
        throw new Error('No clips selected for export');
    }

    onProgress?.(5);

    try {
        // Try using ffmpeg.wasm for proper stitching
        const { FFmpeg } = await import('@ffmpeg/ffmpeg');
        const ffmpeg = new FFmpeg();
        await ffmpeg.load();

        onProgress?.(15);

        // Write all clips to ffmpeg virtual filesystem
        const fileList: string[] = [];
        for (let i = 0; i < includedMoments.length; i++) {
            const moment = includedMoments[i];
            if (!moment.clipBlob) continue;

            const fileName = `clip_${i}.webm`;
            const buffer = await moment.clipBlob.arrayBuffer();
            await ffmpeg.writeFile(fileName, new Uint8Array(buffer));
            fileList.push(fileName);

            onProgress?.(15 + Math.round((i / includedMoments.length) * 30));
        }

        // Create concat file
        const concatContent = fileList.map((f) => `file '${f}'`).join('\n');
        await ffmpeg.writeFile(
            'concat.txt',
            new TextEncoder().encode(concatContent)
        );

        onProgress?.(50);

        // Determine resolution
        const scale =
            exportSettings.resolution === '720p'
                ? 'scale=1280:720'
                : 'scale=1920:1080';

        // Stitch clips
        await ffmpeg.exec([
            '-f', 'concat',
            '-safe', '0',
            '-i', 'concat.txt',
            '-vf', scale,
            '-c:v', 'libx264',
            '-preset', 'fast',
            '-crf', '23',
            'output.mp4',
        ]);

        onProgress?.(90);

        const outputData = await ffmpeg.readFile('output.mp4');

        onProgress?.(100);

        if (outputData instanceof Uint8Array) {
            return new Blob([outputData as any], { type: 'video/mp4' });
        }
        throw new Error('Unexpected output format from ffmpeg');
    } catch {
        // Fallback: concatenate webm blobs directly
        onProgress?.(50);

        const blobs = includedMoments
            .filter((m) => m.clipBlob)
            .map((m) => m.clipBlob!);

        onProgress?.(100);
        return new Blob(blobs, { type: 'video/webm' });
    }
}
