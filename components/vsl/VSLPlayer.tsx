'use client'

import { useEffect, useRef } from 'react'
import { useVSLStore } from '@/store/vslStore'
import type { Scene } from '@/lib/types/vsl.types'
import SceneManager from './SceneManager'
import BackgroundMusic from './BackgroundMusic'
import ScreenPreloader from './ScreenPreloader'

interface VSLPlayerProps {
  sessionId: string
}

export default function VSLPlayer({ sessionId }: VSLPlayerProps) {
  const {
    scenes,
    currentScene,
    currentScreen,
    isPlaying,
    currentTime,
    userData,
    astrologyData,
    loadScenes,
    playScene,
    pauseScene,
    updateCurrentTime,
    setSessionId,
    setSubtitleContent,
    setAstrologyData,
    setUserData,
  } = useVSLStore()

  const timeIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const sceneStartTimeRef = useRef<number>(0)
  const sceneStartTotalTimeRef = useRef<number>(0)
  const lastSceneRef = useRef<number>(-1)
  const hasLoadedInitialDataRef = useRef<boolean>(false)

  useEffect(() => {
    setSessionId(sessionId)
  }, [sessionId, setSessionId])

  useEffect(() => {
    if (hasLoadedInitialDataRef.current) return
    
    const loadInitialData = async () => {
      try {
        const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
        const response = await fetch(`${apiBaseUrl}/api/vsl/initial-data`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ sessionId }),
        })

        if (!response.ok) {
          throw new Error('Failed to load initial data')
        }

        const result = await response.json()
        if (result.success && result.data) {
          const { name, dateOfBirth, sunSign, moonSign, risingSign, chartImageUrl, subtitleContent } = result.data
          
          setUserData({
            name,
            dateOfBirth,
            timeOfBirth: userData?.timeOfBirth || '12:00',
            birthLocation: userData?.birthLocation || { name: '', lat: 0, lng: 0 },
            gender: userData?.gender || 'male',
            concern: userData?.concern || 'general',
          })
          
          setAstrologyData({
            sun: { sign: sunSign, degree: 0 },
            moon: { sign: moonSign, degree: 0 },
            rising: { sign: risingSign, degree: 0 },
            chartImageUrl,
          })
          
          setSubtitleContent(subtitleContent)
          
          const generatedScenes = generateSceneSequence(subtitleContent)
          loadScenes(generatedScenes)
          
          hasLoadedInitialDataRef.current = true
        }
      } catch (error) {
        console.error('[VSLPlayer] Error loading initial data:', error)
      }
    }

    if (sessionId && !hasLoadedInitialDataRef.current) {
      loadInitialData()
    }
  }, [sessionId, setUserData, setAstrologyData, setSubtitleContent, loadScenes, userData])

  useEffect(() => {
    if (scenes.length > 0 && currentScene !== lastSceneRef.current) {
      lastSceneRef.current = currentScene
      sceneStartTotalTimeRef.current = scenes.slice(0, currentScene).reduce((acc, s) => acc + (s.duration || 0), 0)
      const elapsedInCurrentScene = currentTime - sceneStartTotalTimeRef.current
      sceneStartTimeRef.current = Date.now() - (elapsedInCurrentScene * 1000)
    }
  }, [currentScene, scenes, currentTime])

  useEffect(() => {
    if (scenes.length === 0) return
    
    if (isPlaying && scenes.length > 0) {
      if (!timeIntervalRef.current) {
        sceneStartTotalTimeRef.current = scenes.slice(0, currentScene).reduce((acc, s) => acc + (s.duration || 0), 0)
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
  }, [isPlaying, scenes, currentScene, updateCurrentTime, currentTime])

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
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen bg-cosmic-dark overflow-hidden">
      <BackgroundMusic />
      <ScreenPreloader />
      <SceneManager
        scenes={scenes}
        currentSceneIndex={currentScene}
        currentScreenIndex={currentScreen}
        isPlaying={isPlaying}
        currentTime={currentTime}
        onPlay={handlePlay}
        onPause={handlePause}
      />
    </div>
  )
}

function generateSceneSequence(subtitleContent: Record<string, { screens: Array<{ screenId: string; subtitle: any }> }> | null): Scene[] {
  if (!subtitleContent) {
    return []
  }

  const sceneIds = ['scene1-opening', 'scene2-sun-sign', 'scene3-rising-sign', 'scene4-moon-sign', 'scene5-concern', 'scene6-closing']
  
  return sceneIds.map(sceneId => {
    const sceneData = subtitleContent[sceneId]
    const screens = sceneData?.screens?.map(screen => ({
      screenId: screen.screenId,
      subtitle: screen.subtitle,
    })) || []
    
    return {
      id: sceneId,
      transitions: {
        enter: 'fade',
        exit: 'fade',
      },
      screens,
    }
  })
}
