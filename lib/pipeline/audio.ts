import type { AudioEvent } from '@/lib/types/highlight';

type ProgressCallback = (progress: number) => void;

/**
 * Analyze audio track of a video for impact peaks (racket-ball contact).
 * Uses Web Audio API to decode audio and detect RMS energy peaks.
 */
export async function analyzeAudio(
    videoUrl: string,
    onProgress?: ProgressCallback
): Promise<AudioEvent[]> {
    onProgress?.(5);

    // Fetch video as array buffer
    const response = await fetch(videoUrl);
    const arrayBuffer = await response.arrayBuffer();

    onProgress?.(20);

    // Decode audio
    const audioContext = new (window.AudioContext ||
        (window as any).webkitAudioContext)();

    let audioBuffer: AudioBuffer;
    try {
        audioBuffer = await audioContext.decodeAudioData(arrayBuffer.slice(0));
    } catch {
        onProgress?.(100);
        await audioContext.close();
        return [];
    }

    onProgress?.(40);

    const channelData = audioBuffer.getChannelData(0); // Mono or first channel
    const sampleRate = audioBuffer.sampleRate;

    // Compute RMS energy in 50ms windows
    const windowSize = Math.floor(sampleRate * 0.05); // 50ms window
    const hopSize = Math.floor(windowSize / 2); // 50% overlap
    const energyValues: { timestamp: number; rms: number }[] = [];

    let totalEnergy = 0;
    let energyCount = 0;

    for (let i = 0; i < channelData.length - windowSize; i += hopSize) {
        let sumSquares = 0;
        for (let j = 0; j < windowSize; j++) {
            sumSquares += channelData[i + j] * channelData[i + j];
        }
        const rms = Math.sqrt(sumSquares / windowSize);
        const timestamp = i / sampleRate;

        energyValues.push({ timestamp, rms });
        totalEnergy += rms;
        energyCount++;

        // Report progress
        if (energyCount % 100 === 0) {
            onProgress?.(40 + Math.round((i / channelData.length) * 50));
        }
    }

    onProgress?.(90);

    // Compute mean and standard deviation
    const meanEnergy = totalEnergy / energyCount;
    let sumSquaredDiff = 0;
    for (const ev of energyValues) {
        sumSquaredDiff += (ev.rms - meanEnergy) * (ev.rms - meanEnergy);
    }
    const stdDev = Math.sqrt(sumSquaredDiff / energyCount);

    // Threshold: mean + 2.5 * stdDev
    const threshold = meanEnergy + 2.5 * stdDev;

    // Find peaks above threshold
    const events: AudioEvent[] = [];
    let maxIntensity = 0;

    for (const ev of energyValues) {
        if (ev.rms > threshold) {
            const intensity = ev.rms;
            if (intensity > maxIntensity) maxIntensity = intensity;
            events.push({ timestamp: ev.timestamp, intensity });
        }
    }

    // Normalize intensities to 0-1
    if (maxIntensity > 0) {
        for (const event of events) {
            event.intensity = event.intensity / maxIntensity;
        }
    }

    // Cluster nearby events (within 200ms)
    const clustered = clusterEvents(events, 0.2);

    onProgress?.(100);
    await audioContext.close();

    return clustered;
}

/**
 * Cluster audio events that are within `windowSeconds` of each other.
 * Keep only the peak event from each cluster.
 */
function clusterEvents(
    events: AudioEvent[],
    windowSeconds: number
): AudioEvent[] {
    if (events.length === 0) return [];

    const sorted = [...events].sort((a, b) => a.timestamp - b.timestamp);
    const clustered: AudioEvent[] = [];
    let clusterStart = sorted[0];
    let clusterPeak = sorted[0];

    for (let i = 1; i < sorted.length; i++) {
        const ev = sorted[i];
        if (ev.timestamp - clusterStart.timestamp <= windowSeconds) {
            // Same cluster — keep the peak
            if (ev.intensity > clusterPeak.intensity) {
                clusterPeak = ev;
            }
        } else {
            // New cluster
            clustered.push(clusterPeak);
            clusterStart = ev;
            clusterPeak = ev;
        }
    }
    clustered.push(clusterPeak);

    return clustered;
}
