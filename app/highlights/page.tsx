'use client';

import { useRef, useCallback } from 'react';
import Link from 'next/link';
import { useAnalysisStore } from '@/lib/stores/analysis.store';
import { VideoTimeline } from '@/components/timeline/video-timeline';
import { HighlightCard } from '@/components/highlight-card/highlight-card';
import { ExportPanel } from '@/components/export/export-panel';
import { Button } from '@/components/ui/button';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    type DragEndEvent,
} from '@dnd-kit/core';
import {
    SortableContext,
    sortableKeyboardCoordinates,
    rectSortingStrategy,
    useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { HighlightMoment } from '@/lib/types/highlight';

function SortableHighlightCard({
    moment,
    index,
}: {
    moment: HighlightMoment;
    index: number;
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: moment.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 10 : 0,
    };

    return (
        <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
            <HighlightCard moment={moment} index={index} />
        </div>
    );
}

export default function HighlightsPage() {
    const result = useAnalysisStore((s) => s.result);
    const reorderMoments = useAnalysisStore((s) => s.reorderMoments);
    const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = useCallback(
        (event: DragEndEvent) => {
            const { active, over } = event;
            if (!over || active.id === over.id || !result) return;

            const oldIndex = result.moments.findIndex((m) => m.id === active.id);
            const newIndex = result.moments.findIndex((m) => m.id === over.id);

            if (oldIndex === -1 || newIndex === -1) return;

            const newOrder = [...result.moments];
            const [removed] = newOrder.splice(oldIndex, 1);
            newOrder.splice(newIndex, 0, removed);

            reorderMoments(newOrder.map((m) => m.id));
        },
        [result, reorderMoments]
    );

    const scrollToMoment = useCallback((momentId: string) => {
        const el = cardRefs.current.get(momentId);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, []);

    // No results yet
    if (!result || result.moments.length === 0) {
        return (
            <div className="min-h-screen flex flex-col">
                <nav className="flex items-center justify-between px-6 py-4 border-b border-white/5">
                    <Link
                        href="/"
                        className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                    >
                        <div className="w-7 h-7 rounded-lg bg-court/20 flex items-center justify-center">
                            <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                className="text-court"
                            >
                                <circle cx="12" cy="12" r="10" />
                                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                            </svg>
                        </div>
                        <span className="font-semibold text-sm text-foreground tracking-tight">
                            Rally
                        </span>
                    </Link>
                </nav>

                <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
                    <div className="w-20 h-20 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-center mb-6">
                        <svg
                            width="32"
                            height="32"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-muted-foreground/30"
                        >
                            <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                            <polyline points="14 2 14 8 20 8" />
                            <line x1="16" y1="13" x2="8" y2="13" />
                            <line x1="16" y1="17" x2="8" y2="17" />
                            <polyline points="10 9 9 9 8 9" />
                        </svg>
                    </div>
                    <h2 className="text-lg font-semibold text-foreground mb-2">
                        No Highlights Yet
                    </h2>
                    <p className="text-sm text-muted-foreground mb-6 max-w-sm">
                        Upload and analyze a video first to see highlights here. Try
                        lowering the sensitivity if no highlights were detected.
                    </p>
                    <Link href="/analyze">
                        <Button className="bg-court hover:bg-court-dark text-black font-semibold">
                            Go to Analysis
                        </Button>
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col">
            {/* Nav */}
            <nav className="flex items-center justify-between px-6 py-4 border-b border-white/5 shrink-0">
                <Link
                    href="/"
                    className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                >
                    <div className="w-7 h-7 rounded-lg bg-court/20 flex items-center justify-center">
                        <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="text-court"
                        >
                            <circle cx="12" cy="12" r="10" />
                            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                        </svg>
                    </div>
                    <span className="font-semibold text-sm text-foreground tracking-tight">
                        Rally
                    </span>
                </Link>
                <div className="flex items-center gap-3">
                    <Link
                        href="/analyze"
                        className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                    >
                        ← Back to Analysis
                    </Link>
                </div>
            </nav>

            {/* Content */}
            <div className="flex-1 px-6 py-6 space-y-8 max-w-7xl mx-auto w-full">
                {/* Header */}
                <div className="animate-fade-in">
                    <h1 className="text-2xl font-bold text-foreground">
                        Highlight Review
                    </h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        {result.moments.length} moments detected •{' '}
                        {result.moments.filter((m) => m.included).length} selected for export
                    </p>
                </div>

                {/* Timeline */}
                <div
                    className="bg-card border border-white/5 rounded-xl p-5 animate-fade-in"
                    style={{ animationDelay: '100ms' }}
                >
                    <h3 className="text-sm font-semibold text-foreground mb-4">
                        Match Timeline
                    </h3>
                    <VideoTimeline onMomentClick={scrollToMoment} />
                </div>

                {/* Highlight Cards + Export Panel */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Cards Grid */}
                    <div className="lg:col-span-3">
                        <DndContext
                            sensors={sensors}
                            collisionDetection={closestCenter}
                            onDragEnd={handleDragEnd}
                        >
                            <SortableContext
                                items={result.moments.map((m) => m.id)}
                                strategy={rectSortingStrategy}
                            >
                                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                                    {result.moments.map((moment, i) => (
                                        <div
                                            key={moment.id}
                                            ref={(el) => {
                                                if (el) cardRefs.current.set(moment.id, el);
                                            }}
                                        >
                                            <SortableHighlightCard moment={moment} index={i} />
                                        </div>
                                    ))}
                                </div>
                            </SortableContext>
                        </DndContext>
                    </div>

                    {/* Export Panel */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-6">
                            <ExportPanel />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
