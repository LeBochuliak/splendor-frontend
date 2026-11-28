import { create } from 'zustand';
import type { Player } from '@/types/player';

interface PlayerStore  {
    player: Player | null;
    setPlayer: (player: Player | null) => void;
};

export const usePlayerStore = create<PlayerStore>((set) => ({
    player: null,

    setPlayer: (player) => set({ player }),
}));