'use client'

import { useVSLStore } from '@/store/vslStore'
import Visual1 from './Visual1'
import Visual2 from './Visual2'
import Visual3 from './Visual3'

interface Scene1OpeningProps {
  sceneTime: number
  onStart?: () => void
}

export default function Scene1Opening({ sceneTime, onStart }: Scene1OpeningProps) {
  const { scenes, currentScene, playScene } = useVSLStore()
  const currentSceneData = scenes[currentScene]

  if (!currentSceneData || currentSceneData.id !== 'scene1-opening') {
    return null
  }


  return (
    <div className="relative w-full h-full">
      <div className="absolute inset-0 bg-black/40" />

      {sceneTime < 5 && (
        <Visual1 sceneTime={sceneTime} />
      )}

      {sceneTime >= 5 && sceneTime < 18 && (
        <Visual2 sceneTime={sceneTime} />
      )}

      {sceneTime >= 18 && (
        <Visual3 sceneTime={sceneTime} />
      )}
    </div>
  )
}
