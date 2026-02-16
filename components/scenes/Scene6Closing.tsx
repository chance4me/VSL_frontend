'use client'

import { useVSLStore } from '@/store/vslStore'
import { useState, useEffect } from 'react'

interface Scene6ClosingProps {
  sceneTime: number
}

export default function Scene6Closing({ sceneTime }: Scene6ClosingProps) {
  const { scenes, currentScene, userData, astrologyData } = useVSLStore()
  const currentSceneData = scenes[currentScene]
  const [showCTA, setShowCTA] = useState(false)

  if (!currentSceneData || currentSceneData.id !== 'scene6-closing') {
    return null
  }

  const sunSign = astrologyData?.sun?.sign || 'Unknown'
  const risingSign = astrologyData?.rising?.sign || 'Unknown'
  const moonSign = astrologyData?.moon?.sign || 'Unknown'
  const concern = userData?.concern || 'general'

  useEffect(() => {
    if (sceneTime >= 30 && !showCTA) {
      setShowCTA(true)
    }
  }, [sceneTime, showCTA])

  const handleCTAClick = () => {
    console.log('CTA button clicked - Payment integration needed')
  }

  return (
    <div className="relative w-full h-full">
      <div className="absolute inset-0 bg-black/40" />

      <div className="absolute inset-0 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-8 py-12 space-y-8">
          <div className="text-center animate-fade-in">
            <h2 className="text-4xl md:text-5xl font-bold text-gradient mb-6">
              {userData?.name || '[NAME]'}, over the last few minutes, we've explored your {sunSign} Sun, your {risingSign} Rising, and your Moon in {moonSign}.
            </h2>
            <p className="text-foreground/80 text-lg md:text-xl mb-8">
              And you've seen how these placements connect to your {concern} concerns right now.
            </p>
          </div>

          <div className="bg-black/60 rounded-lg p-6 md:p-8 animate-fade-in animation-delay-300">
            <h3 className="text-2xl md:text-3xl font-bold text-gradient mb-4">
              What's Still Hidden
            </h3>
            <div className="space-y-4 text-foreground/90">
              <p>
                What we've explored today is only a fraction of what your chart reveals.
              </p>
              <p>
                There are hidden patterns – what astrologers call aspects – that explain why you keep repeating certain cycles in career, money, relationships, home, and health.
              </p>
              <p>
                We also haven't looked at the powerful influence the 12 houses are having on different areas of life, ranging from personal identity and finances to relationships and career – and that's where the real clarity comes from.
              </p>
            </div>
          </div>

          <div className="bg-black/60 rounded-lg p-6 md:p-8 animate-fade-in animation-delay-600">
            <h3 className="text-2xl md:text-3xl font-bold text-gradient mb-4">
              Your Complete Natal Chart Report
            </h3>
            <div className="space-y-4 text-foreground/90">
              <p>
                You'll get all ten planetary placements with detailed interpretations – not just what each planet means, but where in your life it's operating and how it shapes your decisions.
              </p>
              <p>
                You'll see aspect patterns between your planets – the hidden connections creating tension or harmony that you've been feeling but couldn't explain.
              </p>
              <p>
                Plus your relationship patterns, career direction, financial tendencies, and your life purpose – all mapped through your unique planetary placements.
              </p>
              <p className="text-lg font-semibold text-cosmic-primary">
                It's a comprehensive fifty-plus page personalized PDF delivered to you within minutes, filled with insights about yourself you've never known until now.
              </p>
            </div>
          </div>

          {showCTA && (
            <div className="text-center animate-fade-in">
              <div className="bg-black/80 rounded-lg p-8 md:p-12 border border-cosmic-primary/30">
                <p className="text-2xl md:text-3xl font-bold text-gradient mb-4">
                  Complete Natal Chart Report
                </p>
                <p className="text-4xl md:text-5xl font-bold text-cosmic-primary mb-2">
                  Just $37
                </p>
                <p className="text-foreground/70 text-sm md:text-base mb-6">
                  Less than dinner out. A one-time investment for a lifetime of guidance.
                </p>
                <button 
                  onClick={handleCTAClick}
                  className="px-12 py-6 bg-cosmic-primary text-white text-xl md:text-2xl font-bold rounded-lg hover:bg-cosmic-primary/90 transition-all duration-300 shadow-2xl pulsating-button mb-6"
                >
                  Get My Complete Natal Chart Report - Just $37
                </button>
                <p className="text-foreground/60 text-sm">
                  60-day money-back guarantee • No questions asked
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
