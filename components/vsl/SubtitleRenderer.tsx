'use client'

import { useVSLStore } from '@/store/vslStore'
import { useMemo, useEffect, useRef, useState } from 'react'
import type { Subtitle } from '@/lib/types/vsl.types'

interface SubtitleRendererProps {
  currentTime: number
  sceneTime: number
}

let globalSubtitleInstance: string | null = null

export default function SubtitleRenderer({ currentTime, sceneTime }: SubtitleRendererProps) {
  const { scenes, currentScene, setCurrentSubtitle, ttsAudio } = useVSLStore()
  const [displayedSubtitle, setDisplayedSubtitle] = useState<Subtitle | null>(null)
  const [audioTime, setAudioTime] = useState<number>(0)
  const audioTimeRef = useRef<number>(0)
  const lastSubtitleIdRef = useRef<string | null>(null)
  const lastSceneRef = useRef<number>(-1)
  const instanceIdRef = useRef<string>(`subtitle-${Math.random().toString(36).substr(2, 9)}`)
  const audioElementRef = useRef<HTMLAudioElement | null>(null)

  const currentSceneData = scenes[currentScene]

  useEffect(() => {
    const audioElements = document.querySelectorAll('audio')
    if (audioElements.length > 0) {
      audioElementRef.current = audioElements[0] as HTMLAudioElement
      
      const updateAudioTime = () => {
        if (audioElementRef.current && !audioElementRef.current.paused) {
          const currentAudioTime = audioElementRef.current.currentTime
          audioTimeRef.current = currentAudioTime
          setAudioTime(currentAudioTime)
        }
      }

      const interval = setInterval(updateAudioTime, 100)
      audioElementRef.current.addEventListener('timeupdate', updateAudioTime)

      return () => {
        clearInterval(interval)
        if (audioElementRef.current) {
          audioElementRef.current.removeEventListener('timeupdate', updateAudioTime)
        }
      }
    }
  }, [currentScene, ttsAudio.isPlaying])

  const activeSubtitle = useMemo(() => {
    if (!currentSceneData || !currentSceneData.subtitles || currentSceneData.subtitles.length === 0) {
      return null
    }

    const sceneSubtitles = currentSceneData.subtitles
    const subtitleTime = ttsAudio.isPlaying && audioTimeRef.current > 0 ? audioTimeRef.current : sceneTime

    const found = sceneSubtitles.find(
      (subtitle: Subtitle) =>
        subtitleTime >= subtitle.startTime && subtitleTime <= subtitle.endTime
    )

    return found || null
  }, [currentSceneData, sceneTime, audioTime, ttsAudio.isPlaying])

  useEffect(() => {
    if (currentScene !== lastSceneRef.current) {
      lastSceneRef.current = currentScene
      lastSubtitleIdRef.current = null
      setDisplayedSubtitle(null)
      globalSubtitleInstance = null
    }
  }, [currentScene])

  useEffect(() => {
    if (activeSubtitle) {
      const subtitleKey = `${currentScene}-${activeSubtitle.id}`
      if (activeSubtitle.id !== lastSubtitleIdRef.current) {
        if (globalSubtitleInstance !== subtitleKey) {
          globalSubtitleInstance = subtitleKey
          lastSubtitleIdRef.current = activeSubtitle.id
          setDisplayedSubtitle(activeSubtitle)
          setCurrentSubtitle(activeSubtitle)
        }
      }
    } else {
      if (lastSubtitleIdRef.current !== null) {
        lastSubtitleIdRef.current = null
        setDisplayedSubtitle(null)
        setCurrentSubtitle(null)
        globalSubtitleInstance = null
      }
    }
  }, [activeSubtitle, currentScene, setCurrentSubtitle])

  if (!displayedSubtitle) {
    return null
  }

  if (globalSubtitleInstance !== `${currentScene}-${displayedSubtitle.id}`) {
    return null
  }

  const position = displayedSubtitle.position || 'bottom'

  const positionClasses = {
    bottom: 'bottom-20',
    top: 'top-20',
    center: 'top-1/2 -translate-y-1/2',
  }

  return (
    <div
      key={`subtitle-${displayedSubtitle.id}-${currentScene}-${instanceIdRef.current}`}
      className={`absolute left-1/2 transform -translate-x-1/2 ${positionClasses[position]} z-30 transition-opacity duration-300`}
      style={{
        opacity: displayedSubtitle ? 1 : 0,
      }}
    >
      <div className="bg-black/80 px-6 py-4 rounded-lg max-w-3xl mx-auto backdrop-blur-sm border border-cosmic-primary/20 shadow-2xl">
        <p className="text-white text-lg md:text-xl text-center leading-relaxed">
          {displayedSubtitle.text}
        </p>
      </div>
    </div>
  )
}
