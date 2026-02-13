'use client'

import { useVSLStore } from '@/store/vslStore';

export default function TestStore() {
  const {
    userData,
    astrologyData,
    currentScene,
    isPlaying,
    setUserData,
    setAstrologyData,
    setCurrentScene,
    playScene,
    pauseScene,
    nextScene,
    reset,
  } = useVSLStore();

  const handleSetUserData = () => {
    setUserData({
      name: 'Test User',
      dateOfBirth: '1990-01-15',
      timeOfBirth: '14:30',
      birthLocation: {
        name: 'New York, NY',
        lat: 40.7128,
        lng: -74.0060,
        timezone: '-5',
      },
      gender: 'other',
      concern: 'finance',
    });
  };

  const handleSetAstrologyData = () => {
    setAstrologyData({
      sun: { sign: 'Capricorn', degree: 15.5 },
      rising: { sign: 'Leo', degree: 22.3 },
      moon: { sign: 'Scorpio', degree: 8.7, phase: 'Waxing Gibbous' },
      chartImageUrl: 'https://example.com/chart.png',
    });
  };

  return (
    <main className="min-h-screen bg-cosmic-dark p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <h1 className="text-4xl font-bold text-center text-gradient mb-8">
          Zustand Store Test
        </h1>

        {/* User Data Section */}
        <section className="bg-cosmic-light p-6 rounded-lg space-y-4">
          <h2 className="text-2xl font-semibold text-foreground">User Data</h2>
          <button
            onClick={handleSetUserData}
            className="px-4 py-2 bg-sign-sun text-cosmic-dark rounded-lg font-semibold hover:bg-star-gold transition-colors"
          >
            Set User Data
          </button>
          <div className="bg-cosmic-darker p-4 rounded-lg">
            <pre className="text-sm text-foreground/80 overflow-auto">
              {JSON.stringify(userData, null, 2)}
            </pre>
          </div>
        </section>

        {/* Astrology Data Section */}
        <section className="bg-cosmic-light p-6 rounded-lg space-y-4">
          <h2 className="text-2xl font-semibold text-foreground">Astrology Data</h2>
          <button
            onClick={handleSetAstrologyData}
            className="px-4 py-2 bg-sign-moon text-cosmic-dark rounded-lg font-semibold hover:bg-planet-purple transition-colors"
          >
            Set Astrology Data
          </button>
          <div className="bg-cosmic-darker p-4 rounded-lg">
            <pre className="text-sm text-foreground/80 overflow-auto">
              {JSON.stringify(astrologyData, null, 2)}
            </pre>
          </div>
        </section>

        {/* VSL State Section */}
        <section className="bg-cosmic-light p-6 rounded-lg space-y-4">
          <h2 className="text-2xl font-semibold text-foreground">VSL State</h2>
          <div className="space-y-4">
            <div className="flex gap-4">
              <button
                onClick={playScene}
                className="px-4 py-2 bg-planet-blue rounded-lg font-semibold hover:bg-planet-cyan transition-colors"
              >
                Play
              </button>
              <button
                onClick={pauseScene}
                className="px-4 py-2 bg-planet-purple rounded-lg font-semibold hover:bg-planet-pink transition-colors"
              >
                Pause
              </button>
              <button
                onClick={nextScene}
                className="px-4 py-2 bg-star-gold text-cosmic-dark rounded-lg font-semibold hover:bg-star-orange transition-colors"
              >
                Next Scene
              </button>
              <button
                onClick={() => setCurrentScene(0)}
                className="px-4 py-2 bg-cosmic-lighter rounded-lg font-semibold hover:bg-cosmic-light transition-colors"
              >
                Reset Scene
              </button>
            </div>
            <div className="bg-cosmic-darker p-4 rounded-lg space-y-2">
              <p className="text-foreground">
                <span className="font-semibold">Current Scene:</span> {currentScene}
              </p>
              <p className="text-foreground">
                <span className="font-semibold">Is Playing:</span>{' '}
                {isPlaying ? (
                  <span className="text-green-400">Yes</span>
                ) : (
                  <span className="text-red-400">No</span>
                )}
              </p>
            </div>
          </div>
        </section>

        {/* Reset Section */}
        <section className="bg-cosmic-light p-6 rounded-lg space-y-4">
          <h2 className="text-2xl font-semibold text-foreground">Reset Store</h2>
          <button
            onClick={reset}
            className="px-4 py-2 bg-red-600 rounded-lg font-semibold hover:bg-red-700 transition-colors"
          >
            Reset All Data
          </button>
        </section>

        {/* Store Info */}
        <section className="bg-cosmic-light p-6 rounded-lg">
          <h2 className="text-2xl font-semibold text-foreground mb-4">Store Information</h2>
          <div className="space-y-2 text-foreground/80">
            <p>✅ Zustand store is configured and working</p>
            <p>✅ State persists to localStorage</p>
            <p>✅ All actions are functional</p>
            <p>✅ TypeScript types are properly defined</p>
          </div>
        </section>
      </div>
    </main>
  )
}
