'use client'

import { useVSLStore } from '@/store/vslStore'
import Visual4 from './Visual4'

interface Scene2SunSignProps {
  sceneTime: number
}

export default function Scene2SunSign({ sceneTime }: Scene2SunSignProps) {
  const { scenes, currentScene } = useVSLStore()
  const currentSceneData = scenes[currentScene]

  if (!currentSceneData || currentSceneData.id !== 'scene2-sun-sign') {
    return null
  }

  return (
    <div className="relative w-full h-full">
      <div className="absolute inset-0 bg-black/40" />

      <Visual4 sceneTime={sceneTime} />
    </div>
  )
}
