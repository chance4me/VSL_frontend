'use client'

import { useVSLStore } from '@/store/vslStore'
import Visual6 from './Visual6'
import Visual7 from './Visual7'

interface Scene4MoonSignProps {
  sceneTime: number
}

export default function Scene4MoonSign({ sceneTime }: Scene4MoonSignProps) {
  const { scenes, currentScene } = useVSLStore()
  const currentSceneData = scenes[currentScene]

  if (!currentSceneData || currentSceneData.id !== 'scene4-moon-sign') {
    return null
  }

  return (
    <div className="relative w-full h-full">
      <div className="absolute inset-0 bg-black/40" />

      <Visual6 sceneTime={sceneTime} />
      
      {sceneTime >= 60 && (
        <Visual7 sceneTime={sceneTime} />
      )}
    </div>
  )
}
