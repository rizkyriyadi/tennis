'use client';

import { useCallback, useRef, useEffect, useState } from 'react';
import { useAnalysisStore } from '@/lib/stores/analysis.store';
import { ACTION_COLORS, ACTION_LABELS, type HighlightMoment } from '@/lib/types/highlight';
import { Badge } from '@/components/ui/badge';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
    TooltipProvider,
} from '@/components/ui/tooltip';

function formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
}

interface VideoTimelineProps {
    onMomentClick?: (momentId: string) => void;
}

export function VideoTimeline({ onMomentClick }: VideoTimelineProps) {
    const result = useAnalysisStore((s) => s.result);
    const timelineRef = useRef<HTMLDivElement>(null);
    const [hoveredMoment, setHoveredMoment] = useState<string | null>(null);

    if (!result) return null;

    const { videoDuration, moments } = result;

    return (
        <TooltipProvider>
            <div className="w-full space-y-3">
                {/* Legend */}
                <div className="flex items-center gap-3 flex-wrap">
                    {Object.entries(ACTION_COLORS).map(([action, color]) => (
                        <div key={action} className="flex items-center gap-1.5">
                            <div
                                className="w-2.5 h-2.5 rounded-full"
                                style={{ backgroundColor: color }}
                            />
                            <span className="text-[10px] text-muted-foreground">
                                {ACTION_LABELS[action as keyof typeof ACTION_LABELS]}
                            </span>
                        </div>
                    ))}
                </div>

                {/* Timeline Bar */}
                <div
                    ref={timelineRef}
                    className="relative w-full h-10 bg-white/5 rounded-lg overflow-visible"
                >
                    {/* Time ticks */}
                    {Array.from({ length: Math.ceil(videoDuration / 60) + 1 }).map((_, i) => {
                        const time = i * 60;
                        const pos = (time / videoDuration) * 100;
                        if (pos > 100) return null;
                        return (
                            <div
                                key={i}
                                className="absolute top-0 h-full flex flex-col items-center"
                                style={{ left: `${pos}%` }}
                            >
                                <div className="w-px h-2 bg-white/10" />
                                <span className="text-[8px] text-muted-foreground/40 font-mono mt-0.5">
                                    {formatTime(time)}
                                </span>
                            </div>
                        );
                    })}

                    {/* Highlight markers */}
                    {moments.map((moment) => {
                        const pos = (moment.timestamp / videoDuration) * 100;
                        const color = ACTION_COLORS[moment.action];
                        const isHovered = hoveredMoment === moment.id;

                        return (
                            <Tooltip key={moment.id}>
                                <TooltipTrigger asChild>
                                    <button
                                        className={`
                      absolute top-1/2 -translate-y-1/2 -translate-x-1/2
                      transition-all duration-200 z-10
                      ${isHovered ? 'scale-150' : 'scale-100 hover:scale-125'}
                    `}
                                        style={{ left: `${pos}%` }}
                                        onClick={() => onMomentClick?.(moment.id)}
                                        onMouseEnter={() => setHoveredMoment(moment.id)}
                                        onMouseLeave={() => setHoveredMoment(null)}
                                    >
                                        <div
                                            className="w-3 h-3 rounded-full border-2 border-background"
                                            style={{
                                                backgroundColor: color,
                                                boxShadow: isHovered
                                                    ? `0 0 12px ${color}60`
                                                    : `0 0 4px ${color}30`,
                                            }}
                                        />
                                    </button>
                                </TooltipTrigger>
                                <TooltipContent
                                    side="top"
                                    className="bg-card border-white/10 text-xs"
                                >
                                    <div className="flex flex-col items-center gap-0.5">
                                        <span className="font-medium">
                                            {ACTION_LABELS[moment.action]}
                                        </span>
                                        <span className="font-mono text-muted-foreground">
                                            {formatTime(moment.timestamp)}
                                        </span>
                                        <div className="flex items-center gap-1">
                                            <div
                                                className="w-full h-1 rounded-full"
                                                style={{
                                                    backgroundColor: color,
                                                    width: `${moment.excitementScore * 60}px`,
                                                }}
                                            />
                                            <span className="font-mono">
                                                {Math.round(moment.excitementScore * 100)}%
                                            </span>
                                        </div>
                                    </div>
                                </TooltipContent>
                            </Tooltip>
                        );
                    })}

                    {/* Duration labels */}
                    <div className="absolute bottom-0 left-1 -mb-5">
                        <span className="text-[9px] font-mono text-muted-foreground/40">
                            0:00
                        </span>
                    </div>
                    <div className="absolute bottom-0 right-1 -mb-5">
                        <span className="text-[9px] font-mono text-muted-foreground/40">
                            {formatTime(videoDuration)}
                        </span>
                    </div>
                </div>

                {/* Stats */}
                <div className="flex items-center gap-4 pt-2">
                    <span className="text-xs text-muted-foreground">
                        <span className="font-mono text-foreground">{moments.length}</span>{' '}
                        highlights detected
                    </span>
                    <span className="text-xs text-muted-foreground">
                        <span className="font-mono text-foreground">
                            {moments.filter((m) => m.included).length}
                        </span>{' '}
                        selected
                    </span>
                </div>
            </div>
        </TooltipProvider>
    );
}
