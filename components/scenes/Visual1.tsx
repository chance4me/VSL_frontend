'use client'

import { useVSLStore } from '@/store/vslStore'

interface Visual1Props {
  sceneTime: number
}

export default function Visual1({ sceneTime }: Visual1Props) {
  const { userData } = useVSLStore()

  if (!userData) {
    return null
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(':')
    const hour = parseInt(hours, 10)
    const minute = parseInt(minutes, 10)
    const period = hour >= 12 ? 'PM' : 'AM'
    const displayHour = hour % 12 || 12
    return `${displayHour}:${minute.toString().padStart(2, '0')} ${period}`
  }

  // Show Visual 1 during first 5 seconds of scene
  if (sceneTime >= 5) {
    return null
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="text-center px-8 max-w-4xl animate-fade-in">
        <p className="text-foreground/80 text-lg md:text-xl mb-8 animate-fade-in">
          Thank you for requesting your personalized natal chart reading,{' '}
          <span className="font-semibold text-cosmic-primary">{userData.name}</span>.
        </p>

        <h1 className="text-6xl md:text-7xl font-bold text-gradient mb-8 animate-scale-in animation-delay-300">
          {userData.name}
        </h1>

        <div className="space-y-4 text-foreground/90 animate-fade-in animation-delay-800">
          <div className="text-2xl md:text-3xl animate-slide-in-left animation-delay-1200">
            <span className="text-foreground/70">Born on </span>
            <span className="font-semibold text-cosmic-primary">
              {formatDate(userData.dateOfBirth)}
            </span>
          </div>

          <div className="text-2xl md:text-3xl animate-slide-in-left animation-delay-1500">
            <span className="text-foreground/70">At </span>
            <span className="font-semibold text-cosmic-primary">
              {formatTime(userData.timeOfBirth)}
            </span>
          </div>

          <div className="text-2xl md:text-3xl animate-slide-in-left animation-delay-1800">
            <span className="text-foreground/70">In </span>
            <span className="font-semibold text-cosmic-primary">
              {userData.birthLocation.name}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
