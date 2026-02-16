'use client'

import { useVSLStore } from '@/store/vslStore'
import Visual5 from './Visual5'

interface Scene3RisingSignProps {
  sceneTime: number
}

export default function Scene3RisingSign({ sceneTime }: Scene3RisingSignProps) {
  const { scenes, currentScene } = useVSLStore()
  const currentSceneData = scenes[currentScene]

  if (!currentSceneData || currentSceneData.id !== 'scene3-rising-sign') {
    return null
  }

  return (
    <div className="relative w-full h-full">
      <div className="absolute inset-0 bg-black/40" />

      <Visual5 sceneTime={sceneTime} />
    </div>
  )
}
