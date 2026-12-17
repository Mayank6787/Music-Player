import { create } from "zustand";

interface QueueStore {
  queue: string[];
  isQueueOpen: boolean;
  addToQueue: (id: string) => void;
  playNext: (id: string) => void;
  removeFromQueueAt: (index: number) => void;
  shiftQueue: () => string | undefined;
  clearQueue: () => void;
  onOpenQueue: () => void;
  onCloseQueue: () => void;
}

const useQueue = create<QueueStore>((set, get) => ({
  queue: [],
  isQueueOpen: false,
  addToQueue: (id) =>
    set((state) => ({
      queue: [...state.queue, String(id)],
    })),
  playNext: (id) =>
    set((state) => ({
      queue: [String(id), ...state.queue],
    })),
  removeFromQueueAt: (index) =>
    set((state) => ({
      queue: state.queue.filter((_, idx) => idx !== index),
    })),
  shiftQueue: () => {
    const current = get().queue;
    if (current.length === 0) return undefined;
    const [nextId, ...rest] = current;
    set({ queue: rest });
    return nextId;
  },
  clearQueue: () => set({ queue: [] }),
  onOpenQueue: () => set({ isQueueOpen: true }),
  onCloseQueue: () => set({ isQueueOpen: false }),
}));

export default useQueue;