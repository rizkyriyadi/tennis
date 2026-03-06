'use client';

import { useRef, useState } from 'react';
import { useAnalysisStore } from '@/lib/stores/analysis.store';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
    ACTION_COLORS,
    ACTION_LABELS,
    type HighlightMoment,
} from '@/lib/types/highlight';

function formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
}

interface ScoreBarProps {
    label: string;
    value: number;
    color: string;
}

function ScoreBar({ label, value, color }: ScoreBarProps) {
    return (
        <div className="flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground w-10 shrink-0">
                {label}
            </span>
            <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                        width: `${value * 100}%`,
                        backgroundColor: color,
                    }}
                />
            </div>
            <span className="text-[10px] font-mono text-muted-foreground w-7 text-right tabular-nums">
                {Math.round(value * 100)}
            </span>
        </div>
    );
}

interface HighlightCardProps {
    moment: HighlightMoment;
    index: number;
}

export function HighlightCard({ moment, index }: HighlightCardProps) {
    const toggleMoment = useAnalysisStore((s) => s.toggleMoment);
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isHovered, setIsHovered] = useState(false);

    const actionColor = ACTION_COLORS[moment.action];

    const handleMouseEnter = () => {
        setIsHovered(true);
        if (videoRef.current) {
            videoRef.current.play().catch(() => { });
        }
    };

    const handleMouseLeave = () => {
        setIsHovered(false);
        if (videoRef.current) {
            videoRef.current.pause();
            videoRef.current.currentTime = 0;
        }
    };

    return (
        <Card
            className={`
        group overflow-hidden transition-all duration-300 bg-card border-white/5
        ${moment.included ? 'opacity-100' : 'opacity-50'}
        ${isHovered ? 'border-white/10 shadow-lg shadow-black/20' : ''}
        animate-fade-in
      `}
            style={{ animationDelay: `${index * 80}ms` }}
        >
            {/* Video Preview */}
            <div
                className="relative aspect-video bg-black/50 overflow-hidden"
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
            >
                {moment.clipUrl ? (
                    <video
                        ref={videoRef}
                        src={moment.clipUrl}
                        muted
                        loop
                        playsInline
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                className="text-muted-foreground ml-1"
                            >
                                <path d="M8 5v14l11-7z" />
                            </svg>
                        </div>
                    </div>
                )}

                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                {/* Timestamp */}
                <div className="absolute bottom-2 left-2">
                    <span className="text-xs font-mono bg-black/60 text-white px-1.5 py-0.5 rounded">
                        {formatTime(moment.timestamp)}
                    </span>
                </div>

                {/* Play icon on hover */}
                {isHovered && !moment.clipUrl && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                        <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur flex items-center justify-center">
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                className="text-white ml-1"
                            >
                                <path d="M8 5v14l11-7z" />
                            </svg>
                        </div>
                    </div>
                )}
            </div>

            {/* Info */}
            <div className="p-3 space-y-3">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <Badge
                        className="text-[10px] font-semibold border"
                        style={{
                            backgroundColor: `${actionColor}15`,
                            borderColor: `${actionColor}30`,
                            color: actionColor,
                        }}
                    >
                        {ACTION_LABELS[moment.action]}
                    </Badge>
                    <Switch
                        checked={moment.included}
                        onCheckedChange={() => toggleMoment(moment.id)}
                    />
                </div>

                {/* Excitement Score */}
                <div className="space-y-1">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
                            Excitement
                        </span>
                        <span className="text-sm font-mono font-bold" style={{ color: actionColor }}>
                            {Math.round(moment.excitementScore * 100)}%
                        </span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <div
                            className="h-full rounded-full transition-all duration-700 ease-out"
                            style={{
                                width: `${moment.excitementScore * 100}%`,
                                background: `linear-gradient(90deg, ${actionColor}80, ${actionColor})`,
                            }}
                        />
                    </div>
                </div>

                {/* Score Breakdown */}
                <div className="space-y-1.5">
                    <ScoreBar label="Motion" value={moment.motionScore} color="#3b82f6" />
                    <ScoreBar label="Pose" value={moment.poseScore} color="#22c55e" />
                    <ScoreBar label="Audio" value={moment.audioScore} color="#f59e0b" />
                </div>

                {/* Clip Range */}
                <div className="flex items-center justify-between pt-1 border-t border-white/5">
                    <span className="text-[10px] text-muted-foreground/60 font-mono">
                        {formatTime(moment.startTime)} → {formatTime(moment.endTime)}
                    </span>
                    <span className="text-[10px] text-muted-foreground/60 font-mono">
                        {(moment.endTime - moment.startTime).toFixed(1)}s
                    </span>
                </div>
            </div>
        </Card>
    );
}
