export type Concern = 'work' | 'finance' | 'love' | 'general';

export type Gender = 'male' | 'female';

export interface BirthLocation {
  name: string;
  lat: number;
  lng: number;
  timezone?: string;
}

export interface UserData {
  name: string;
  dateOfBirth: string;
  timeOfBirth: string;
  birthLocation: BirthLocation;
  gender: Gender;
  concern: Concern;
}

export interface AstrologyData {
  sun: {
    sign: string;
    degree: number;
  };
  rising: {
    sign: string;
    degree: number;
  };
  moon: {
    sign: string;
    degree: number;
    phase?: string;
  };
  chartImageUrl: string;
}

export interface Screen {
  screenId: string;
  subtitle: Subtitle;
  audioUrl?: string;
  duration?: number;
  isLoaded?: boolean;
  isLoading?: boolean;
  error?: string;
  retryCount?: number;
}

export interface Scene {
  id: string;
  transitions: {
    enter: 'fade' | 'slide' | 'zoom';
    exit: 'fade' | 'slide' | 'zoom';
  };
  duration?: number;
  screens?: Screen[];
  subtitles?: Subtitle[];
}

export interface SceneComponent {
  type: 'text' | 'chart' | 'button' | 'overlay' | 'symbol';
  id: string;
  timing: {
    start: number;
    end: number;
    animation: 'fadeIn' | 'slideIn' | 'typewriter' | 'scale' | 'rotate';
  };
  content: {
    text?: string;
    imageUrl?: string;
    position: { x: number; y: number };
    style?: Record<string, string>;
  };
}

export interface Subtitle {
  id: string;
  text: string;
  startTime: number;
  endTime: number;
  position?: 'bottom' | 'top' | 'center';
  words?: Array<{
    text: string;
    startTime: number;
    endTime: number;
  }>;
}

export interface VSLState {
  currentScene: number;
  currentScreen: number;
  scenes: Scene[];
  isPlaying: boolean;
  currentTime: number;
  currentSubtitle: Subtitle | null;
  subtitleContent: Record<string, { screens: Array<{ screenId: string; subtitle: Subtitle }> }> | null;
}

export interface AudioState {
  backgroundMusic: {
    isPlaying: boolean;
    volume: number;
    loop: boolean;
  };
  ttsAudio: {
    isPlaying: boolean;
    currentChunkIndex: number;
  };
  sync: {
    sceneStartTime: number;
    currentTime: number;
  };
  sceneAudioReady: Record<string, boolean>;
  screenAudioReady: Record<string, boolean>;
}
