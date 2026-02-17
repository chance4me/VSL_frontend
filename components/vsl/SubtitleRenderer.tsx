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
  const { scenes, currentScene, currentScreen, setCurrentSubtitle, ttsAudio, isPlaying } = useVSLStore()
  const [displayedSubtitle, setDisplayedSubtitle] = useState<Subtitle | null>(null)
  const [audioTime, setAudioTime] = useState<number>(0)
  const audioTimeRef = useRef<number>(0)
  const lastSubtitleIdRef = useRef<string | null>(null)
  const lastSceneRef = useRef<number>(-1)
  const lastScreenRef = useRef<number>(-1)
  const instanceIdRef = useRef<string>(`subtitle-${Math.random().toString(36).substr(2, 9)}`)
  const audioElementRef = useRef<HTMLAudioElement | null>(null)
  const cumulativeTimeRef = useRef<number>(0)

  const currentSceneData = scenes[currentScene]
  const currentScreenData = currentSceneData?.screens?.[currentScreen]


  useEffect(() => {
    const getAudioElement = () => {
      if (typeof window !== 'undefined' && (window as any).__vslAudioRef) {
        return (window as any).__vslAudioRef.current
      }
      const audioElements = document.querySelectorAll('audio')
      return audioElements.length > 0 ? audioElements[0] as HTMLAudioElement : null
    }

    const audio = getAudioElement()
    if (!audio) {
      return
    }

    audioElementRef.current = audio
    
    const updateAudioTime = () => {
      if (audio && !audio.paused) {
        const currentAudioTime = audio.currentTime
        audioTimeRef.current = currentAudioTime
        if (currentAudioTime >= 0) {
          setAudioTime(currentAudioTime)
        }
        
      }
    }

    const handleTimeUpdate = () => updateAudioTime()
    const handlePlay = () => {
      if (audio && audio.currentTime > 0.1) {
        audio.currentTime = 0
      }
      audioTimeRef.current = 0
      cumulativeTimeRef.current = 0
      setTimeout(() => {
        updateAudioTime()
      }, 10)
    }
    const handlePlaying = () => {
      audioTimeRef.current = audio.currentTime
      updateAudioTime()
    }

    let interval: NodeJS.Timeout | null = null
    
    if (isPlaying && ttsAudio.isPlaying && audio && !audio.paused) {
      interval = setInterval(updateAudioTime, 50)
    }
    
    audio.addEventListener('timeupdate', handleTimeUpdate)
    audio.addEventListener('play', handlePlay)
    audio.addEventListener('playing', handlePlaying)

    return () => {
      if (interval) {
        clearInterval(interval)
      }
      if (audio) {
        audio.removeEventListener('timeupdate', handleTimeUpdate)
        audio.removeEventListener('play', handlePlay)
        audio.removeEventListener('playing', handlePlaying)
      }
    }
  }, [currentScene, currentScreen, isPlaying, ttsAudio.isPlaying, currentScreenData])

  const activeSubtitle = useMemo(() => {
    if (!currentScreenData || !currentScreenData.subtitle) {
      return null
    }

    const subtitle = currentScreenData.subtitle
    
    if (isPlaying && ttsAudio.isPlaying && audioElementRef.current && !audioElementRef.current.paused) {
      const currentAudioTime = audioTimeRef.current
      
      if (currentAudioTime >= subtitle.startTime && currentAudioTime <= subtitle.endTime) {
        return subtitle
      }
      
      if (currentAudioTime <= 0 && displayedSubtitle && displayedSubtitle.id === subtitle.id) {
        return displayedSubtitle
      }
    } else if (displayedSubtitle && displayedSubtitle.id === subtitle.id) {
      return displayedSubtitle
    }

    return null
  }, [currentScreenData, audioTime, ttsAudio.isPlaying, isPlaying, currentScene, currentScreen, scenes, displayedSubtitle])

  useEffect(() => {
    if (currentScene !== lastSceneRef.current || currentScreen !== lastScreenRef.current) {
      lastSceneRef.current = currentScene
      lastScreenRef.current = currentScreen
      lastSubtitleIdRef.current = null
      setDisplayedSubtitle(null)
      globalSubtitleInstance = null
      cumulativeTimeRef.current = 0
    }
  }, [currentScene, currentScreen])

  useEffect(() => {
    if (activeSubtitle) {
      const subtitleKey = `${currentScene}-${currentScreen}-${activeSubtitle.id}`
      if (activeSubtitle.id !== lastSubtitleIdRef.current && globalSubtitleInstance !== subtitleKey) {
        globalSubtitleInstance = subtitleKey
        lastSubtitleIdRef.current = activeSubtitle.id
        setDisplayedSubtitle(activeSubtitle)
        setCurrentSubtitle(activeSubtitle)
      }
    } else {
      if (lastSubtitleIdRef.current !== null) {
        const currentAudioTime = audioTimeRef.current
        const currentSubtitle = currentScreenData?.subtitle
        
        if (isPlaying && ttsAudio.isPlaying && currentSubtitle) {
          if (currentAudioTime > currentSubtitle.endTime) {
            lastSubtitleIdRef.current = null
            setDisplayedSubtitle(null)
            setCurrentSubtitle(null)
            globalSubtitleInstance = null
          }
        } else if (!isPlaying || !ttsAudio.isPlaying) {
          lastSubtitleIdRef.current = null
          setDisplayedSubtitle(null)
          setCurrentSubtitle(null)
          globalSubtitleInstance = null
        }
      }
    }
  }, [activeSubtitle, currentScene, currentScreen, setCurrentSubtitle, isPlaying, ttsAudio.isPlaying])

  if (!displayedSubtitle) {
    return null
  }

  if (globalSubtitleInstance !== `${currentScene}-${currentScreen}-${displayedSubtitle.id}`) {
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
      key={`subtitle-${displayedSubtitle.id}-${currentScene}-${currentScreen}-${instanceIdRef.current}`}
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
