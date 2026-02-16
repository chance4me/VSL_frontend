import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  UserData,
  AstrologyData,
  VSLState,
  AudioState,
  Scene,
  Subtitle,
} from '@/lib/types/vsl.types';

interface VSLStore extends VSLState, AudioState {
  // User Input
  userData: UserData | null;
  
  // Astrology Data
  astrologyData: AstrologyData | null;
  
  // Session
  sessionId: string | null;
  
  // Actions - User Data
  setUserData: (data: UserData) => void;
  clearUserData: () => void;
  
  // Actions - Astrology Data
  setAstrologyData: (data: AstrologyData) => void;
  clearAstrologyData: () => void;
  
  // Actions - Session
  setSessionId: (id: string) => void;
  clearSession: () => void;
  
  // Actions - VSL State
  loadScenes: (scenes: Scene[]) => void;
  setCurrentScene: (sceneIndex: number) => void;
  nextScene: () => void;
  previousScene: () => void;
  playScene: () => void;
  pauseScene: () => void;
  updateCurrentTime: (time: number) => void;
  setCurrentSubtitle: (subtitle: Subtitle | null) => void;
  
  // Actions - Audio State
  setBackgroundMusicPlaying: (isPlaying: boolean) => void;
  setBackgroundMusicVolume: (volume: number) => void;
  setTTSAudioPlaying: (isPlaying: boolean) => void;
  setTTSAudioChunkIndex: (index: number) => void;
  setSceneStartTime: (time: number) => void;
  
  // Actions - Reset
  reset: () => void;
}

const initialState = {
  // User Data
  userData: null,
  
  // Astrology Data
  astrologyData: null,
  
  // Session
  sessionId: null,
  
  // VSL State
  currentScene: 0,
  scenes: [],
  isPlaying: false,
  currentTime: 0,
  currentSubtitle: null,
  
  // Audio State
  backgroundMusic: {
    isPlaying: false,
    volume: 0.2,
    loop: true,
  },
  ttsAudio: {
    isPlaying: false,
    currentChunkIndex: 0,
  },
  sync: {
    sceneStartTime: 0,
    currentTime: 0,
  },
};

export const useVSLStore = create<VSLStore>()(
  persist(
    (set, get) => ({
      ...initialState,
      
      // User Data Actions
      setUserData: (data) => set({ userData: data }),
      clearUserData: () => set({ userData: null }),
      
      // Astrology Data Actions
      setAstrologyData: (data) => set({ astrologyData: data }),
      clearAstrologyData: () => set({ astrologyData: null }),
      
      // Session Actions
      setSessionId: (id) => set({ sessionId: id }),
      clearSession: () => set({ sessionId: null }),
      
      // VSL State Actions
      loadScenes: (scenes) => set({ scenes, currentScene: 0 }),
      
      setCurrentScene: (sceneIndex) => {
        const { scenes } = get();
        if (sceneIndex >= 0 && sceneIndex < scenes.length) {
          set({ currentScene: sceneIndex, currentTime: 0 });
        }
      },
      
      nextScene: () => {
        const { currentScene, scenes, currentTime } = get();
        if (currentScene < scenes.length - 1) {
          const previousScenesDuration = scenes.slice(0, currentScene + 1).reduce((acc, s) => acc + s.duration, 0);
          set({ currentScene: currentScene + 1, currentTime: previousScenesDuration });
        }
      },
      
      previousScene: () => {
        const { currentScene } = get();
        if (currentScene > 0) {
          set({ currentScene: currentScene - 1, currentTime: 0 });
        }
      },
      
      playScene: () => set({ isPlaying: true }),
      pauseScene: () => set({ isPlaying: false }),
      
      updateCurrentTime: (time) => {
        set((state) => ({
          currentTime: time,
          sync: { ...state.sync, currentTime: time },
        }));
      },
      
      setCurrentSubtitle: (subtitle) => set({ currentSubtitle: subtitle }),
      
      // Audio State Actions
      setBackgroundMusicPlaying: (isPlaying) =>
        set((state) => ({
          backgroundMusic: { ...state.backgroundMusic, isPlaying },
        })),
      
      setBackgroundMusicVolume: (volume) =>
        set((state) => ({
          backgroundMusic: { ...state.backgroundMusic, volume },
        })),
      
      setTTSAudioPlaying: (isPlaying) =>
        set((state) => ({
          ttsAudio: { ...state.ttsAudio, isPlaying },
        })),
      
      setTTSAudioChunkIndex: (index) =>
        set((state) => ({
          ttsAudio: { ...state.ttsAudio, currentChunkIndex: index },
        })),
      
      setSceneStartTime: (time) =>
        set((state) => ({
          sync: { ...state.sync, sceneStartTime: time },
        })),
      
      // Reset Action
      reset: () => set(initialState),
    }),
    {
      name: 'vsl-storage',
      partialize: (state) => ({
        userData: state.userData,
        astrologyData: state.astrologyData,
        sessionId: state.sessionId,
      }),
    }
  )
);
