import { create } from 'zustand';

interface VideoStore {
    file: File | null;
    videoUrl: string | null;
    duration: number;
    setFile: (file: File) => void;
    setDuration: (duration: number) => void;
    clear: () => void;
}

export const useVideoStore = create<VideoStore>((set, get) => ({
    file: null,
    videoUrl: null,
    duration: 0,
    setFile: (file: File) => {
        const prev = get().videoUrl;
        if (prev) URL.revokeObjectURL(prev);
        const videoUrl = URL.createObjectURL(file);
        set({ file, videoUrl });
    },
    setDuration: (duration: number) => set({ duration }),
    clear: () => {
        const prev = get().videoUrl;
        if (prev) URL.revokeObjectURL(prev);
        set({ file: null, videoUrl: null, duration: 0 });
    },
}));
