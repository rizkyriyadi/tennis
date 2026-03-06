export type TennisAction =
    | 'SERVE'
    | 'FOREHAND'
    | 'BACKHAND'
    | 'OVERHEAD_SMASH'
    | 'UNKNOWN';

export interface MotionFrame {
    timestamp: number;
    score: number; // 0-1
}

export interface PoseEvent {
    timestamp: number;
    action: TennisAction;
    confidence: number; // 0-1
}

export interface AudioEvent {
    timestamp: number;
    intensity: number; // 0-1
}

export interface HighlightMoment {
    id: string;
    timestamp: number;        // center of moment, in seconds
    startTime: number;        // clip start
    endTime: number;          // clip end
    action: TennisAction;
    excitementScore: number;  // 0-1
    motionScore: number;
    poseScore: number;
    audioScore: number;
    clipBlob?: Blob;
    clipUrl?: string;         // object URL
    included: boolean;        // user toggled
}

export interface AnalysisResult {
    videoId: string;
    videoDuration: number;
    moments: HighlightMoment[];
    processedAt: Date;
}

export type PipelineStage =
    | 'idle'
    | 'stabilizing'
    | 'motion'
    | 'pose'
    | 'audio'
    | 'scoring'
    | 'extracting'
    | 'done'
    | 'error';

export interface PipelineStatus {
    stage: PipelineStage;
    progress: number; // 0-100 per stage
    error?: string;
    stageProgress: Record<string, number>;
}

export interface AnalysisSettings {
    sensitivity: number;        // 1-10
    preClipPadding: number;     // seconds
    postClipPadding: number;    // seconds
    maxHighlights: number;
    enableAudio: boolean;
    enablePose: boolean;
    frameSampleRate: number;    // sample every N frames
}

export interface ExportSettings {
    resolution: '720p' | '1080p';
    transition: 'none' | 'crossfade' | 'hardcut';
    titleCard: boolean;
    playerName: string;
    matchDate: string;
}

export const PIPELINE_STAGES: { key: PipelineStage; label: string }[] = [
    { key: 'stabilizing', label: 'Stabilizing footage' },
    { key: 'motion', label: 'Detecting motion' },
    { key: 'pose', label: 'Analyzing player pose' },
    { key: 'audio', label: 'Analyzing audio' },
    { key: 'scoring', label: 'Scoring moments' },
    { key: 'extracting', label: 'Extracting clips' },
];

export const ACTION_COLORS: Record<TennisAction, string> = {
    SERVE: '#3b82f6',
    FOREHAND: '#22c55e',
    BACKHAND: '#f59e0b',
    OVERHEAD_SMASH: '#ef4444',
    UNKNOWN: '#6b7280',
};

export const ACTION_LABELS: Record<TennisAction, string> = {
    SERVE: 'Serve',
    FOREHAND: 'Forehand',
    BACKHAND: 'Backhand',
    OVERHEAD_SMASH: 'Overhead Smash',
    UNKNOWN: 'Unknown',
};
