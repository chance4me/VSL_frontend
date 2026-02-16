'use client'

import { useEffect, useRef } from 'react'
import { useVSLStore } from '@/store/vslStore'
import type { Screen } from '@/lib/types/vsl.types'

interface ScreenAudioPlayerProps {
  sceneId: string
  screenId: string
  screenData: Screen
  sceneTime: number
}

export default function ScreenAudioPlayer({ sceneId, screenId, screenData, sceneTime }: ScreenAudioPlayerProps) {
  const { isPlaying, setTTSAudioPlaying, nextScreen, setCurrentScreen, scenes, currentScene, currentScreen } = useVSLStore()
  const audioRef = useRef<HTMLAudioElement>(null)
  const hasStartedRef = useRef<boolean>(false)
  const cumulativeTimeRef = useRef<number>(0)
  const previousScreenDurationRef = useRef<number>(0)

  const screenKeyRef = useRef<string>('')
  const screenStartDelayRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !screenData.audioUrl) {
      console.log('[ScreenAudioPlayer] Missing audio or audioUrl:', { 
        hasAudio: !!audio, 
        hasAudioUrl: !!screenData.audioUrl,
        screenId,
        sceneId 
      })
      return
    }

    const screenKey = `${sceneId}-${screenId}`
    const isNewScreen = screenKeyRef.current !== screenKey

    if (isNewScreen) {
      console.log('[ScreenAudioPlayer] New screen detected:', { screenKey, sceneId, screenId })
      screenKeyRef.current = screenKey
      hasStartedRef.current = false
      
      if (screenStartDelayRef.current) {
        clearTimeout(screenStartDelayRef.current)
        screenStartDelayRef.current = null
      }
      
      audio.src = screenData.audioUrl
      audio.load()
    }

    const calculateCumulativeTime = () => {
      let total = 0
      const currentSceneData = scenes[currentScene]
      
      if (currentSceneData?.screens) {
        for (let i = 0; i < currentScreen; i++) {
          total += currentSceneData.screens[i]?.duration || 0
        }
      }
      
      return total
    }

    cumulativeTimeRef.current = calculateCumulativeTime()

    if (isPlaying && screenKeyRef.current === screenKey) {
      if (!hasStartedRef.current) {
        const startAudio = () => {
          console.log('[ScreenAudioPlayer] Attempting to start audio:', { 
            isPlaying, 
            hasStarted: hasStartedRef.current, 
            screenKey,
            audioUrl: screenData.audioUrl 
          })
          
          const waitForReady = () => {
            if (audio.readyState >= 2 && !hasStartedRef.current && screenKeyRef.current === screenKey) {
              const playPromise = audio.play()
              if (playPromise !== undefined) {
                playPromise
                  .then(() => {
                    if (!hasStartedRef.current && screenKeyRef.current === screenKey) {
                      console.log('[ScreenAudioPlayer] Audio started successfully:', { sceneId, screenId })
                      setTTSAudioPlaying(true)
                      hasStartedRef.current = true
                    }
                  })
                  .catch((error) => {
                    console.warn('[ScreenAudioPlayer] Audio play failed:', error)
                  })
              }
            } else if (!hasStartedRef.current && screenKeyRef.current === screenKey) {
              setTimeout(waitForReady, 50)
            }
          }
          
          waitForReady()
        }

        if (isNewScreen) {
          screenStartDelayRef.current = setTimeout(() => {
            if (screenKeyRef.current === screenKey && isPlaying) {
              startAudio()
            }
            screenStartDelayRef.current = null
          }, 500)
        } else {
          startAudio()
        }
      } else if (audio.paused) {
        const playPromise = audio.play()
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              console.log('[ScreenAudioPlayer] Audio resumed from pause:', { sceneId, screenId, currentTime: audio.currentTime })
              setTTSAudioPlaying(true)
            })
            .catch((error) => {
              console.warn('[ScreenAudioPlayer] Audio resume failed:', error)
            })
        }
      }
    } else if (!isPlaying && audio && !audio.paused) {
      audio.pause()
      setTTSAudioPlaying(false)
    }

    const handleEnded = () => {
      if (screenKeyRef.current === screenKey) {
        console.log('[ScreenAudioPlayer] Screen audio ended:', { sceneId, screenId })
        setTTSAudioPlaying(false)
        hasStartedRef.current = false
        
        setTimeout(() => {
          if (screenKeyRef.current === screenKey) {
            const currentSceneData = scenes[currentScene]
            if (currentScreen < (currentSceneData?.screens?.length || 0) - 1) {
              setCurrentScreen(currentScreen + 1)
            } else {
              nextScreen()
            }
          }
        }, 500)
      }
    }

    audio.addEventListener('ended', handleEnded)

    return () => {
      if (screenStartDelayRef.current) {
        clearTimeout(screenStartDelayRef.current)
        screenStartDelayRef.current = null
      }
      if (audio) {
        audio.removeEventListener('ended', handleEnded)
      }
    }
  }, [isPlaying, screenData.audioUrl, sceneId, screenId, setTTSAudioPlaying, nextScreen, setCurrentScreen, scenes, currentScene, currentScreen])

  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).__vslAudioRef = audioRef
    }
  }, [])

  if (!screenData.audioUrl) {
    return null
  }

  return (
    <audio
      ref={audioRef}
      preload="auto"
      className="hidden"
      crossOrigin="anonymous"
    />
  )
}
