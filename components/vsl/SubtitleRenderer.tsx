'use client'

import { useVSLStore } from '@/store/vslStore'
import { useMemo, useEffect } from 'react'
import type { Subtitle } from '@/lib/types/vsl.types'

interface SubtitleRendererProps {
  currentTime: number
  sceneTime: number
}

export default function SubtitleRenderer({ currentTime, sceneTime }: SubtitleRendererProps) {
  const { scenes, currentScene, currentSubtitle, setCurrentSubtitle } = useVSLStore()

  const currentSceneData = scenes[currentScene]
  const previousScenesDuration = scenes.slice(0, currentScene).reduce((acc, s) => acc + s.duration, 0)

  const activeSubtitle = useMemo(() => {
    if (!currentSceneData || !currentSceneData.subtitles || currentSceneData.subtitles.length === 0) {
      return null
    }

    const sceneSubtitles = currentSceneData.subtitles
    const subtitleTime = sceneTime

    const found = sceneSubtitles.find(
      (subtitle: Subtitle) =>
        subtitleTime >= subtitle.startTime && subtitleTime <= subtitle.endTime
    )

    return found || null
  }, [currentSceneData, sceneTime])

  useEffect(() => {
    if (activeSubtitle) {
      console.log('Active subtitle:', activeSubtitle.text, 'at time:', sceneTime)
    }
  }, [activeSubtitle, sceneTime])

  useEffect(() => {
    if (activeSubtitle !== currentSubtitle) {
      setCurrentSubtitle(activeSubtitle)
    }
  }, [activeSubtitle, currentSubtitle, setCurrentSubtitle])

  if (!activeSubtitle) {
    return null
  }

  const position = activeSubtitle.position || 'bottom'

  const positionClasses = {
    bottom: 'bottom-20',
    top: 'top-20',
    center: 'top-1/2 -translate-y-1/2',
  }

  return (
    <div
      className={`absolute left-1/2 transform -translate-x-1/2 ${positionClasses[position]} z-30 animate-fade-in`}
    >
      <div className="bg-black/80 px-6 py-4 rounded-lg max-w-3xl mx-auto backdrop-blur-sm border border-cosmic-primary/20">
        <p className="text-white text-lg md:text-xl text-center leading-relaxed">
          {activeSubtitle.text}
        </p>
      </div>
    </div>
  )
}
