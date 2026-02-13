export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-cosmic-dark">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold mb-4 text-gradient animate-fade-in">
          Personalized Astrology VSL
        </h1>
        <p className="text-lg text-foreground/70 animate-slide-in-up animation-delay-200">
          Frontend initialized successfully
        </p>
        <div className="mt-8 animate-slide-in-up animation-delay-400">
          <a 
            href="/test-tailwind" 
            className="inline-block px-6 py-3 bg-sign-sun text-cosmic-dark rounded-lg font-semibold hover:bg-star-gold transition-colors animate-pulse-glow"
          >
            Test Tailwind Config
          </a>
        </div>
      </div>
    </main>
  )
}
