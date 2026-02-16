'use client'

import { useVSLStore } from '@/store/vslStore'
import Visual4 from './Visual4'
import Visual6 from './Visual6'

interface Scene5ConcernProps {
  sceneTime: number
}

export default function Scene5Concern({ sceneTime }: Scene5ConcernProps) {
  const { scenes, currentScene, userData, astrologyData } = useVSLStore()
  const currentSceneData = scenes[currentScene]

  if (!currentSceneData || currentSceneData.id !== 'scene5-concern') {
    return null
  }

  const concern = userData?.concern || 'general'
  const sunSign = astrologyData?.sun?.sign || 'Unknown'
  const moonSign = astrologyData?.moon?.sign || 'Unknown'

  const getConcernModule = () => {
    if (sceneTime < 90) {
      return 'sun-concern'
    } else {
      return 'moon-concern'
    }
  }

  const currentModule = getConcernModule()

  return (
    <div className="relative w-full h-full">
      <div className="absolute inset-0 bg-black/40" />

      {currentModule === 'sun-concern' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Visual4 sceneTime={sceneTime} />
        </div>
      )}

      {currentModule === 'moon-concern' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Visual6 sceneTime={sceneTime} />
        </div>
      )}
    </div>
  )
}
