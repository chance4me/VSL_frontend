'use client'

import { useEffect, useRef } from 'react'
import { useVSLStore } from '@/store/vslStore'
import type { Scene } from '@/lib/types/vsl.types'
import SceneManager from './SceneManager'
import BackgroundMusic from './BackgroundMusic'

interface VSLPlayerProps {
  sessionId: string
}

export default function VSLPlayer({ sessionId }: VSLPlayerProps) {
  const {
    scenes,
    currentScene,
    isPlaying,
    currentTime,
    userData,
    astrologyData,
    loadScenes,
    playScene,
    pauseScene,
    updateCurrentTime,
    setSessionId,
  } = useVSLStore()

  const timeIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const sceneStartTimeRef = useRef<number>(0)
  const sceneStartTotalTimeRef = useRef<number>(0)
  const lastSceneRef = useRef<number>(-1)

  useEffect(() => {
    setSessionId(sessionId)
  }, [sessionId, setSessionId])

  useEffect(() => {
    if (userData && astrologyData && scenes.length === 0) {
      const generatedScenes = generateSceneSequence(userData, astrologyData)
      loadScenes(generatedScenes)
      // Auto-play first scene
      if (!isPlaying) {
        playScene()
      }
    }
  }, [userData, astrologyData, scenes.length, loadScenes, isPlaying, playScene])

  // Reset timing only when scene changes
  useEffect(() => {
    if (scenes.length > 0 && currentScene !== lastSceneRef.current) {
      lastSceneRef.current = currentScene
      sceneStartTotalTimeRef.current = scenes.slice(0, currentScene).reduce((acc, s) => acc + s.duration, 0)
      // Adjust start time to account for current time
      const elapsedInCurrentScene = currentTime - sceneStartTotalTimeRef.current
      sceneStartTimeRef.current = Date.now() - (elapsedInCurrentScene * 1000)
    }
  }, [currentScene, scenes, currentTime])

  // Handle play/pause without resetting timing
  useEffect(() => {
    if (isPlaying && scenes.length > 0) {
      // Only adjust start time when starting playback or resuming from pause
      if (!timeIntervalRef.current) {
        sceneStartTotalTimeRef.current = scenes.slice(0, currentScene).reduce((acc, s) => acc + s.duration, 0)
        const elapsedInCurrentScene = currentTime - sceneStartTotalTimeRef.current
        sceneStartTimeRef.current = Date.now() - (elapsedInCurrentScene * 1000)
      }
      
      timeIntervalRef.current = setInterval(() => {
        const elapsed = (Date.now() - sceneStartTimeRef.current) / 1000
        const totalTime = sceneStartTotalTimeRef.current + elapsed
        updateCurrentTime(totalTime)
      }, 100)
    } else {
      if (timeIntervalRef.current) {
        clearInterval(timeIntervalRef.current)
        timeIntervalRef.current = null
      }
    }

    return () => {
      if (timeIntervalRef.current) {
        clearInterval(timeIntervalRef.current)
      }
    }
  }, [isPlaying, scenes, currentScene, updateCurrentTime])

  const handlePlay = () => {
    playScene()
  }

  const handlePause = () => {
    pauseScene()
  }

  if (scenes.length === 0) {
    return (
      <div className="min-h-screen bg-cosmic-dark flex items-center justify-center">
        <div className="text-center">
          <p className="text-foreground/70 mb-4">Loading VSL experience...</p>
          {!userData && <p className="text-foreground/50 text-sm">Loading user data...</p>}
          {!astrologyData && <p className="text-foreground/50 text-sm">Loading astrology data...</p>}
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen bg-cosmic-dark overflow-hidden">
      <BackgroundMusic />
      <SceneManager
        scenes={scenes}
        currentSceneIndex={currentScene}
        isPlaying={isPlaying}
        currentTime={currentTime}
        onPlay={handlePlay}
        onPause={handlePause}
      />
    </div>
  )
}

function generateSceneSequence(userData: any, astrologyData: any): Scene[] {
  const sunSign = astrologyData?.sun?.sign || 'Unknown'
  const risingSign = astrologyData?.rising?.sign || 'Unknown'
  const moonSign = astrologyData?.moon?.sign || 'Unknown'
  const concern = userData?.concern || 'general'

  return [
    {
      id: 'scene1-opening',
      name: 'Opening & Welcome',
      duration: 20,
      backgroundImage: '/images/backgrounds/main-background.jpg',
      components: [],
      audio: {
        backgroundMusicUrl: '/audio/background-music.mp3',
        backgroundMusicVolume: 0.2,
      },
      subtitles: [
        {
          id: 'subtitle-1',
          text: `Thank you for requesting your personalized natal chart reading, ${userData?.name || '[NAME]'}.`,
          startTime: 0,
          endTime: 3,
          position: 'bottom',
        },
        {
          id: 'subtitle-2',
          text: 'Over the next few minutes, we will explore the planetary positions at your exact time and place of birth.',
          startTime: 3,
          endTime: 7,
          position: 'bottom',
        },
        {
          id: 'subtitle-3',
          text: `${userData?.name || '[NAME]'}, Your natal chart is a picture of the sky at the moment you were born.`,
          startTime: 5,
          endTime: 9,
          position: 'bottom',
        },
        {
          id: 'subtitle-4',
          text: 'It tells a story of who you are, the energy you carry with you, and what you are here to master in your life.',
          startTime: 7,
          endTime: 11,
          position: 'bottom',
        },
        {
          id: 'subtitle-5',
          text: 'This is why many people refer to it as the user manual for your soul.',
          startTime: 9,
          endTime: 13,
          position: 'bottom',
        },
        {
          id: 'subtitle-6',
          text: 'Your natal chart is formed by three core placements – your Sun, Rising, and Moon – and each one reveals a different layer of who you are.',
          startTime: 11,
          endTime: 16,
          position: 'bottom',
        },
        {
          id: 'subtitle-7',
          text: 'What you\'re seeing now is your cosmic fingerprint – a snapshot of the sky the exact moment you were born.',
          startTime: 13,
          endTime: 17,
          position: 'bottom',
        },
        {
          id: 'subtitle-8',
          text: `This chart holds the blueprint of your personality, your patterns… and your purpose.`,
          startTime: 15,
          endTime: 18,
          position: 'bottom',
        },
        {
          id: 'subtitle-9',
          text: `And I can already see your natal chart has uncovered some vital truths about ${userData?.concern || '[CONCERN]'} that could be the reason why you experience repeating patterns in this area of your life.`,
          startTime: 16,
          endTime: 20,
          position: 'bottom',
        },
      ],
      transitions: {
        enter: 'fade',
        exit: 'fade',
      },
    },
    {
      id: 'scene2-sun-sign',
      name: `Sun Sign: ${sunSign}`,
      duration: 35,
      backgroundImage: '/images/backgrounds/main-background.jpg',
      components: [],
      audio: {
        backgroundMusicUrl: '/audio/background-music.mp3',
        backgroundMusicVolume: 0.2,
      },
      subtitles: [
        {
          id: 'subtitle-sun-1',
          text: 'First, let\'s start with your Sun sign.',
          startTime: 0,
          endTime: 3,
          position: 'bottom',
        },
        {
          id: 'subtitle-sun-2',
          text: 'Your Sun sign is calculated by determining the exact position of the Sun at the moment you were born.',
          startTime: 3,
          endTime: 8,
          position: 'bottom',
        },
        {
          id: 'subtitle-sun-3',
          text: `On ${userData?.dateOfBirth ? new Date(userData.dateOfBirth).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : '[DOB]'}, at ${userData?.timeOfBirth || '[TOB]'} in your ${userData?.birthLocation?.name || '[COB]'}, your Sun was in ${sunSign}.`,
          startTime: 8,
          endTime: 15,
          position: 'bottom',
        },
        {
          id: 'subtitle-sun-4',
          text: `As a ${sunSign} Sun, you're intuitive, compassionate, and deeply sensitive. But in astrology, this placement much deeper than those surface traits.`,
          startTime: 15,
          endTime: 22,
          position: 'bottom',
        },
        {
          id: 'subtitle-sun-5',
          text: `There's a part of you that very few people truly understand, ${userData?.name || '[NAME]'}. A complexity beneath the surface that even those closest to you don't fully grasp.`,
          startTime: 22,
          endTime: 30,
          position: 'bottom',
        },
      ],
      transitions: {
        enter: 'fade',
        exit: 'fade',
      },
    },
    {
      id: 'scene3-rising-sign',
      name: `Rising Sign: ${risingSign}`,
      duration: 68,
      backgroundImage: '/images/backgrounds/main-background.jpg',
      components: [],
      audio: {
        backgroundMusicUrl: '/audio/background-music.mp3',
        backgroundMusicVolume: 0.2,
      },
      subtitles: [
        {
          id: 'subtitle-rising-1',
          text: `Now, ${userData?.name || '[NAME]'}, your Sun sign reveals your core identity. But there's another piece most people overlook – your Rising sign.`,
          startTime: 0,
          endTime: 6,
          position: 'bottom',
        },
        {
          id: 'subtitle-rising-2',
          text: 'Your Rising sign is calculated from your exact birth time and location. It determines how you move through the world and the energy others perceive before you even speak.',
          startTime: 6,
          endTime: 14,
          position: 'bottom',
        },
        {
          id: 'subtitle-rising-3',
          text: `Based on your ${userData?.timeOfBirth || '[TOB]'} in ${userData?.birthLocation?.name || '[COB]'}, your Rising sign is ${risingSign}.`,
          startTime: 14,
          endTime: 20,
          position: 'bottom',
        },
        {
          id: 'subtitle-rising-4',
          text: `This gives you a mental quickness that people notice immediately.`,
          startTime: 20,
          endTime: 24,
          position: 'bottom',
        },
        {
          id: 'subtitle-rising-5',
          text: 'You come across as curious, articulate, and genuinely interested in others. You ask questions. You explore angles. Your mind is always processing.',
          startTime: 24,
          endTime: 32,
          position: 'bottom',
        },
        {
          id: 'subtitle-rising-6',
          text: `But here's what matters for you specifically, ${userData?.name || '[NAME]'}.`,
          startTime: 32,
          endTime: 36,
          position: 'bottom',
        },
        {
          id: 'subtitle-rising-7',
          text: `Your ${sunSign} Sun feels everything deeply. Your ${risingSign} Rising can articulate what others struggle to put into words. That combination makes you a bridge between emotion and understanding – someone who can sense what people are feeling and actually help them make sense of it.`,
          startTime: 36,
          endTime: 50,
          position: 'bottom',
        },
        {
          id: 'subtitle-rising-8',
          text: 'The tension is that your mental energy scatters. Multiple ideas, multiple projects, multiple directions – and not enough follow-through. People might see you as flighty when really your mind is just running on multiple tracks at once.',
          startTime: 50,
          endTime: 62,
          position: 'bottom',
        },
        {
          id: 'subtitle-rising-9',
          text: 'That pattern becomes even clearer when we look at your Moon placement.',
          startTime: 62,
          endTime: 68,
          position: 'bottom',
        },
      ],
      transitions: {
        enter: 'fade',
        exit: 'fade',
      },
    },
    {
      id: 'scene4-moon-sign',
      name: `Moon Sign: ${moonSign}`,
      duration: 130,
      backgroundImage: '/images/backgrounds/main-background.jpg',
      components: [],
      audio: {
        backgroundMusicUrl: '/audio/background-music.mp3',
        backgroundMusicVolume: 0.2,
      },
      subtitles: [
        {
          id: 'subtitle-moon-1',
          text: 'Now let\'s look at your Moon placement, which reveals your emotional nature and what you need to feel secure.',
          startTime: 0,
          endTime: 6,
          position: 'bottom',
        },
        {
          id: 'subtitle-moon-2',
          text: `At ${userData?.timeOfBirth || '[TOB]'} on ${userData?.dateOfBirth ? new Date(userData.dateOfBirth).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : '[DOB]'}, your Moon was positioned at ${astrologyData?.moon?.degree?.toFixed(1) || '[DEGREES]'} ${moonSign}.`,
          startTime: 6,
          endTime: 14,
          position: 'bottom',
        },
        {
          id: 'subtitle-moon-3',
          text: `And this explains something about you that most people never see, ${userData?.name || '[NAME]'}.`,
          startTime: 14,
          endTime: 18,
          position: 'bottom',
        },
        {
          id: 'subtitle-moon-4',
          text: 'On the surface, you come across as optimistic. Easygoing. The person who lifts the energy in the room and makes others feel like things are going to be okay.',
          startTime: 18,
          endTime: 26,
          position: 'bottom',
        },
        {
          id: 'subtitle-moon-5',
          text: 'But underneath that, there\'s a restlessness that never fully goes away.',
          startTime: 26,
          endTime: 31,
          position: 'bottom',
        },
        {
          id: 'subtitle-moon-6',
          text: 'You\'ve felt it for as long as you can remember. Even as a kid, you couldn\'t sit still. You needed to be outside, moving, exploring. That hasn\'t changed – you\'ve just learned to hide it better.',
          startTime: 31,
          endTime: 42,
          position: 'bottom',
        },
        {
          id: 'subtitle-moon-7',
          text: 'There are times when everything in your life looks fine from the outside – and yet something inside you whispers that this isn\'t enough. That there\'s something bigger you\'re supposed to be doing.',
          startTime: 42,
          endTime: 52,
          position: 'bottom',
        },
        {
          id: 'subtitle-moon-8',
          text: `That feeling isn't random, ${userData?.name || '[NAME]'}. It's your Moon.`,
          startTime: 52,
          endTime: 57,
          position: 'bottom',
        },
        {
          id: 'subtitle-moon-9',
          text: 'You\'re the one everyone leans on. The one who shows up with energy, encouragement, the right thing to say. People assume you\'re fine because you always seem fine.',
          startTime: 57,
          endTime: 65,
          position: 'bottom',
        },
        {
          id: 'subtitle-moon-10',
          text: `But you've gotten so good at projecting warmth and confidence that nobody thinks to check on you. And if you're honest, ${userData?.name || '[NAME]'}, part of you resents that.`,
          startTime: 65,
          endTime: 73,
          position: 'bottom',
        },
        {
          id: 'subtitle-moon-11',
          text: 'When something genuinely hurts you, your first instinct isn\'t to feel it. It\'s to move past it. Find the lesson. Reframe it. Keep going. That works – until it doesn\'t.',
          startTime: 73,
          endTime: 82,
          position: 'bottom',
        },
        {
          id: 'subtitle-moon-12',
          text: 'In relationships, you need a partner who feels like a best friend first. Someone who gives you space and doesn\'t try to contain you.',
          startTime: 82,
          endTime: 90,
          position: 'bottom',
        },
        {
          id: 'subtitle-moon-13',
          text: `Nothing is wrong with you, ${userData?.name || '[NAME]'}.`,
          startTime: 90,
          endTime: 94,
          position: 'bottom',
        },
        {
          id: 'subtitle-moon-14',
          text: 'Your Moon just needs room to breathe.',
          startTime: 94,
          endTime: 98,
          position: 'bottom',
        },
        {
          id: 'subtitle-moon-15',
          text: 'Now here\'s what makes this even more specific.',
          startTime: 98,
          endTime: 102,
          position: 'bottom',
        },
        {
          id: 'subtitle-moon-16',
          text: 'Your Moon is tied closely to how your day-to-day life feels…– the house of daily work, health, and routine.',
          startTime: 102,
          endTime: 110,
          position: 'bottom',
        },
        {
          id: 'subtitle-moon-17',
          text: 'This means your emotional state is directly tied to how your day-to-day life feels. When work is fulfilling, you thrive. When it\'s not, your mood, your energy, even your physical health takes the hit.',
          startTime: 110,
          endTime: 122,
          position: 'bottom',
        },
        {
          id: 'subtitle-moon-18',
          text: 'You\'ve noticed this pattern already.',
          startTime: 122,
          endTime: 126,
          position: 'bottom',
        },
      ],
      transitions: {
        enter: 'fade',
        exit: 'fade',
      },
    },
    {
      id: 'scene5-concern',
      name: `Focus: ${concern.charAt(0).toUpperCase() + concern.slice(1)}`,
      duration: 130,
      backgroundImage: '/images/backgrounds/main-background.jpg',
      components: [],
      audio: {
        backgroundMusicUrl: '/audio/background-music.mp3',
        backgroundMusicVolume: 0.2,
      },
      subtitles: [
        {
          id: 'subtitle-concern-1',
          text: 'Here we will have 4 dynamic modules based on their concern.',
          startTime: 0,
          endTime: 5,
          position: 'bottom',
        },
        {
          id: 'subtitle-concern-2',
          text: `Your ${sunSign} Sun influences how you approach ${concern} in your life.`,
          startTime: 5,
          endTime: 12,
          position: 'bottom',
        },
        {
          id: 'subtitle-concern-3',
          text: `Your ${moonSign} Moon reveals your emotional patterns around ${concern}.`,
          startTime: 12,
          endTime: 20,
          position: 'bottom',
        },
        {
          id: 'subtitle-concern-4',
          text: `Together, your Sun and Moon placements create unique patterns in how you experience ${concern}.`,
          startTime: 20,
          endTime: 30,
          position: 'bottom',
        },
      ],
      transitions: {
        enter: 'fade',
        exit: 'fade',
      },
    },
    {
      id: 'scene6-closing',
      name: 'Closing + CTA',
      duration: 215,
      backgroundImage: '/images/backgrounds/main-background.jpg',
      components: [],
      audio: {
        backgroundMusicUrl: '/audio/background-music.mp3',
        backgroundMusicVolume: 0.2,
      },
      subtitles: [
        {
          id: 'subtitle-closing-1',
          text: `${userData?.name || '[NAME]'}, over the last few minutes, we've explored your ${sunSign} Sun, your ${risingSign} Rising, and your Moon in ${moonSign}.`,
          startTime: 0,
          endTime: 8,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-2',
          text: `And you've seen how these placements connect to your ${concern} concerns right now.`,
          startTime: 8,
          endTime: 14,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-3',
          text: 'But I need to be honest with you.',
          startTime: 14,
          endTime: 17,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-4',
          text: "What we've explored today is only a fraction of what your chart reveals.",
          startTime: 17,
          endTime: 24,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-5',
          text: 'There are hidden patterns – what astrologers call aspects – that explain why you keep repeating certain cycles in career, money, relationships, home, and health.',
          startTime: 24,
          endTime: 35,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-6',
          text: "We also haven't looked at the powerful influence the 12 houses are having on different areas of life, ranging from personal identity and finances to relationships and career – and that's where the real clarity comes from.",
          startTime: 35,
          endTime: 48,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-7',
          text: 'The Big 3 we covered today are the foundation – they explain your core identity, your life approach, and your emotional nature.',
          startTime: 48,
          endTime: 56,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-8',
          text: "But your chart contains so much more that we haven't touched yet.",
          startTime: 56,
          endTime: 62,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-9',
          text: "Here's what's still hidden: Mercury, Venus, Mars, Jupiter, Saturn, and the transformational forces of Pluto and Neptune.",
          startTime: 62,
          endTime: 72,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-10',
          text: 'This is why I want to offer you your Complete Natal Chart Report.',
          startTime: 72,
          endTime: 78,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-11',
          text: "You'll get all ten planetary placements with detailed interpretations – not just what each planet means, but where in your life it's operating and how it shapes your decisions.",
          startTime: 78,
          endTime: 88,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-12',
          text: 'Now, a professional astrologer would typically charge ninety-seven dollars or more for this level of detailed chart interpretation.',
          startTime: 88,
          endTime: 96,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-13',
          text: "But because you've already started your reading here today, I can offer you the Complete Natal Chart Report for just thirty-seven dollars.",
          startTime: 96,
          endTime: 106,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-14',
          text: "That's less than dinner out. A one-time investment for a lifetime of guidance.",
          startTime: 106,
          endTime: 113,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-15',
          text: 'And this price is only available on this page right now.',
          startTime: 113,
          endTime: 118,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-16',
          text: `${userData?.name || '[NAME]'}, you're here right now for a reason.`,
          startTime: 118,
          endTime: 123,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-17',
          text: `Those ${concern} concerns you mentioned aren't random. They're written into your chart.`,
          startTime: 123,
          endTime: 130,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-18',
          text: 'The longer you go without seeing your complete chart, the longer these patterns keep running in the background, influencing your decisions without you realizing it.',
          startTime: 130,
          endTime: 140,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-19',
          text: 'You have a choice right now.',
          startTime: 140,
          endTime: 143,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-20',
          text: 'You can leave this page, go back to searching for answers in pieces, trying to make sense of your situation without the complete picture.',
          startTime: 143,
          endTime: 152,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-21',
          text: 'Or you can click the button below right now and get your Complete Natal Chart Report delivered within minutes.',
          startTime: 152,
          endTime: 162,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-22',
          text: "You'll finally see the full map of who you are and where you're going.",
          startTime: 162,
          endTime: 168,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-23',
          text: "And I'm so confident this report will give you the clarity you're searching for that I'm including a sixty-day money-back guarantee.",
          startTime: 168,
          endTime: 178,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-24',
          text: "If you're not completely amazed by what you discover in your complete chart, just send us one email. We'll refund every penny. No questions asked. No hassle.",
          startTime: 178,
          endTime: 188,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-25',
          text: "Ninety-four percent of people who get their Complete Natal Chart Report say it's one of the most valuable investments they've made in understanding themselves.",
          startTime: 188,
          endTime: 198,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-26',
          text: "This moment won't last.",
          startTime: 198,
          endTime: 201,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-27',
          text: 'The insights waiting for you in your complete chart are available right now – but only if you take action before you leave this page.',
          startTime: 201,
          endTime: 210,
          position: 'bottom',
        },
        {
          id: 'subtitle-closing-28',
          text: 'Click the button below now.',
          startTime: 210,
          endTime: 213,
          position: 'bottom',
        },
      ],
      transitions: {
        enter: 'fade',
        exit: 'fade',
      },
    },
  ]
}
