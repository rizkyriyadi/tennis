'use client';

import { useAnalysisStore } from '@/lib/stores/analysis.store';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';

const HIGHLIGHT_OPTIONS = [5, 10, 15, 20];

export function SettingsPanel() {
    const { settings, updateSettings } = useAnalysisStore();

    return (
        <div className="space-y-5">
            <h3 className="text-sm font-semibold text-foreground">Settings</h3>

            {/* Sensitivity */}
            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <Label className="text-xs text-muted-foreground">Sensitivity</Label>
                    <span className="text-xs font-mono text-muted-foreground tabular-nums">
                        {settings.sensitivity}/10
                    </span>
                </div>
                <Slider
                    value={[settings.sensitivity]}
                    onValueChange={([v]) => updateSettings({ sensitivity: v })}
                    min={1}
                    max={10}
                    step={1}
                    className="w-full"
                />
                <p className="text-[10px] text-muted-foreground/60">
                    Higher = more highlights detected
                </p>
            </div>

            <Separator className="bg-white/5" />

            {/* Clip Duration */}
            <div className="space-y-3">
                <Label className="text-xs text-muted-foreground">Clip Padding</Label>
                <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                        <div className="flex justify-between">
                            <span className="text-[10px] text-muted-foreground/60">Before</span>
                            <span className="text-[10px] font-mono text-muted-foreground tabular-nums">
                                {settings.preClipPadding}s
                            </span>
                        </div>
                        <Slider
                            value={[settings.preClipPadding]}
                            onValueChange={([v]) => updateSettings({ preClipPadding: v })}
                            min={1}
                            max={5}
                            step={0.5}
                        />
                    </div>
                    <div className="space-y-1.5">
                        <div className="flex justify-between">
                            <span className="text-[10px] text-muted-foreground/60">After</span>
                            <span className="text-[10px] font-mono text-muted-foreground tabular-nums">
                                {settings.postClipPadding}s
                            </span>
                        </div>
                        <Slider
                            value={[settings.postClipPadding]}
                            onValueChange={([v]) => updateSettings({ postClipPadding: v })}
                            min={2}
                            max={8}
                            step={0.5}
                        />
                    </div>
                </div>
            </div>

            <Separator className="bg-white/5" />

            {/* Number of Highlights */}
            <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Max Highlights</Label>
                <div className="flex gap-2">
                    {HIGHLIGHT_OPTIONS.map((n) => (
                        <button
                            key={n}
                            onClick={() => updateSettings({ maxHighlights: n })}
                            className={`
                flex-1 px-2 py-1.5 rounded-md text-xs font-mono transition-all
                ${settings.maxHighlights === n
                                    ? 'bg-court/20 text-court border border-court/30'
                                    : 'bg-white/5 text-muted-foreground border border-transparent hover:bg-white/[0.07]'
                                }
              `}
                        >
                            {n}
                        </button>
                    ))}
                </div>
            </div>

            <Separator className="bg-white/5" />

            {/* Analysis Toggles */}
            <div className="space-y-3">
                <Label className="text-xs text-muted-foreground">Analysis Modules</Label>
                <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-foreground">Pose Detection</p>
                            <p className="text-[10px] text-muted-foreground/60">
                                Detect serves, forehands, backhands
                            </p>
                        </div>
                        <Switch
                            checked={settings.enablePose}
                            onCheckedChange={(v) => updateSettings({ enablePose: v })}
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-foreground">Audio Analysis</p>
                            <p className="text-[10px] text-muted-foreground/60">
                                Detect racket impact sounds
                            </p>
                        </div>
                        <Switch
                            checked={settings.enableAudio}
                            onCheckedChange={(v) => updateSettings({ enableAudio: v })}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
