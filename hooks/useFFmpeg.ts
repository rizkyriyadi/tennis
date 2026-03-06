'use client';

import { useState, useCallback, useRef } from 'react';

interface FFmpegInstance {
    load: () => Promise<void>;
    exec: (args: string[]) => Promise<number>;
    writeFile: (name: string, data: Uint8Array) => Promise<void>;
    readFile: (name: string) => Promise<Uint8Array | string>;
    on: (event: string, callback: (...args: any[]) => void) => void;
}

export function useFFmpeg() {
    const [loaded, setLoaded] = useState(false);
    const [loading, setLoading] = useState(false);
    const ffmpegRef = useRef<FFmpegInstance | null>(null);

    const load = useCallback(async () => {
        if (ffmpegRef.current) return ffmpegRef.current;

        setLoading(true);
        try {
            const { FFmpeg } = await import('@ffmpeg/ffmpeg');
            const ffmpeg = new FFmpeg();
            await ffmpeg.load();
            ffmpegRef.current = ffmpeg as unknown as FFmpegInstance;
            setLoaded(true);
            return ffmpegRef.current;
        } catch (error) {
            console.error('Failed to load FFmpeg:', error);
            throw error;
        } finally {
            setLoading(false);
        }
    }, []);

    return { ffmpeg: ffmpegRef.current, loaded, loading, load };
}
