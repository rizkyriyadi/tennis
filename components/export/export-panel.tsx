'use client';

import { useState, useCallback } from 'react';
import { useAnalysisStore } from '@/lib/stores/analysis.store';
import { stitchHighlightReel } from '@/lib/pipeline/extractor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import type { ExportSettings } from '@/lib/types/highlight';

export function ExportPanel() {
    const result = useAnalysisStore((s) => s.result);
    const [exportSettings, setExportSettings] = useState<ExportSettings>({
        resolution: '1080p',
        transition: 'crossfade',
        titleCard: false,
        playerName: '',
        matchDate: new Date().toISOString().split('T')[0],
    });
    const [exporting, setExporting] = useState(false);
    const [progress, setProgress] = useState(0);
    const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

    const includedCount =
        result?.moments.filter((m) => m.included).length ?? 0;

    const handleExport = useCallback(async () => {
        if (!result) return;

        setExporting(true);
        setProgress(0);
        setDownloadUrl(null);

        try {
            const blob = await stitchHighlightReel(
                result.moments,
                exportSettings,
                (p) => setProgress(p)
            );
            const url = URL.createObjectURL(blob);
            setDownloadUrl(url);
        } catch (error) {
            console.error('Export failed:', error);
        } finally {
            setExporting(false);
        }
    }, [result, exportSettings]);

    const handleDownload = useCallback(() => {
        if (!downloadUrl) return;
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = `rally-highlights-${Date.now()}.webm`;
        a.click();
    }, [downloadUrl]);

    if (!result) return null;

    return (
        <div className="space-y-4 bg-card border border-white/5 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-foreground">
                Export Highlight Reel
            </h3>

            {/* Resolution */}
            <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Resolution</Label>
                <div className="flex gap-2">
                    {(['720p', '1080p'] as const).map((res) => (
                        <button
                            key={res}
                            onClick={() =>
                                setExportSettings((s) => ({ ...s, resolution: res }))
                            }
                            className={`
                flex-1 px-3 py-1.5 rounded-md text-xs font-mono transition-all
                ${exportSettings.resolution === res
                                    ? 'bg-court/20 text-court border border-court/30'
                                    : 'bg-white/5 text-muted-foreground border border-transparent hover:bg-white/[0.07]'
                                }
              `}
                        >
                            {res}
                        </button>
                    ))}
                </div>
            </div>

            {/* Transition */}
            <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Transition</Label>
                <div className="flex gap-2">
                    {(['none', 'crossfade', 'hardcut'] as const).map((t) => (
                        <button
                            key={t}
                            onClick={() =>
                                setExportSettings((s) => ({ ...s, transition: t }))
                            }
                            className={`
                flex-1 px-3 py-1.5 rounded-md text-xs capitalize transition-all
                ${exportSettings.transition === t
                                    ? 'bg-court/20 text-court border border-court/30'
                                    : 'bg-white/5 text-muted-foreground border border-transparent hover:bg-white/[0.07]'
                                }
              `}
                        >
                            {t === 'hardcut' ? 'Hard Cut' : t === 'none' ? 'None' : 'Crossfade'}
                        </button>
                    ))}
                </div>
            </div>

            <Separator className="bg-white/5" />

            {/* Title Card */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <Label className="text-xs text-muted-foreground">Title Card</Label>
                    <Switch
                        checked={exportSettings.titleCard}
                        onCheckedChange={(v) =>
                            setExportSettings((s) => ({ ...s, titleCard: v }))
                        }
                    />
                </div>
                {exportSettings.titleCard && (
                    <div className="space-y-2 animate-fade-in">
                        <Input
                            placeholder="Player Name"
                            value={exportSettings.playerName}
                            onChange={(e) =>
                                setExportSettings((s) => ({
                                    ...s,
                                    playerName: e.target.value,
                                }))
                            }
                            className="bg-white/5 border-white/10 text-sm h-8"
                        />
                        <Input
                            type="date"
                            value={exportSettings.matchDate}
                            onChange={(e) =>
                                setExportSettings((s) => ({
                                    ...s,
                                    matchDate: e.target.value,
                                }))
                            }
                            className="bg-white/5 border-white/10 text-sm h-8"
                        />
                    </div>
                )}
            </div>

            <Separator className="bg-white/5" />

            {/* Export / Download */}
            <div className="space-y-3">
                <div className="text-xs text-muted-foreground">
                    <span className="font-mono text-foreground">{includedCount}</span>{' '}
                    clips selected for export
                </div>

                {exporting && (
                    <div className="space-y-1">
                        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-court rounded-full transition-all duration-300 animate-progress-stripe"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                        <span className="text-[10px] text-muted-foreground font-mono">
                            Exporting... {Math.round(progress)}%
                        </span>
                    </div>
                )}

                {downloadUrl ? (
                    <Button
                        onClick={handleDownload}
                        className="w-full bg-court hover:bg-court-dark text-black font-semibold"
                    >
                        <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="mr-2"
                        >
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="7 10 12 15 17 10" />
                            <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                        Download Highlights
                    </Button>
                ) : (
                    <Button
                        onClick={handleExport}
                        disabled={exporting || includedCount === 0}
                        className="w-full bg-court hover:bg-court-dark text-black font-semibold disabled:opacity-50"
                    >
                        {exporting ? (
                            <>
                                <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin mr-2" />
                                Exporting...
                            </>
                        ) : (
                            <>
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className="mr-2"
                                >
                                    <polygon points="5 3 19 12 5 21 5 3" />
                                </svg>
                                Export Highlight Reel
                            </>
                        )}
                    </Button>
                )}
            </div>
        </div>
    );
}
