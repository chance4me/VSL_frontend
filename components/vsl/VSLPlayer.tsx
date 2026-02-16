'use client'

import { useEffect, useRef } from 'react'
import { useVSLStore } from '@/store/vslStore'
import type { Scene } from '@/lib/types/vsl.types'
import SceneManager from './SceneManager'

interface VSLPlayerProps {
  sessionId: string
}

export default function VSLPlayer({ sessionId }: VSLPlayerProps) {
  const {
    scenes,
    currentScene,
    isPlaying,
    currentTime,
    userData,
    astrologyData,
    loadScenes,
    playScene,
    pauseScene,
    updateCurrentTime,
    setSessionId,
  } = useVSLStore()

  const timeIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const sceneStartTimeRef = useRef<number>(0)
  const sceneStartTotalTimeRef = useRef<number>(0)
  const lastSceneRef = useRef<number>(-1)

  useEffect(() => {
    setSessionId(sessionId)
  }, [sessionId, setSessionId])

  useEffect(() => {
    if (userData && astrologyData && scenes.length === 0) {
      const generatedScenes = generateSceneSequence(userData, astrologyData)
      loadScenes(generatedScenes)
      // Auto-play first scene
      if (!isPlaying) {
        playScene()
      }
    }
  }, [userData, astrologyData, scenes.length, loadScenes, isPlaying, playScene])

  // Reset timing only when scene changes
  useEffect(() => {
    if (scenes.length > 0 && currentScene !== lastSceneRef.current) {
      lastSceneRef.current = currentScene
      sceneStartTotalTimeRef.current = scenes.slice(0, currentScene).reduce((acc, s) => acc + s.duration, 0)
      // Adjust start time to account for current time
      const elapsedInCurrentScene = currentTime - sceneStartTotalTimeRef.current
      sceneStartTimeRef.current = Date.now() - (elapsedInCurrentScene * 1000)
    }
  }, [currentScene, scenes, currentTime])

  // Handle play/pause without resetting timing
  useEffect(() => {
    if (isPlaying && scenes.length > 0) {
      // Only adjust start time when starting playback or resuming from pause
      if (!timeIntervalRef.current) {
        sceneStartTotalTimeRef.current = scenes.slice(0, currentScene).reduce((acc, s) => acc + s.duration, 0)
        const elapsedInCurrentScene = currentTime - sceneStartTotalTimeRef.current
        sceneStartTimeRef.current = Date.now() - (elapsedInCurrentScene * 1000)
      }
      
      timeIntervalRef.current = setInterval(() => {
        const elapsed = (Date.now() - sceneStartTimeRef.current) / 1000
        const totalTime = sceneStartTotalTimeRef.current + elapsed
        updateCurrentTime(totalTime)
      }, 100)
    } else {
      if (timeIntervalRef.current) {
        clearInterval(timeIntervalRef.current)
        timeIntervalRef.current = null
      }
    }

    return () => {
      if (timeIntervalRef.current) {
        clearInterval(timeIntervalRef.current)
      }
    }
  }, [isPlaying, scenes, currentScene, updateCurrentTime])

  const handlePlay = () => {
    playScene()
  }

  const handlePause = () => {
    pauseScene()
  }

  if (scenes.length === 0) {
    return (
      <div className="min-h-screen bg-cosmic-dark flex items-center justify-center">
        <div className="text-center">
          <p className="text-foreground/70 mb-4">Loading VSL experience...</p>
          {!userData && <p className="text-foreground/50 text-sm">Loading user data...</p>}
          {!astrologyData && <p className="text-foreground/50 text-sm">Loading astrology data...</p>}
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen bg-cosmic-dark overflow-hidden">
      <SceneManager
        scenes={scenes}
        currentSceneIndex={currentScene}
        isPlaying={isPlaying}
        currentTime={currentTime}
        onPlay={handlePlay}
        onPause={handlePause}
      />
    </div>
  )
}

function generateSceneSequence(userData: any, astrologyData: any): Scene[] {
  const sunSign = astrologyData?.sun?.sign || 'Unknown'
  const risingSign = astrologyData?.rising?.sign || 'Unknown'
  const moonSign = astrologyData?.moon?.sign || 'Unknown'
  const concern = userData?.concern || 'general'

  return [
    {
      id: 'scene1-opening',
      name: 'Opening & Welcome',
      duration: 20,
      backgroundImage: '/images/backgrounds/main-background.jpg',
      components: [],
      audio: {
        backgroundMusicUrl: '/audio/background-music.mp3',
        backgroundMusicVolume: 0.2,
      },
      subtitles: [
        {
          id: 'subtitle-1',
          text: `Thank you for requesting your personalized natal chart reading, ${userData?.name || '[NAME]'}.`,
          startTime: 0,
          endTime: 3,
          position: 'bottom',
        },
        {
          id: 'subtitle-2',
          text: 'Over the next few minutes, we will explore the planetary positions at your exact time and place of birth.',
          startTime: 3,
          endTime: 7,
          position: 'bottom',
        },
        {
          id: 'subtitle-3',
          text: `${userData?.name || '[NAME]'}, Your natal chart is a picture of the sky at the moment you were born.`,
          startTime: 5,
          endTime: 9,
          position: 'bottom',
        },
        {
          id: 'subtitle-4',
          text: 'It tells a story of who you are, the energy you carry with you, and what you are here to master in your life.',
          startTime: 7,
          endTime: 11,
          position: 'bottom',
        },
        {
          id: 'subtitle-5',
          text: 'This is why many people refer to it as the user manual for your soul.',
          startTime: 9,
          endTime: 13,
          position: 'bottom',
        },
        {
          id: 'subtitle-6',
          text: 'Your natal chart is formed by three core placements – your Sun, Rising, and Moon – and each one reveals a different layer of who you are.',
          startTime: 11,
          endTime: 16,
          position: 'bottom',
        },
        {
          id: 'subtitle-7',
          text: 'What you\'re seeing now is your cosmic fingerprint – a snapshot of the sky the exact moment you were born.',
          startTime: 13,
          endTime: 17,
          position: 'bottom',
        },
        {
          id: 'subtitle-8',
          text: `This chart holds the blueprint of your personality, your patterns… and your purpose.`,
          startTime: 15,
          endTime: 18,
          position: 'bottom',
        },
        {
          id: 'subtitle-9',
          text: `And I can already see your natal chart has uncovered some vital truths about ${userData?.concern || '[CONCERN]'} that could be the reason why you experience repeating patterns in this area of your life.`,
          startTime: 16,
          endTime: 20,
          position: 'bottom',
        },
      ],
      transitions: {
        enter: 'fade',
        exit: 'fade',
      },
    },
    {
      id: 'scene2-sun-sign',
      name: `Sun Sign: ${sunSign}`,
      duration: 35,
      backgroundImage: '/images/backgrounds/main-background.jpg',
      components: [],
      audio: {
        backgroundMusicUrl: '/audio/background-music.mp3',
        backgroundMusicVolume: 0.2,
      },
      subtitles: [
        {
          id: 'subtitle-sun-1',
          text: 'First, let\'s start with your Sun sign.',
          startTime: 0,
          endTime: 3,
          position: 'bottom',
        },
        {
          id: 'subtitle-sun-2',
          text: 'Your Sun sign is calculated by determining the exact position of the Sun at the moment you were born.',
          startTime: 3,
          endTime: 8,
          position: 'bottom',
        },
        {
          id: 'subtitle-sun-3',
          text: `On ${userData?.dateOfBirth ? new Date(userData.dateOfBirth).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : '[DOB]'}, at ${userData?.timeOfBirth || '[TOB]'} in your ${userData?.birthLocation?.name || '[COB]'}, your Sun was in ${sunSign}.`,
          startTime: 8,
          endTime: 15,
          position: 'bottom',
        },
        {
          id: 'subtitle-sun-4',
          text: `As a ${sunSign} Sun, you're intuitive, compassionate, and deeply sensitive. But in astrology, this placement much deeper than those surface traits.`,
          startTime: 15,
          endTime: 22,
          position: 'bottom',
        },
        {
          id: 'subtitle-sun-5',
          text: `There's a part of you that very few people truly understand, ${userData?.name || '[NAME]'}. A complexity beneath the surface that even those closest to you don't fully grasp.`,
          startTime: 22,
          endTime: 30,
          position: 'bottom',
        },
      ],
      transitions: {
        enter: 'fade',
        exit: 'fade',
      },
    },
    {
      id: 'scene3-rising-sign',
      name: `Rising Sign: ${risingSign}`,
      duration: 4,
      backgroundImage: '/images/backgrounds/main-background.jpg',
      components: [],
      audio: {
        backgroundMusicUrl: '/audio/background-music.mp3',
        backgroundMusicVolume: 0.2,
      },
      subtitles: [],
      transitions: {
        enter: 'fade',
        exit: 'fade',
      },
    },
    {
      id: 'scene4-moon-sign',
      name: `Moon Sign: ${moonSign}`,
      duration: 5,
      backgroundImage: '/images/backgrounds/main-background.jpg',
      components: [],
      audio: {
        backgroundMusicUrl: '/audio/background-music.mp3',
        backgroundMusicVolume: 0.2,
      },
      subtitles: [],
      transitions: {
        enter: 'fade',
        exit: 'fade',
      },
    },
    {
      id: 'scene5-concern',
      name: `Focus: ${concern.charAt(0).toUpperCase() + concern.slice(1)}`,
      duration: 3,
      backgroundImage: '/images/backgrounds/main-background.jpg',
      components: [],
      audio: {
        backgroundMusicUrl: '/audio/background-music.mp3',
        backgroundMusicVolume: 0.2,
      },
      subtitles: [],
      transitions: {
        enter: 'fade',
        exit: 'fade',
      },
    },
    {
      id: 'scene6-closing',
      name: 'Closing + CTA',
      duration: 7,
      backgroundImage: '/images/backgrounds/main-background.jpg',
      components: [],
      audio: {
        backgroundMusicUrl: '/audio/background-music.mp3',
        backgroundMusicVolume: 0.2,
      },
      subtitles: [],
      transitions: {
        enter: 'fade',
        exit: 'fade',
      },
    },
  ]
}
