'use client';

import { useAnalysisStore } from '@/lib/stores/analysis.store';
import { PIPELINE_STAGES, type PipelineStage } from '@/lib/types/highlight';

const stageOrder: PipelineStage[] = [
    'stabilizing',
    'motion',
    'pose',
    'audio',
    'scoring',
    'extracting',
];

function getStageStatus(
    currentStage: PipelineStage,
    targetStage: PipelineStage,
    progress: number
): 'complete' | 'active' | 'pending' {
    const currentIdx = stageOrder.indexOf(currentStage);
    const targetIdx = stageOrder.indexOf(targetStage);

    if (currentStage === 'done') return 'complete';
    if (currentStage === 'error') {
        if (targetIdx < currentIdx) return 'complete';
        if (targetIdx === currentIdx) return 'active';
        return 'pending';
    }

    if (targetIdx < currentIdx) return 'complete';
    if (targetIdx === currentIdx) return 'active';
    return 'pending';
}

export function PipelineProgress() {
    const status = useAnalysisStore((s) => s.status);

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-foreground">
                    Analysis Pipeline
                </h3>
                {status.stage === 'error' && (
                    <span className="text-xs text-destructive font-medium">
                        Error occurred
                    </span>
                )}
                {status.stage === 'done' && (
                    <span className="text-xs text-court font-medium flex items-center gap-1">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M20 6L9 17l-5-5" />
                        </svg>
                        Complete
                    </span>
                )}
            </div>

            {PIPELINE_STAGES.map(({ key, label }) => {
                const stageStatus = getStageStatus(status.stage, key, status.progress);
                const progress =
                    stageStatus === 'complete'
                        ? 100
                        : stageStatus === 'active'
                            ? status.progress
                            : 0;

                return (
                    <div
                        key={key}
                        className={`
              flex items-center gap-3 py-2.5 px-3 rounded-lg transition-all duration-300
              ${stageStatus === 'active' ? 'bg-white/[0.03]' : ''}
            `}
                    >
                        {/* Status Icon */}
                        <div className="shrink-0 w-5 h-5 flex items-center justify-center">
                            {stageStatus === 'complete' && (
                                <div className="w-5 h-5 rounded-full bg-court/20 flex items-center justify-center">
                                    <svg
                                        width="12"
                                        height="12"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="3"
                                        className="text-court"
                                    >
                                        <path d="M20 6L9 17l-5-5" />
                                    </svg>
                                </div>
                            )}
                            {stageStatus === 'active' && (
                                <div className="w-5 h-5 rounded-full border-2 border-court border-t-transparent animate-spin" />
                            )}
                            {stageStatus === 'pending' && (
                                <div className="w-5 h-5 rounded-full border border-white/10" />
                            )}
                        </div>

                        {/* Label + Progress */}
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                                <span
                                    className={`text-sm transition-colors ${stageStatus === 'active'
                                            ? 'text-foreground font-medium'
                                            : stageStatus === 'complete'
                                                ? 'text-muted-foreground'
                                                : 'text-muted-foreground/50'
                                        }`}
                                >
                                    {label}
                                </span>
                                {stageStatus !== 'pending' && (
                                    <span className="text-xs text-muted-foreground font-mono tabular-nums">
                                        {Math.round(progress)}%
                                    </span>
                                )}
                            </div>
                            <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                <div
                                    className={`h-full rounded-full transition-all duration-500 ease-out ${stageStatus === 'complete'
                                            ? 'bg-court/40'
                                            : stageStatus === 'active'
                                                ? 'bg-court animate-progress-stripe'
                                                : ''
                                        }`}
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                        </div>
                    </div>
                );
            })}

            {status.error && (
                <div className="mt-3 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
                    {status.error}
                </div>
            )}
        </div>
    );
}
