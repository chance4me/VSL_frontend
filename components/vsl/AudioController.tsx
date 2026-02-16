'use client'

import { useEffect, useRef, useState } from 'react'
import { useVSLStore } from '@/store/vslStore'
import type { Subtitle } from '@/lib/types/vsl.types'

interface AudioControllerProps {
  sceneId: string
  sceneTime: number
}

export default function AudioController({ sceneId, sceneTime }: AudioControllerProps) {
  const { scenes, currentScene, isPlaying, setTTSAudioPlaying, setTTSAudioChunkIndex, sessionId, loadScenes } = useVSLStore()
  const audioRef = useRef<HTMLAudioElement>(null)
  const [audioQueue, setAudioQueue] = useState<Array<{ url: string; chunkIndex: number; subtitles: Subtitle[] }>>([])
  const [currentChunkIndex, setCurrentChunkIndex] = useState<number>(-1)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [synchronizedSubtitles, setSynchronizedSubtitles] = useState<Subtitle[]>([])
  const [cumulativeAudioTime, setCumulativeAudioTime] = useState<number>(0)
  const chunkStartTimesRef = useRef<Map<number, number>>(new Map())
  const currentSceneData = scenes[currentScene]
  const previousSceneIdRef = useRef<string | null>(null)
  
  if (typeof window !== 'undefined') {
    (window as any).__vslAudioRef = audioRef
  }

  useEffect(() => {
    if (currentSceneData?.id !== sceneId) {
      if (previousSceneIdRef.current !== sceneId) {
        console.log('[AudioController] Scene changed, resetting audio state:', {
          previousScene: previousSceneIdRef.current,
          newScene: sceneId,
        })
        setCurrentChunkIndex(-1)
        setAudioQueue([])
        setCumulativeAudioTime(0)
        chunkStartTimesRef.current.clear()
        if (audioRef.current) {
          audioRef.current.pause()
          audioRef.current.src = ''
          audioRef.current.currentTime = 0
        }
        previousSceneIdRef.current = sceneId
      }
      return
    }

    const scene = currentSceneData
    const { sessionId } = useVSLStore.getState()
    
    if (!scene.audio?.ttsAudioUrl && sessionId && (!scene.subtitles || scene.subtitles.length === 0)) {
      generateSceneAudio(sessionId, sceneId)
    }
  }, [sceneId, currentSceneData, sessionId])

  const generateSceneAudio = async (sessionId: string, sceneId: string) => {
    if (isLoading) return
    setIsLoading(true)

    const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

    console.log('[AudioController] Starting audio generation request:', {
      sceneId,
      sessionId,
      apiUrl: `${apiBaseUrl}/api/vsl/scene-audio/stream`,
    })

    try {
      const response = await fetch(`${apiBaseUrl}/api/vsl/scene-audio/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId,
          sceneId,
          voiceId: 'Hades',
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to generate TTS audio')
      }

      console.log('[AudioController] SSE connection established, starting to read chunks...')

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      const queue: Array<{ url: string; chunkIndex: number; subtitles: Subtitle[] }> = []

      if (!reader) {
        throw new Error('No response body reader')
      }

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))
              
              if (data.type === 'final' && data.synchronizedSubtitles) {
                console.log('[AudioController] Final message received:', {
                  sceneId,
                  subtitleCount: data.synchronizedSubtitles.length,
                  totalDuration: data.totalDuration,
                })
                setSynchronizedSubtitles(data.synchronizedSubtitles)
                const updatedScenes = scenes.map((scene) => {
                  if (scene.id === sceneId) {
                    return {
                      ...scene,
                      subtitles: data.synchronizedSubtitles,
                      duration: data.totalDuration || scene.duration,
                    }
                  }
                  return scene
                })
                loadScenes(updatedScenes)
              }
              
              if (data.audioUrl) {
                const chunkInfo = {
                  url: data.audioUrl,
                  chunkIndex: data.chunkIndex || 0,
                  subtitles: data.subtitles || [],
                }
                
                const isScene1 = sceneId === 'scene1-opening'
                const isLastChunk = data.isLast || false
                const isScene1LastChunk = isScene1 && isLastChunk
                
                console.log('[AudioController] Audio chunk arrived:', {
                  sceneId,
                  chunkIndex: chunkInfo.chunkIndex,
                  isFirst: queue.length === 0,
                  isLast: isLastChunk,
                  isScene1: isScene1,
                  isScene1LastChunk: isScene1LastChunk,
                  audioUrlLength: chunkInfo.url.length,
                  audioUrlPreview: chunkInfo.url.substring(0, 100) + (chunkInfo.url.length > 100 ? '...' : ''),
                  subtitleCount: chunkInfo.subtitles.length,
                })
                
                queue.push(chunkInfo)
                
                if (queue.length === 1) {
                  console.log('[AudioController] First chunk received - setting sceneAudioReady to true for scene:', sceneId)
                  setCurrentChunkIndex(0)
                  setAudioQueue([queue[0]])
                  const { setSceneAudioReady } = useVSLStore.getState()
                  setSceneAudioReady(sceneId, true)
                } else {
                  console.log('[AudioController] Additional chunk received - total chunks:', queue.length)
                  setAudioQueue([...queue])
                }
              }
              if (data.isLast && queue.length > 0) {
                const isScene1 = sceneId === 'scene1-opening'
                if (isScene1) {
                  console.log('[AudioController] Scene 1 last chunk received - finalizing queue with', queue.length, 'chunks')
                } else {
                  console.log('[AudioController] Last chunk flag received for scene', sceneId, '- finalizing queue with', queue.length, 'chunks')
                }
                setAudioQueue([...queue])
              }
            } catch (e) {
              console.warn('[AudioController] Failed to parse SSE data:', e)
            }
          }
        }
      }

      if (queue.length > 0) {
        console.log('[AudioController] Stream completed - final queue has', queue.length, 'chunks')
        setAudioQueue(queue)
      } else {
        console.warn('[AudioController] Stream completed but no chunks were received')
      }
    } catch (error) {
      console.error('[AudioController] TTS generation error:', error)
    } finally {
      setIsLoading(false)
      console.log('[AudioController] Audio generation process finished')
    }
  }

  const playChunk = (chunk: { url: string; chunkIndex: number; subtitles: Subtitle[] }, chunkStartTime: number = 0) => {
    const audio = audioRef.current
    if (!audio) return

    console.log('[AudioController] Playing audio chunk:', {
      chunkIndex: chunk.chunkIndex,
      chunkStartTime,
      audioUrlLength: chunk.url.length,
    })

    chunkStartTimesRef.current.set(chunk.chunkIndex, chunkStartTime)
    
    audio.src = chunk.url
    audio.load()
    
    const waitForReady = () => {
      if (audio.readyState >= 2) {
        const playPromise = audio.play()
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              console.log('[AudioController] Audio chunk started playing:', chunk.chunkIndex)
              setTTSAudioPlaying(true)
              setTTSAudioChunkIndex(chunk.chunkIndex)
            })
            .catch((error) => {
              console.warn('[AudioController] Audio play failed:', error)
            })
        }
      } else {
        setTimeout(waitForReady, 50)
      }
    }
    
    waitForReady()

    audio.onended = () => {
      const chunkDuration = audio.duration || 0
      const nextChunkStartTime = chunkStartTime + chunkDuration
      
      setAudioQueue((currentQueue) => {
        const nextIndex = chunk.chunkIndex + 1
        const nextChunk = currentQueue.find(c => c.chunkIndex === nextIndex)
        if (nextChunk) {
          setCurrentChunkIndex(nextIndex)
          setCumulativeAudioTime(nextChunkStartTime)
          setTimeout(() => playChunk(nextChunk, nextChunkStartTime), 0)
        } else {
          console.log('[AudioController] All chunks finished playing')
          setTTSAudioPlaying(false)
          setCurrentChunkIndex(-1)
        }
        return currentQueue
      })
    }
  }

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) {
      console.warn('[AudioController] Audio element not found')
      return
    }

    if (isPlaying && audioQueue.length > 0) {
      const targetChunkIndex = currentChunkIndex >= 0 ? currentChunkIndex : 0
      if (currentChunkIndex < 0) {
        setCurrentChunkIndex(0)
        setCumulativeAudioTime(0)
        chunkStartTimesRef.current.clear()
      }
      
      const chunkToPlay = audioQueue.find(c => c.chunkIndex === targetChunkIndex) || audioQueue[0]
      
      if (chunkToPlay) {
        const chunkStartTime = chunkStartTimesRef.current.get(chunkToPlay.chunkIndex) ?? cumulativeAudioTime
        
        if (audio.src !== chunkToPlay.url || audio.paused) {
          console.log('[AudioController] Starting playback of chunk:', {
            chunkIndex: chunkToPlay.chunkIndex,
            chunkStartTime,
            audioQueueLength: audioQueue.length,
          })
          playChunk(chunkToPlay, chunkStartTime)
        }
      } else {
        console.warn('[AudioController] No chunk found to play:', {
          targetChunkIndex,
          audioQueueChunks: audioQueue.map(c => c.chunkIndex),
        })
      }
    } else if (!isPlaying && audio && !audio.paused) {
      console.log('[AudioController] Pausing audio')
      audio.pause()
      setTTSAudioPlaying(false)
    }
  }, [isPlaying, currentChunkIndex, audioQueue, setTTSAudioPlaying, cumulativeAudioTime])

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.src = ''
      }
    }
  }, [])

  return (
    <audio
      ref={audioRef}
      preload="auto"
      className="hidden"
      crossOrigin="anonymous"
    />
  )
}
