// Web Worker for heavy video analysis processing
// This worker runs the analysis pipeline off the main thread to keep the UI responsive.

import { analyzeMotion } from '@/lib/pipeline/motion';
import { analyzePose } from '@/lib/pipeline/pose';
import { analyzeAudio } from '@/lib/pipeline/audio';
import { scoreMoments } from '@/lib/pipeline/scorer';
import { extractClips } from '@/lib/pipeline/extractor';
import type { AnalysisSettings, HighlightMoment } from '@/lib/types/highlight';

export type WorkerMessage =
    | { type: 'START_ANALYSIS'; payload: { videoUrl: string; settings: AnalysisSettings; videoDuration: number } }
    | { type: 'CANCEL' };

export type WorkerResponse =
    | { type: 'STAGE_UPDATE'; stage: string; progress: number }
    | { type: 'COMPLETE'; result: { moments: HighlightMoment[]; videoDuration: number } }
    | { type: 'ERROR'; error: string };
