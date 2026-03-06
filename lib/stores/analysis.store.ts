import { create } from 'zustand';
import type {
    PipelineStatus,
    AnalysisResult,
    AnalysisSettings,
    HighlightMoment,
} from '@/lib/types/highlight';

interface AnalysisStore {
    status: PipelineStatus;
    result: AnalysisResult | null;
    settings: AnalysisSettings;
    setStatus: (status: Partial<PipelineStatus>) => void;
    setResult: (result: AnalysisResult) => void;
    updateSettings: (settings: Partial<AnalysisSettings>) => void;
    toggleMoment: (id: string) => void;
    reorderMoments: (orderedIds: string[]) => void;
    reset: () => void;
}

const defaultSettings: AnalysisSettings = {
    sensitivity: 5,
    preClipPadding: 3,
    postClipPadding: 5,
    maxHighlights: 10,
    enableAudio: true,
    enablePose: true,
    frameSampleRate: 3,
};

const defaultStatus: PipelineStatus = {
    stage: 'idle',
    progress: 0,
    stageProgress: {},
};

export const useAnalysisStore = create<AnalysisStore>((set) => ({
    status: { ...defaultStatus },
    result: null,
    settings: { ...defaultSettings },

    setStatus: (update) =>
        set((state) => ({
            status: { ...state.status, ...update },
        })),

    setResult: (result) => set({ result }),

    updateSettings: (update) =>
        set((state) => ({
            settings: { ...state.settings, ...update },
        })),

    toggleMoment: (id) =>
        set((state) => {
            if (!state.result) return state;
            const moments = state.result.moments.map((m: HighlightMoment) =>
                m.id === id ? { ...m, included: !m.included } : m
            );
            return { result: { ...state.result, moments } };
        }),

    reorderMoments: (orderedIds) =>
        set((state) => {
            if (!state.result) return state;
            const momentMap = new Map(
                state.result.moments.map((m: HighlightMoment) => [m.id, m])
            );
            const moments = orderedIds
                .map((id) => momentMap.get(id))
                .filter(Boolean) as HighlightMoment[];
            return { result: { ...state.result, moments } };
        }),

    reset: () =>
        set({
            status: { ...defaultStatus },
            result: null,
        }),
}));
