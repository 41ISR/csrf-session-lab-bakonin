import { create } from "zustand";

const useAppStore = create((set, get) => ({
    balance: 0,
    setBalance: (amount) => set((state) =>
        ({ ...state, balance: amount })),
    leaderboard: [],
    setLeaderboard: (board) => set((state) => ({
        ...state,
        leaderboard:board
    }))
}))

export default useAppStore