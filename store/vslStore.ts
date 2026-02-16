import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  UserData,
  AstrologyData,
  VSLState,
  AudioState,
  Scene,
  Subtitle,
  Screen,
} from '@/lib/types/vsl.types';

interface VSLStore extends VSLState, AudioState {
  userData: UserData | null;
  astrologyData: AstrologyData | null;
  sessionId: string | null;
  
  setUserData: (data: UserData) => void;
  clearUserData: () => void;
  setAstrologyData: (data: AstrologyData) => void;
  clearAstrologyData: () => void;
  setSessionId: (id: string) => void;
  clearSession: () => void;
  
  loadScenes: (scenes: Scene[]) => void;
  setCurrentScene: (sceneIndex: number) => void;
  setCurrentScreen: (screenIndex: number) => void;
  nextScene: () => void;
  previousScene: () => void;
  nextScreen: () => void;
  playScene: () => void;
  pauseScene: () => void;
  updateCurrentTime: (time: number) => void;
  setCurrentSubtitle: (subtitle: Subtitle | null) => void;
  
  setSubtitleContent: (content: Record<string, { screens: Array<{ screenId: string; subtitle: Subtitle }> }>) => void;
  updateScreenData: (sceneId: string, screenId: string, data: Partial<Screen>) => void;
  
  setBackgroundMusicPlaying: (isPlaying: boolean) => void;
  setBackgroundMusicVolume: (volume: number) => void;
  setTTSAudioPlaying: (isPlaying: boolean) => void;
  setTTSAudioChunkIndex: (index: number) => void;
  setSceneStartTime: (time: number) => void;
  setSceneAudioReady: (sceneId: string, isReady: boolean) => void;
  setScreenAudioReady: (screenKey: string, isReady: boolean) => void;
  
  reset: () => void;
}

const initialState = {
  userData: null,
  astrologyData: null,
  sceneAudioReady: {} as Record<string, boolean>,
  screenAudioReady: {} as Record<string, boolean>,
  sessionId: null,
  currentScene: 0,
  currentScreen: 0,
  scenes: [],
  isPlaying: false,
  currentTime: 0,
  currentSubtitle: null,
  subtitleContent: null,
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
  sceneAudioReady: {},
  screenAudioReady: {},
};

export const useVSLStore = create<VSLStore>()(
  persist(
    (set, get) => ({
      ...initialState,
      
      setUserData: (data) => set({ userData: data }),
      clearUserData: () => set({ userData: null }),
      setAstrologyData: (data) => set({ astrologyData: data }),
      clearAstrologyData: () => set({ astrologyData: null }),
      setSessionId: (id) => set({ sessionId: id }),
      clearSession: () => set({ sessionId: null }),
      
      loadScenes: (scenes) => set({ scenes, currentScene: 0, currentScreen: 0 }),
      
      setCurrentScene: (sceneIndex) => {
        const { scenes } = get();
        if (sceneIndex >= 0 && sceneIndex < scenes.length) {
          set({ currentScene: sceneIndex, currentScreen: 0, currentTime: 0 });
        }
      },
      
      setCurrentScreen: (screenIndex) => {
        const { currentScene, scenes } = get();
        const currentSceneData = scenes[currentScene];
        if (currentSceneData?.screens && screenIndex >= 0 && screenIndex < currentSceneData.screens.length) {
          set({ currentScreen: screenIndex });
        }
      },
      
      nextScene: () => {
        const { currentScene, scenes, currentTime } = get();
        if (currentScene < scenes.length - 1) {
          const previousScenesDuration = scenes.slice(0, currentScene + 1).reduce((acc, s) => acc + (s.duration || 0), 0);
          set({ currentScene: currentScene + 1, currentScreen: 0, currentTime: previousScenesDuration });
        }
      },
      
      previousScene: () => {
        const { currentScene } = get();
        if (currentScene > 0) {
          set({ currentScene: currentScene - 1, currentScreen: 0, currentTime: 0 });
        }
      },
      
      nextScreen: () => {
        const { currentScene, currentScreen, scenes } = get();
        const currentSceneData = scenes[currentScene];
        if (currentSceneData?.screens && currentScreen < currentSceneData.screens.length - 1) {
          set({ currentScreen: currentScreen + 1 });
        } else if (currentScene < scenes.length - 1) {
          const previousScenesDuration = scenes.slice(0, currentScene + 1).reduce((acc, s) => acc + (s.duration || 0), 0);
          set({ currentScene: currentScene + 1, currentScreen: 0, currentTime: previousScenesDuration });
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
      
      setSubtitleContent: (content) => set({ subtitleContent: content }),
      
      updateScreenData: (sceneId, screenId, data) => {
        set((state) => {
          const scenes = state.scenes.map((scene) => {
            if (scene.id === sceneId && scene.screens) {
              return {
                ...scene,
                screens: scene.screens.map((screen) =>
                  screen.screenId === screenId ? { ...screen, ...data } : screen
                ),
              };
            }
            return scene;
          });
          return { scenes };
        });
      },
      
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
      
      setSceneAudioReady: (sceneId, isReady) =>
        set((state) => ({
          sceneAudioReady: {
            ...state.sceneAudioReady,
            [sceneId]: isReady,
          },
        })),
      
      setScreenAudioReady: (screenKey, isReady) =>
        set((state) => ({
          screenAudioReady: {
            ...state.screenAudioReady,
            [screenKey]: isReady,
          },
        })),
      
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
