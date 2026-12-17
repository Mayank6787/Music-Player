import { Song } from "@/types";
import { create } from "zustand";

interface PlayerStore {
  ids: string[];
  activeId?: string;
  activeSong?: Song;
  songMap: Record<string, Song>;
  setId: (id: string) => void;
  setIds: (ids: string[]) => void;
  setActiveSong: (song?: Song) => void;
  registerSongs: (songs: Song[]) => void;
  reset: () => void;
}

const usePlayer = create<PlayerStore>((set) => ({
  ids: [],
  activeId: undefined,
  activeSong: undefined,
  songMap: {},
  setId: (id) =>
    set((state) => ({
      activeId: id,
      activeSong: state.songMap[id] ?? state.activeSong,
    })),
  setIds: (ids) => set({ ids }),
  setActiveSong: (song) => set({ activeSong: song }),
  registerSongs: (songs) =>
    set((state) => {
      const nextMap = { ...state.songMap };
      for (const s of songs) {
        nextMap[String(s.id)] = s;
      }
      return { songMap: nextMap };
    }),
  reset: () =>
    set({
      ids: [],
      activeId: undefined,
      activeSong: undefined,
    }),
}));

export default usePlayer;