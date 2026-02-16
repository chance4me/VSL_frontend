'use client'

import { useVSLStore } from '@/store/vslStore'
import { useState, useEffect } from 'react'

interface Visual2Props {
  sceneTime: number
}

export default function Visual2({ sceneTime }: Visual2Props) {
  const { astrologyData, userData } = useVSLStore()
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (sceneTime >= 5 && sceneTime < 18) {
      setIsVisible(true)
    } else {
      setIsVisible(false)
    }
  }, [sceneTime])

  if (!astrologyData?.chartImageUrl || !userData) {
    return null
  }

  if (!isVisible) {
    return null
  }

  const opacity = sceneTime >= 16 ? Math.max(0, 1 - (sceneTime - 16) / 2) : 1
  const scale = sceneTime >= 16 ? Math.max(0.8, 1 - (sceneTime - 16) * 0.1) : Math.min(1, 0.8 + (sceneTime - 5) * 0.1)
  const rotation = sceneTime >= 16 ? (sceneTime - 16) * 2 : 0

  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div
        className="relative transition-all duration-500"
        style={{
          opacity,
          transform: `scale(${scale}) rotate(${rotation}deg)`,
        }}
      >
        <img
          src={astrologyData.chartImageUrl}
          alt="Natal Chart"
          className="w-[600px] h-[600px] md:w-[800px] md:h-[800px] rounded-lg shadow-2xl"
          style={{
            animation: 'chartEntrance 1.5s ease-out',
          }}
        />
      </div>
    </div>
  )
}
