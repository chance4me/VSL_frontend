'use client'

import { useEffect, useState } from 'react'
import { useVSLStore } from '@/store/vslStore'
import type { Scene } from '@/lib/types/vsl.types'
import Scene1Opening from '@/components/scenes/Scene1Opening'
import Scene2SunSign from '@/components/scenes/Scene2SunSign'
import Scene3RisingSign from '@/components/scenes/Scene3RisingSign'
import Scene4MoonSign from '@/components/scenes/Scene4MoonSign'
import Scene5Concern from '@/components/scenes/Scene5Concern'
import Scene6Closing from '@/components/scenes/Scene6Closing'
import SubtitleRenderer from './SubtitleRenderer'
import AudioController from './AudioController'

interface SceneManagerProps {
  scenes: Scene[]
  currentSceneIndex: number
  isPlaying: boolean
  currentTime: number
  onPlay: () => void
  onPause: () => void
}

export default function SceneManager({
  scenes,
  currentSceneIndex,
  isPlaying,
  currentTime,
  onPlay,
  onPause,
}: SceneManagerProps) {
  const { nextScene, setCurrentScene } = useVSLStore()
  const [isTransitioning, setIsTransitioning] = useState(false)

  const currentScene = scenes[currentSceneIndex]
  const previousScenesDuration = scenes.slice(0, currentSceneIndex).reduce((acc, s) => acc + s.duration, 0)
  const sceneSpecificTime = Math.max(0, currentTime - previousScenesDuration)

  useEffect(() => {
    if (!isPlaying || !currentScene) return

    // Pause Scene 1 at 18 seconds to wait for START button click
    if (currentScene.id === 'scene1-opening' && sceneSpecificTime >= 18) {
      onPause()
      return
    }

    const sceneDuration = currentScene.duration
    if (sceneSpecificTime >= sceneDuration && !isTransitioning) {
      if (currentSceneIndex < scenes.length - 1) {
        setIsTransitioning(true)
        setTimeout(() => {
          nextScene()
          setIsTransitioning(false)
        }, 500)
      } else {
        onPause()
      }
    }
  }, [sceneSpecificTime, currentScene, currentSceneIndex, scenes.length, isPlaying, isTransitioning, nextScene, onPause])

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
    <div className="relative w-full h-screen overflow-hidden">
      {currentScene.backgroundImage && (
        <div
          className={`absolute inset-0 bg-cover bg-center ${enterTransition}`}
          style={{
            backgroundImage: `url(${currentScene.backgroundImage})`,
          }}
        />
      )}
      
      <div className={`absolute inset-0 bg-black/30 ${enterTransition}`} />

      <div className={`relative z-10 w-full h-full ${enterTransition}`}>
        {currentScene.id === 'scene1-opening' && (
          <Scene1Opening sceneTime={sceneSpecificTime} onStart={onPlay} />
        )}
        
        {currentScene.id === 'scene2-sun-sign' && (
          <Scene2SunSign sceneTime={sceneSpecificTime} />
        )}
        
        {currentScene.id === 'scene3-rising-sign' && (
          <Scene3RisingSign sceneTime={sceneSpecificTime} />
        )}
        
        {currentScene.id === 'scene4-moon-sign' && (
          <Scene4MoonSign sceneTime={sceneSpecificTime} />
        )}
        
        {currentScene.id === 'scene5-concern' && (
          <Scene5Concern sceneTime={sceneSpecificTime} />
        )}
        
        {currentScene.id === 'scene6-closing' && (
          <Scene6Closing sceneTime={sceneSpecificTime} />
        )}
        
        {currentScene.id !== 'scene1-opening' && currentScene.id !== 'scene2-sun-sign' && currentScene.id !== 'scene3-rising-sign' && currentScene.id !== 'scene4-moon-sign' && currentScene.id !== 'scene5-concern' && currentScene.id !== 'scene6-closing' && (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-4xl font-bold text-gradient mb-4">
                {currentScene.name}
              </h2>
              <p className="text-foreground/70 mb-8">
                Scene {currentSceneIndex + 1} of {scenes.length}
              </p>
              
              <div className="flex gap-4 justify-center">
                {!isPlaying ? (
                  <button
                    onClick={onPlay}
                    className="px-6 py-3 bg-cosmic-primary text-white rounded-lg hover:bg-cosmic-primary/80 transition-colors"
                  >
                    Play
                  </button>
                ) : (
                  <button
                    onClick={onPause}
                    className="px-6 py-3 bg-cosmic-secondary text-white rounded-lg hover:bg-cosmic-secondary/80 transition-colors"
                  >
                    Pause
                  </button>
                )}
              </div>

              <div className="mt-8">
                <p className="text-foreground/60 text-sm mb-2">
                  Scene Time: {sceneSpecificTime.toFixed(1)}s / {currentScene.duration}s
                </p>
                <p className="text-foreground/50 text-xs">
                  Total Time: {currentTime.toFixed(1)}s
                </p>
                <div className="mt-2 w-64 h-1 bg-cosmic-light rounded-full overflow-hidden mx-auto">
                  <div
                    className="h-full bg-cosmic-primary transition-all duration-100"
                    style={{
                      width: `${Math.min(100, (sceneSpecificTime / currentScene.duration) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      
      <div className="absolute top-4 left-4 z-20">
        <button
          onClick={isPlaying ? onPause : onPlay}
          className="bg-cosmic-primary hover:bg-cosmic-primary/80 text-white px-6 py-3 rounded-lg transition-colors flex items-center gap-2 shadow-lg"
        >
          {isPlaying ? (
            <>
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M6 4h4v12H6V4zm4 0h4v12h-4V4z" />
              </svg>
              <span className="text-sm font-medium">Pause</span>
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M6 4l8 6-8 6V4z" />
              </svg>
              <span className="text-sm font-medium">Play</span>
            </>
          )}
        </button>
      </div>

      <div className="absolute top-4 right-4 z-20 bg-black/80 px-4 py-3 rounded-lg border border-cosmic-primary/30">
        <div className="space-y-1">
          <p className="text-foreground text-sm font-semibold">
            Scene: {sceneSpecificTime.toFixed(1)}s / {currentScene.duration}s
          </p>
          <p className="text-foreground/70 text-xs">
            Total: {currentTime.toFixed(1)}s
          </p>
        </div>
      </div>

      <AudioController sceneId={currentScene.id} sceneTime={sceneSpecificTime} />
      <SubtitleRenderer currentTime={currentTime} sceneTime={sceneSpecificTime} />
    </div>
  )
}
