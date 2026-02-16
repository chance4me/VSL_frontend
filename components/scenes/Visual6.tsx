'use client'

import { useVSLStore } from '@/store/vslStore'
import { useState, useEffect } from 'react'
import Image from 'next/image'

interface Visual6Props {
  sceneTime: number
}

export default function Visual6({ sceneTime }: Visual6Props) {
  const { astrologyData, userData } = useVSLStore()
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (sceneTime >= 0) {
      setIsVisible(true)
    } else {
      setIsVisible(false)
    }
  }, [sceneTime])

  if (!astrologyData?.moon?.sign || !userData) {
    return null
  }

  const moonSign = astrologyData.moon.sign.toLowerCase()
  const moonSignImagePath = `/images/moon-signs/${moonSign}.png`

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(':')
    const hour = parseInt(hours, 10)
    const minute = parseInt(minutes, 10)
    const period = hour >= 12 ? 'PM' : 'AM'
    const displayHour = hour % 12 || 12
    return `${displayHour}:${minute.toString().padStart(2, '0')} ${period}`
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const opacity = sceneTime < 0.5 ? Math.min(1, sceneTime * 2) : 1
  const scale = sceneTime < 0.5 ? Math.min(1, 0.8 + sceneTime * 0.4) : 1
  const rotation = sceneTime < 0.5 ? Math.max(0, -5 + sceneTime * 10) : 0

  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div
        className="relative transition-all duration-500"
        style={{
          opacity,
          transform: `scale(${scale}) rotate(${rotation}deg)`,
        }}
      >
        <div className="relative w-64 h-64 md:w-80 md:h-80">
          <Image
            src={moonSignImagePath}
            alt={`${astrologyData.moon.sign} Moon Sign`}
            fill
            className="object-contain animate-fade-in"
            style={{
              animation: 'chartEntrance 1.5s ease-out',
            }}
            unoptimized
          />
        </div>
      </div>
    </div>
  )
}
