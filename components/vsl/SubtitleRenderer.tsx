'use client'

import { useVSLStore } from '@/store/vslStore'
import { useMemo, useEffect, useRef, useState } from 'react'
import React from 'react'
import type { Subtitle, TextSegment, SubtitleSection } from '@/lib/types/vsl.types'

interface SubtitleRendererProps {
  currentTime: number
  sceneTime: number
}

let globalSubtitleInstance: string | null = null

function getSegmentStyle(style?: TextSegment['style']): React.CSSProperties {
  if (!style) return {}

  const css: React.CSSProperties = {}

  if (style.color) css.color = style.color
  if (style.textShadow) css.textShadow = style.textShadow
  if (style.letterSpacing) css.letterSpacing = style.letterSpacing

  // fontSize: use raw CSS values (e.g. '2.75rem') directly
  if (style.fontSize) css.fontSize = style.fontSize

  // fontWeight
  if (style.fontWeight === 'bold') css.fontWeight = 700
  else if (style.fontWeight === 'semibold') css.fontWeight = 600
  else if (style.fontWeight === 'medium') css.fontWeight = 500

  // fontStyle
  if (style.fontStyle === 'italic') css.fontStyle = 'italic'

  return css
}

function getSectionPositionStyle(position: string, margin?: { top?: string; bottom?: string }): React.CSSProperties {
  const css: React.CSSProperties = {
    position: 'absolute',
    left: '50%',
    transform: 'translateX(-50%)',
    width: '100%',
    maxWidth: '64rem',
    padding: '0 1rem',
  }

  if (position === 'top') {
    css.top = '0'
    if (margin?.top) css.marginTop = margin.top
  } else if (position === 'bottom') {
    css.bottom = '0'
    if (margin?.bottom) css.marginBottom = margin.bottom
  } else if (position === 'center') {
    css.top = '50%'
    css.transform = 'translate(-50%, -50%)'
    if (margin?.top) css.marginTop = margin.top
  }

  return css
}

function renderTextSection(section: SubtitleSection): React.ReactNode {
  const hasBackground = section.background !== false

  const innerContent = (
    <div style={{ lineHeight: 1.4, textAlign: (section.alignment || 'center') as any }}>
      {(section.segments || []).map((segment, idx) => {
        const lines = segment.text.split('\n')
        const segStyle = getSegmentStyle(segment.style)

        return (
          <span key={idx} style={segStyle}>
            {lines.map((line, lineIdx) => (
              <React.Fragment key={lineIdx}>
                {line}
                {lineIdx < lines.length - 1 && <br />}
              </React.Fragment>
            ))}
          </span>
        )
      })}
    </div>
  )

  if (hasBackground) {
    return (
      <div className="bg-black/70 px-6 py-4 rounded-xl backdrop-blur-sm border border-white/10 shadow-2xl">
        {innerContent}
      </div>
    )
  }

  return innerContent
}

function renderBirthInfoCard(section: SubtitleSection): React.ReactNode {
  const columns = section.columns || []

  return (
    <div
      className="inline-flex rounded-xl border backdrop-blur-sm"
      style={{
        backgroundColor: 'rgba(15, 20, 40, 0.55)',
        borderColor: 'rgba(180, 180, 200, 0.2)',
        padding: '1rem 2.5rem',
        gap: '3rem',
      }}
    >
      {columns.map((col, idx) => (
        <div key={idx} style={{ textAlign: 'center' }}>
          <p
            style={{
              color: '#C8A94E',
              fontSize: '0.7rem',
              fontWeight: 600,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              marginBottom: '0.35rem',
              textShadow: '0 1px 2px rgba(0,0,0,0.5)',
            }}
          >
            {col.label}
          </p>
          <p
            style={{
              color: '#FFFFFF',
              fontSize: '0.95rem',
              fontWeight: 400,
              textShadow: '0 1px 2px rgba(0,0,0,0.5)',
            }}
          >
            {col.value}
          </p>
        </div>
      ))}
    </div>
  )
}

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

  // ── Rich layout rendering ──
  if (displayedSubtitle.layout && displayedSubtitle.layout.sections) {
    return (
      <div className="absolute inset-0 w-full h-full z-30 pointer-events-none">
        {displayedSubtitle.layout.sections.map((section) => {
          const posStyle = getSectionPositionStyle(section.position, section.margin)

          // Birth info card
          if (section.sectionType === 'birth-info-card') {
            return (
              <div key={section.id} style={{ ...posStyle, textAlign: 'center' }}>
                {renderBirthInfoCard(section)}
              </div>
            )
          }

          // Regular text section
          return (
            <div key={section.id} style={posStyle}>
              {renderTextSection(section)}
            </div>
          )
        })}
      </div>
    )
  }

  // ── Plain text fallback ──
  const position = displayedSubtitle.position || 'bottom'
  const positionClasses: Record<string, string> = {
    bottom: 'bottom-20',
    top: 'top-20',
    center: 'top-1/2 -translate-y-1/2',
  }

  return (
    <div
      key={`subtitle-${displayedSubtitle.id}-${currentScene}-${currentScreen}-${instanceIdRef.current}`}
      className={`absolute left-1/2 transform -translate-x-1/2 ${positionClasses[position]} z-30 transition-opacity duration-300`}
      style={{ opacity: 1 }}
    >
      <div className="bg-black/80 px-6 py-4 rounded-lg max-w-3xl mx-auto backdrop-blur-sm border border-cosmic-primary/20 shadow-2xl">
        <p className="text-white text-lg md:text-xl text-center leading-relaxed">
          {displayedSubtitle.text}
        </p>
      </div>
    </div>
  )
}
