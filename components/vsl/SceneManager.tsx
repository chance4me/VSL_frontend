'use client'

import { useEffect, useState, useRef } from 'react'
import { useVSLStore } from '@/store/vslStore'
import type { Scene } from '@/lib/types/vsl.types'
import SubtitleRenderer from './SubtitleRenderer'
import ScreenAudioPlayer from './ScreenAudioPlayer'

interface SceneManagerProps {
  scenes: Scene[]
  currentSceneIndex: number
  currentScreenIndex: number
  isPlaying: boolean
  currentTime: number
  onPlay: () => void
  onPause: () => void
}

const BACKGROUND_IMAGE = '/images/backgrounds/main-background.jpg'

export default function SceneManager({
  scenes: scenesProp,
  currentSceneIndex,
  currentScreenIndex,
  isPlaying,
  currentTime,
  onPlay,
  onPause,
}: SceneManagerProps) {
  const { scenes, nextScreen, setCurrentScreen } = useVSLStore()
  const [isTransitioning, setIsTransitioning] = useState(false)
  const lastSceneIndexRef = useRef<number>(-1)

  const scenesToUse = scenes.length > 0 ? scenes : scenesProp
  const currentScene = scenesToUse[currentSceneIndex]
  const currentScreenData = currentScene?.screens?.[currentScreenIndex]
  const previousScenesDuration = scenes.slice(0, currentSceneIndex).reduce((acc, s) => acc + (s.duration || 0), 0)
  const previousScreensDuration = currentScene?.screens?.slice(0, currentScreenIndex).reduce((acc, s) => acc + (s.duration || 0), 0) || 0
  const sceneSpecificTime = Math.max(0, currentTime - previousScenesDuration - previousScreensDuration)

  useEffect(() => {
    const isSceneChange = lastSceneIndexRef.current !== currentSceneIndex
    if (isSceneChange) {
      lastSceneIndexRef.current = currentSceneIndex
      setIsTransitioning(true)
      setTimeout(() => {
        setIsTransitioning(false)
      }, 500)
      
      if (currentScene?.screens) {
      }
    }
  }, [currentSceneIndex, currentScene])


  if (!currentScene) {
    return (
      <div className="min-h-screen bg-cosmic-dark flex items-center justify-center">
        <p className="text-foreground/70">No scene available</p>
      </div>
    )
  }

  const getTransitionClass = (type: 'fade' | 'slide' | 'zoom') => {
    if (isTransitioning) {
      return 'opacity-0 transition-opacity duration-500'
    }
    
    switch (type) {
      case 'fade':
        return 'opacity-100 transition-opacity duration-500'
      case 'slide':
        return 'opacity-100 translate-x-0 transition-all duration-500'
      case 'zoom':
        return 'opacity-100 scale-100 transition-all duration-500'
      default:
        return 'opacity-100 transition-opacity duration-500'
    }
  }

  const enterTransition = getTransitionClass(currentScene.transitions.enter)

  return (
    <div
      className={`relative w-full h-screen overflow-hidden ${enterTransition}`}
      style={{
        backgroundImage: `url(${BACKGROUND_IMAGE})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <div className="absolute inset-0 bg-black/40" />

      <div className="absolute top-4 left-4 z-20">
        <button
          onClick={isPlaying ? onPause : onPlay}
          className="bg-black/80 hover:bg-black/90 px-4 py-3 rounded-lg border border-cosmic-primary/30 transition-colors"
        >
          {isPlaying ? (
            <>
              <svg
                className="w-6 h-6 text-foreground"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            </>
          ) : (
            <>
              <svg
                className="w-6 h-6 text-foreground"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                  clipRule="evenodd"
                />
              </svg>
            </>
          )}
        </button>
      </div>

      <div className="absolute top-4 right-4 z-20 bg-black/80 px-4 py-3 rounded-lg border border-cosmic-primary/30">
        <div className="space-y-1">
          <p className="text-foreground text-sm font-semibold">
            Scene: {currentSceneIndex + 1} | Screen: {currentScreenIndex + 1}
          </p>
          <p className="text-foreground/70 text-xs">
            Time: {sceneSpecificTime.toFixed(1)}s
          </p>
        </div>
      </div>

      {currentScreenData ? (
        <>
          {currentScreenData.audioUrl ? (
            <ScreenAudioPlayer
              sceneId={currentScene.id}
              screenId={currentScreenData.screenId}
              screenData={currentScreenData}
              sceneTime={sceneSpecificTime}
            />
          ) : (
            <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 z-30">
              <div className="bg-black/80 px-6 py-4 rounded-lg">
                <p className="text-white text-sm">Loading audio for this screen...</p>
              </div>
            </div>
          )}
          <SubtitleRenderer currentTime={currentTime} sceneTime={sceneSpecificTime} />
        </>
      ) : (
        <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 z-30">
          <div className="bg-black/80 px-6 py-4 rounded-lg">
            <p className="text-white text-sm">No screen data available</p>
          </div>
        </div>
      )}
    </div>
  )
}
