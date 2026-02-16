'use client'

import { useEffect, useRef, useState } from 'react'
import { useVSLStore } from '@/store/vslStore'

const MAX_RETRIES = 3

export default function ScreenPreloader() {
  const {
    scenes,
    currentScene,
    currentScreen,
    subtitleContent,
    sessionId,
    updateScreenData,
    setScreenAudioReady,
    screenAudioReady,
  } = useVSLStore()

  const [isLoadingFirstScreen, setIsLoadingFirstScreen] = useState<boolean>(false)
  const preloadQueueRef = useRef<Array<{ sceneId: string; screenId: string; subtitleText: string }>>([])
  const isPreloadingRef = useRef<boolean>(false)
  const currentRequestRef = useRef<{ sceneId: string; screenId: string } | null>(null)

  useEffect(() => {
    if (!subtitleContent || !sessionId || scenes.length === 0) return

    const buildPreloadQueue = () => {
      const queue: Array<{ sceneId: string; screenId: string; subtitleText: string }> = []
      
      for (const scene of scenes) {
        if (scene.screens) {
          for (const screen of scene.screens) {
            const screenKey = `${scene.id}-${screen.screenId}`
            const isLoaded = screenAudioReady[screenKey] || screen.isLoaded
            const subtitleText = screen.subtitle?.text || subtitleContent[scene.id]?.screens?.find(s => s.screenId === screen.screenId)?.subtitle?.text
            
            if (!isLoaded && subtitleText && subtitleText.length <= 2000) {
              queue.push({
                sceneId: scene.id,
                screenId: screen.screenId,
                subtitleText,
              })
            }
          }
        }
      }
      
      return queue
    }

    const queue = buildPreloadQueue()
    preloadQueueRef.current = queue

    if (queue.length > 0 && !isPreloadingRef.current) {
      startPreloading()
    }
  }, [subtitleContent, sessionId, scenes, screenAudioReady])

  const loadScreenAudio = async (sceneId: string, screenId: string, subtitleText: string, attemptNumber = 1): Promise<boolean> => {
    try {
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
      const response = await fetch(`${apiBaseUrl}/api/vsl/screen-audio`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sceneId,
          screenId,
          subtitleText,
          voiceId: 'Hades',
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const result = await response.json()
      if (result.success && result.data) {
        const { audioUrl, subtitle, duration } = result.data
        const screenKey = `${sceneId}-${screenId}`
        const existingScreen = scenes.find(s => s.id === sceneId)?.screens?.find(sc => sc.screenId === screenId)
        const existingSubtitle = existingScreen?.subtitle || subtitleContent?.[sceneId]?.screens?.find(s => s.screenId === screenId)?.subtitle
        
        updateScreenData(sceneId, screenId, {
          audioUrl,
          subtitle: {
            id: existingSubtitle?.id || subtitle.id || `subtitle-${screenId}`,
            text: existingSubtitle?.text || subtitle.text,
            startTime: subtitle.startTime || 0,
            endTime: subtitle.endTime || duration,
            position: existingSubtitle?.position || subtitle.position || 'bottom',
            words: subtitle.words || [],
          },
          duration,
          isLoaded: true,
          isLoading: false,
          error: undefined,
          retryCount: 0,
        })
        
        setScreenAudioReady(screenKey, true)
        console.log(`[ScreenPreloader] Successfully loaded screen ${sceneId}-${screenId} on attempt ${attemptNumber}`)
        return true
      } else {
        throw new Error(result.error?.message || 'Unknown error')
      }
    } catch (error) {
      console.error(`[ScreenPreloader] Error loading screen ${sceneId}-${screenId} (attempt ${attemptNumber}/${MAX_RETRIES}):`, error)
      
      if (attemptNumber < MAX_RETRIES) {
        const delay = 1000 * attemptNumber
        console.log(`[ScreenPreloader] Retrying screen ${sceneId}-${screenId} in ${delay}ms... (attempt ${attemptNumber + 1}/${MAX_RETRIES})`)
        await new Promise(resolve => setTimeout(resolve, delay))
        return loadScreenAudio(sceneId, screenId, subtitleText, attemptNumber + 1)
      } else {
        const screenKey = `${sceneId}-${screenId}`
        const errorMessage = `Failed to load after ${MAX_RETRIES} attempts: ${error instanceof Error ? error.message : 'Unknown error'}`
        console.error(`[ScreenPreloader] ${errorMessage}`)
        updateScreenData(sceneId, screenId, {
          isLoading: false,
          error: errorMessage,
          retryCount: MAX_RETRIES,
        })
        return false
      }
    }
  }

  const startPreloading = async () => {
    if (isPreloadingRef.current) return
    isPreloadingRef.current = true

    const currentSceneData = scenes[currentScene]
    const firstScreen = currentSceneData?.screens?.[0]
    
    if (firstScreen && subtitleContent) {
      const firstScreenData = subtitleContent[currentSceneData.id]?.screens?.find(s => s.screenId === firstScreen.screenId)
      const firstScreenText = firstScreenData?.subtitle?.text
      
      if (firstScreenText && firstScreenText.length <= 2000) {
        const screenKey = `${currentSceneData.id}-${firstScreen.screenId}`
        const isFirstScreenLoaded = screenAudioReady[screenKey] || firstScreen.isLoaded
        
        if (!isFirstScreenLoaded) {
          setIsLoadingFirstScreen(true)
          updateScreenData(currentSceneData.id, firstScreen.screenId, { isLoading: true })
          
          currentRequestRef.current = { sceneId: currentSceneData.id, screenId: firstScreen.screenId }
          const success = await loadScreenAudio(currentSceneData.id, firstScreen.screenId, firstScreenText)
          
          if (success) {
            setIsLoadingFirstScreen(false)
          }
          currentRequestRef.current = null
        }
      }
    }

    while (preloadQueueRef.current.length > 0) {
      const next = preloadQueueRef.current.shift()
      if (!next) break

      const screenKey = `${next.sceneId}-${next.screenId}`
      const isLoaded = screenAudioReady[screenKey]
      
      if (!isLoaded && next.subtitleText.length <= 2000) {
        const screen = scenes.find(s => s.id === next.sceneId)?.screens?.find(sc => sc.screenId === next.screenId)
        if (screen && !screen.isLoaded) {
          updateScreenData(next.sceneId, next.screenId, { isLoading: true })
          await loadScreenAudio(next.sceneId, next.screenId, next.subtitleText)
        }
      }
    }

    isPreloadingRef.current = false
  }

  if (isLoadingFirstScreen) {
    return (
      <div className="fixed inset-0 bg-cosmic-dark flex items-center justify-center z-50">
        <div className="text-center">
          <p className="text-foreground/70 mb-4">Preparing your personalized reading...</p>
          <p className="text-foreground/50 text-sm">Loading audio and subtitles for Scene 1...</p>
        </div>
      </div>
    )
  }

  return null
}
