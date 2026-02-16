'use client'

import { useEffect, useRef } from 'react'
import { useVSLStore } from '@/store/vslStore'

interface BackgroundMusicProps {
  src?: string
}

export default function BackgroundMusic({ src = '/audio/background-music.mp3' }: BackgroundMusicProps) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const hasStartedRef = useRef<boolean>(false)
  const { scenes, backgroundMusic } = useVSLStore()

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    audio.volume = backgroundMusic.volume
    audio.loop = backgroundMusic.loop
  }, [backgroundMusic.volume, backgroundMusic.loop])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const handleCanPlay = () => {
      if (scenes.length > 0 && !hasStartedRef.current) {
        hasStartedRef.current = true
        const playPromise = audio.play()
        if (playPromise !== undefined) {
          playPromise.catch((error) => {
            console.warn('Background music play failed:', error)
            hasStartedRef.current = false
          })
        }
      }
    }

    const handleError = (e: ErrorEvent) => {
      console.error('Background music error:', e)
    }

    audio.addEventListener('canplay', handleCanPlay)
    audio.addEventListener('error', handleError)

    if (scenes.length > 0 && audio.readyState >= 2 && !hasStartedRef.current) {
      hasStartedRef.current = true
      const playPromise = audio.play()
      if (playPromise !== undefined) {
        playPromise.catch((error) => {
          console.warn('Background music play failed:', error)
          hasStartedRef.current = false
        })
      }
    }

    return () => {
      audio.removeEventListener('canplay', handleCanPlay)
      audio.removeEventListener('error', handleError)
    }
  }, [scenes.length])

  return (
    <audio
      ref={audioRef}
      src={src}
      preload="auto"
      className="hidden"
      crossOrigin="anonymous"
    />
  )
}
