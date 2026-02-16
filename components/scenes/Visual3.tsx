'use client'

import { useVSLStore } from '@/store/vslStore'
import { useState, useEffect } from 'react'

interface Visual3Props {
  sceneTime: number
}

export default function Visual3({ sceneTime }: Visual3Props) {
  const { userData, nextScene } = useVSLStore()
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (sceneTime >= 18) {
      setIsVisible(true)
    } else {
      setIsVisible(false)
    }
  }, [sceneTime])

  const handleStart = () => {
    // START button advances to next scene (Scene 2) and resumes playback
    nextScene()
    // Resume playback after advancing to next scene
    const { playScene } = useVSLStore.getState()
    playScene()
  }

  if (!isVisible || !userData) {
    return null
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="text-center animate-fade-in">
        <p className="text-white text-lg md:text-xl mb-8 bg-black/70 px-6 py-4 rounded-lg inline-block">
          So, if you're ready, let's get started.
        </p>
        
        <button
          onClick={handleStart}
          className="px-12 py-6 bg-cosmic-primary text-white text-2xl md:text-3xl font-bold rounded-lg hover:bg-cosmic-primary/90 transition-all duration-300 shadow-2xl pulsating-button"
        >
          START
        </button>
      </div>
    </div>
  )
}
