'use client'

import { useVSLStore } from '@/store/vslStore'
import { useMemo } from 'react'
import type { Subtitle } from '@/lib/types/vsl.types'

interface Visual1Props {
  sceneTime: number
}

export default function Visual1({ sceneTime }: Visual1Props) {
  const { userData, scenes, currentScene } = useVSLStore()

  if (!userData) {
    return null
  }

  const currentSceneData = scenes[currentScene]
  const subtitles = currentSceneData?.subtitles || []

  const activeSubtitle = useMemo(() => {
    return subtitles.find(
      (subtitle: Subtitle) =>
        sceneTime >= subtitle.startTime && sceneTime <= subtitle.endTime
    )
  }, [subtitles, sceneTime])

  const subtitle1 = useMemo(() => {
    return subtitles.find((sub: Subtitle) => sub.id === 'subtitle-1')
  }, [subtitles])

  const subtitle2 = useMemo(() => {
    return subtitles.find((sub: Subtitle) => sub.id === 'subtitle-2')
  }, [subtitles])

  const isSubtitle1Active = subtitle1 && sceneTime >= subtitle1.startTime && sceneTime <= subtitle1.endTime
  const isSubtitle2Active = subtitle2 && sceneTime >= subtitle2.startTime && sceneTime <= subtitle2.endTime

  const shouldShowVisual1 = isSubtitle1Active || isSubtitle2Active

  if (!shouldShowVisual1 || !subtitle1) {
    return null
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(':')
    const hour = parseInt(hours, 10)
    const minute = parseInt(minutes, 10)
    const period = hour >= 12 ? 'PM' : 'AM'
    const displayHour = hour % 12 || 12
    return `${displayHour}:${minute.toString().padStart(2, '0')} ${period}`
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="text-center px-8 max-w-4xl animate-fade-in">
        {isSubtitle1Active && (
          <p className="text-foreground/80 text-lg md:text-xl mb-8 animate-fade-in">
            {subtitle1.text}
          </p>
        )}

        <h1 className="text-6xl md:text-7xl font-bold text-gradient mb-8 animate-scale-in animation-delay-300">
          {userData.name}
        </h1>

        <div className="space-y-4 text-foreground/90 animate-fade-in animation-delay-800">
          <div className="text-2xl md:text-3xl animate-slide-in-left animation-delay-1200">
            <span className="text-foreground/70">Born on </span>
            <span className="font-semibold text-cosmic-primary">
              {formatDate(userData.dateOfBirth)}
            </span>
          </div>

          <div className="text-2xl md:text-3xl animate-slide-in-left animation-delay-1500">
            <span className="text-foreground/70">At </span>
            <span className="font-semibold text-cosmic-primary">
              {formatTime(userData.timeOfBirth)}
            </span>
          </div>

          <div className="text-2xl md:text-3xl animate-slide-in-left animation-delay-1800">
            <span className="text-foreground/70">In </span>
            <span className="font-semibold text-cosmic-primary">
              {userData.birthLocation.name}
            </span>
          </div>
        </div>

        {isSubtitle2Active && subtitle2 && (
          <p className="text-foreground/80 text-lg md:text-xl mt-8 animate-fade-in">
            {subtitle2.text}
          </p>
        )}
      </div>
    </div>
  )
}
