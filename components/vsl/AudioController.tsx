'use client'

import { useEffect, useRef, useState } from 'react'
import { useVSLStore } from '@/store/vslStore'
import type { Subtitle } from '@/lib/types/vsl.types'

interface AudioControllerProps {
  sceneId: string
  sceneTime: number
}

export default function AudioController({ sceneId, sceneTime }: AudioControllerProps) {
  const { scenes, currentScene, isPlaying, setTTSAudioPlaying, setTTSAudioChunkIndex } = useVSLStore()
  const audioRef = useRef<HTMLAudioElement>(null)
  const [audioQueue, setAudioQueue] = useState<Array<{ url: string; chunkIndex: number; subtitles: Subtitle[] }>>([])
  const [currentChunkIndex, setCurrentChunkIndex] = useState<number>(-1)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const currentSceneData = scenes[currentScene]

  useEffect(() => {
    if (!currentSceneData || currentSceneData.id !== sceneId) {
      return
    }

    const scene = currentSceneData
    if (!scene.audio?.ttsAudioUrl && scene.subtitles && scene.subtitles.length > 0) {
      const fullText = scene.subtitles.map(s => s.text).join(' ')
      if (fullText.trim().length > 0) {
        generateTTSAudio(fullText)
      }
    }
  }, [sceneId, currentSceneData])

  const generateTTSAudio = async (text: string) => {
    if (isLoading) return
    setIsLoading(true)

    const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

    try {
      const response = await fetch(`${apiBaseUrl}/api/inworld/tts/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          voiceId: 'Hades',
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to generate TTS audio')
      }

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
              if (data.audioUrl) {
                queue.push({
                  url: data.audioUrl,
                  chunkIndex: data.chunkIndex || 0,
                  subtitles: data.subtitles || [],
                })
                
                if (queue.length === 1) {
                  setCurrentChunkIndex(0)
                  playChunk(queue[0])
                }
              }
              if (data.isLast && queue.length > 0) {
                setAudioQueue([...queue])
              }
            } catch (e) {
              console.warn('Failed to parse SSE data:', e)
            }
          }
        }
      }

      if (queue.length > 0) {
        setAudioQueue(queue)
      }
    } catch (error) {
      console.error('TTS generation error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const playChunk = (chunk: { url: string; chunkIndex: number; subtitles: Subtitle[] }) => {
    const audio = audioRef.current
    if (!audio) return

    console.log('Playing audio chunk:', {
      chunkIndex: chunk.chunkIndex,
      audioUrl: chunk.url,
      urlLength: chunk.url.length,
      urlPreview: chunk.url.substring(0, 100) + (chunk.url.length > 100 ? '...' : ''),
    })

    audio.src = chunk.url
    audio.load()
    
    const playPromise = audio.play()
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setTTSAudioPlaying(true)
          setTTSAudioChunkIndex(chunk.chunkIndex)
        })
        .catch((error) => {
          console.warn('Audio play failed:', error, 'URL:', chunk.url)
        })
    }

    audio.onended = () => {
      setAudioQueue((currentQueue) => {
        const nextIndex = chunk.chunkIndex + 1
        const nextChunk = currentQueue.find(c => c.chunkIndex === nextIndex)
        if (nextChunk) {
          setCurrentChunkIndex(nextIndex)
          setTimeout(() => playChunk(nextChunk), 0)
        } else {
          setTTSAudioPlaying(false)
          setCurrentChunkIndex(-1)
        }
        return currentQueue
      })
    }
  }

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    if (isPlaying && currentChunkIndex >= 0) {
      setAudioQueue((currentQueue) => {
        if (currentQueue.length > 0) {
          const currentChunk = currentQueue.find(c => c.chunkIndex === currentChunkIndex)
          if (currentChunk && audio.paused) {
            const playPromise = audio.play()
            if (playPromise !== undefined) {
              playPromise.catch((error) => {
                console.warn('Audio resume failed:', error)
              })
            }
          }
        }
        return currentQueue
      })
    } else if (!isPlaying && audio && !audio.paused) {
      audio.pause()
    }
  }, [isPlaying, currentChunkIndex])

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
