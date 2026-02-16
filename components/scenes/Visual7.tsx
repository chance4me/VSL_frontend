'use client'

import { useVSLStore } from '@/store/vslStore'
import { useState, useEffect } from 'react'
import Image from 'next/image'

interface Visual7Props {
  sceneTime: number
}

export default function Visual7({ sceneTime }: Visual7Props) {
  const { astrologyData, userData } = useVSLStore()
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (sceneTime >= 60) {
      setIsVisible(true)
    } else {
      setIsVisible(false)
    }
  }, [sceneTime])

  if (!astrologyData?.moon?.phase || !userData) {
    return null
  }

  const moonPhase = astrologyData.moon.phase.toLowerCase().replace(/\s+/g, '-')
  const moonPhaseImagePath = `/images/moon-phases/${moonPhase}.png`

  const opacity = sceneTime >= 60 && sceneTime < 62 ? Math.min(1, (sceneTime - 60) * 0.5) : sceneTime >= 62 ? 1 : 0
  const scale = sceneTime >= 60 && sceneTime < 62 ? Math.min(1, 0.8 + (sceneTime - 60) * 0.1) : sceneTime >= 62 ? 1 : 0.8

  if (!isVisible) {
    return null
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div
        className="relative transition-all duration-500"
        style={{
          opacity,
          transform: `scale(${scale})`,
        }}
      >
        <div className="relative w-48 h-48 md:w-64 md:h-64">
          <Image
            src={moonPhaseImagePath}
            alt={`${astrologyData.moon.phase} Moon Phase`}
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
