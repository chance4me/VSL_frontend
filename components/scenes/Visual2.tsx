'use client'

import { useVSLStore } from '@/store/vslStore'
import { useState, useEffect } from 'react'

interface Visual2Props {
  sceneTime: number
}

export default function Visual2({ sceneTime }: Visual2Props) {
  const { astrologyData, userData } = useVSLStore()
  const [isVisible, setIsVisible] = useState(false)
  const [showTextOverlay, setShowTextOverlay] = useState(false)

  useEffect(() => {
    if (sceneTime >= 5 && sceneTime < 18) {
      setIsVisible(true)
      const timer = setTimeout(() => {
        setShowTextOverlay(true)
      }, 500)
      return () => clearTimeout(timer)
    } else {
      setIsVisible(false)
      setShowTextOverlay(false)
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

      {showTextOverlay && (
        <div
          className="absolute bottom-20 left-1/2 transform -translate-x-1/2 max-w-4xl px-8 text-center"
          style={{
            opacity: sceneTime >= 16 ? Math.max(0, 1 - (sceneTime - 16) / 2) : 1,
          }}
        >
          <div className="space-y-4 animate-fade-in">
            {sceneTime >= 5 && sceneTime < 7 && (
              <p className="text-white text-lg md:text-xl bg-black/70 px-6 py-4 rounded-lg">
                {userData.name}, Your natal chart is a picture of the sky at the moment you were born.
              </p>
            )}
            
            {sceneTime >= 7 && sceneTime < 9 && (
              <p className="text-white text-lg md:text-xl bg-black/70 px-6 py-4 rounded-lg">
                It tells a story of who you are, the energy you carry with you, and what you are here to master in your life.
              </p>
            )}
            
            {sceneTime >= 9 && sceneTime < 11 && (
              <p className="text-white text-lg md:text-xl bg-black/70 px-6 py-4 rounded-lg">
                This is why many people refer to it as the user manual for your soul.
              </p>
            )}
            
            {sceneTime >= 11 && sceneTime < 13 && (
              <p className="text-white text-lg md:text-xl bg-black/70 px-6 py-4 rounded-lg">
                Your natal chart is formed by three core placements – your Sun, Rising, and Moon – and each one reveals a different layer of who you are.
              </p>
            )}
            
            {sceneTime >= 13 && sceneTime < 15 && (
              <p className="text-white text-lg md:text-xl bg-black/70 px-6 py-4 rounded-lg">
                What you're seeing now is your cosmic fingerprint – a snapshot of the sky the exact moment you were born.
              </p>
            )}
            
            {sceneTime >= 15 && sceneTime < 16 && (
              <p className="text-white text-lg md:text-xl bg-black/70 px-6 py-4 rounded-lg">
                This chart holds the blueprint of your personality, your patterns… and your purpose.
              </p>
            )}
            
            {sceneTime >= 16 && sceneTime < 18 && (
              <p className="text-white text-lg md:text-xl bg-black/70 px-6 py-4 rounded-lg">
                And I can already see your natal chart has uncovered some vital truths about{' '}
                <span className="font-bold text-pink-400">{userData.concern}</span> that could be the reason why you experience repeating patterns in this area of your life.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
