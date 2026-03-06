import type {
    MotionFrame,
    PoseEvent,
    AudioEvent,
    HighlightMoment,
    TennisAction,
    AnalysisSettings,
} from '@/lib/types/highlight';

interface MomentScore {
    timestamp: number;
    motionScore: number;
    poseScore: number;
    audioScore: number;
    excitementScore: number;
    action: TennisAction;
}

/**
 * Score fusion: combine motion, pose, and audio signals into a unified "excitement score"
 * per moment. Returns the top N moments sorted by excitement score.
 */
export function scoreMoments(
    motionFrames: MotionFrame[],
    poseEvents: PoseEvent[],
    audioEvents: AudioEvent[],
    settings: AnalysisSettings,
    videoDuration: number
): HighlightMoment[] {
    // Create a time-indexed scoring map (1-second resolution)
    const timeSlots = Math.ceil(videoDuration);
    const scores: MomentScore[] = [];

    for (let t = 0; t < timeSlots; t++) {
        const motionScore = getMotionScoreAtTime(motionFrames, t);
        const { poseScore, action } = getPoseScoreAtTime(poseEvents, t);
        const audioScore = getAudioScoreAtTime(audioEvents, t);

        // Weighted sum
        const motionWeight = 0.35;
        const poseWeight = settings.enablePose ? 0.40 : 0;
        const audioWeight = settings.enableAudio ? 0.25 : 0;
        const totalWeight = motionWeight + poseWeight + audioWeight;

        const excitementScore =
            (motionWeight * motionScore +
                poseWeight * poseScore +
                audioWeight * audioScore) /
            totalWeight;

        scores.push({
            timestamp: t,
            motionScore,
            poseScore,
            audioScore,
            excitementScore,
            action,
        });
    }

    // Apply sensitivity threshold
    // Sensitivity 1 = only very high scores, 10 = include lower scores
    const sensitivityThreshold = 1 - settings.sensitivity / 10;
    const filteredScores = scores.filter(
        (s) => s.excitementScore > sensitivityThreshold * 0.5
    );

    // Cluster nearby peaks within 2-second window
    const clustered = clusterMoments(filteredScores);

    // Sort by excitement score descending
    clustered.sort((a, b) => b.excitementScore - a.excitementScore);

    // Take top N
    const topMoments = clustered.slice(0, settings.maxHighlights);

    // Convert to HighlightMoment
    return topMoments.map((score, index) => ({
        id: `moment-${index}-${score.timestamp}`,
        timestamp: score.timestamp,
        startTime: Math.max(0, score.timestamp - settings.preClipPadding),
        endTime: Math.min(videoDuration, score.timestamp + settings.postClipPadding),
        action: score.action,
        excitementScore: score.excitementScore,
        motionScore: score.motionScore,
        poseScore: score.poseScore,
        audioScore: score.audioScore,
        included: true,
    }));
}

/**
 * Get interpolated motion score at a given timestamp.
 */
function getMotionScoreAtTime(frames: MotionFrame[], time: number): number {
    if (frames.length === 0) return 0;

    // Find frames around the given time
    let closest = frames[0];
    let minDist = Math.abs(frames[0].timestamp - time);

    for (const frame of frames) {
        const dist = Math.abs(frame.timestamp - time);
        if (dist < minDist) {
            minDist = dist;
            closest = frame;
        }
    }

    // Only consider if within 1 second
    if (minDist > 1) return 0;
    return closest.score;
}

/**
 * Get pose score and action at a given timestamp.
 */
function getPoseScoreAtTime(
    events: PoseEvent[],
    time: number
): { poseScore: number; action: TennisAction } {
    if (events.length === 0) return { poseScore: 0, action: 'UNKNOWN' };

    // Find events within 1 second of the time
    const nearby = events.filter((e) => Math.abs(e.timestamp - time) <= 1);

    if (nearby.length === 0) return { poseScore: 0, action: 'UNKNOWN' };

    // Take the highest confidence event
    const best = nearby.reduce((a, b) =>
        a.confidence > b.confidence ? a : b
    );

    return { poseScore: best.confidence, action: best.action };
}

/**
 * Get interpolated audio score at a given timestamp.
 */
function getAudioScoreAtTime(events: AudioEvent[], time: number): number {
    if (events.length === 0) return 0;

    // Find events within 0.5 seconds
    const nearby = events.filter((e) => Math.abs(e.timestamp - time) <= 0.5);

    if (nearby.length === 0) return 0;

    return Math.max(...nearby.map((e) => e.intensity));
}

/**
 * Cluster moments within a 2-second window, keeping the peak moment.
 */
function clusterMoments(scores: MomentScore[]): MomentScore[] {
    if (scores.length === 0) return [];

    const sorted = [...scores].sort((a, b) => a.timestamp - b.timestamp);
    const clustered: MomentScore[] = [];

    let currentPeak = sorted[0];
    let clusterStart = sorted[0].timestamp;

    for (let i = 1; i < sorted.length; i++) {
        const score = sorted[i];

        if (score.timestamp - clusterStart <= 2) {
            // Same cluster — keep the peak
            if (score.excitementScore > currentPeak.excitementScore) {
                currentPeak = score;
            }
        } else {
            // New cluster
            clustered.push(currentPeak);
            currentPeak = score;
            clusterStart = score.timestamp;
        }
    }
    clustered.push(currentPeak);

    return clustered;
}
