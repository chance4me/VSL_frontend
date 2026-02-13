'use client'

export default function TestTailwind() {
  return (
    <main className="min-h-screen bg-cosmic-dark p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <h1 className="text-4xl font-bold text-center text-gradient mb-8">
          Tailwind CSS Configuration Test
        </h1>

        {/* Color Test */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-foreground">Colors</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-star-yellow p-4 rounded-lg text-cosmic-dark text-center">
              Star Yellow
            </div>
            <div className="bg-star-gold p-4 rounded-lg text-cosmic-dark text-center">
              Star Gold
            </div>
            <div className="bg-star-orange p-4 rounded-lg text-cosmic-dark text-center">
              Star Orange
            </div>
            <div className="bg-planet-blue p-4 rounded-lg text-center">
              Planet Blue
            </div>
            <div className="bg-planet-cyan p-4 rounded-lg text-center">
              Planet Cyan
            </div>
            <div className="bg-planet-purple p-4 rounded-lg text-center">
              Planet Purple
            </div>
            <div className="bg-planet-pink p-4 rounded-lg text-center">
              Planet Pink
            </div>
            <div className="bg-sign-sun p-4 rounded-lg text-center">
              Sign Sun
            </div>
          </div>
        </section>

        {/* Animation Test */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-foreground">Animations</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="bg-cosmic-light p-6 rounded-lg text-center animate-pulse-glow">
              Pulse Glow
            </div>
            <div className="bg-cosmic-light p-6 rounded-lg text-center animate-fade-in">
              Fade In
            </div>
            <div className="bg-cosmic-light p-6 rounded-lg text-center animate-slide-in-up">
              Slide Up
            </div>
            <div className="bg-cosmic-light p-6 rounded-lg text-center animate-slide-in-down">
              Slide Down
            </div>
            <div className="bg-cosmic-light p-6 rounded-lg text-center animate-scale-in">
              Scale In
            </div>
            <div className="bg-cosmic-light p-6 rounded-lg text-center animate-rotate-in">
              Rotate In
            </div>
            <div className="bg-cosmic-light p-6 rounded-lg text-center animate-glow-pulse glow-effect">
              Glow Pulse
            </div>
          </div>
        </section>

        {/* Responsive Test */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-foreground">Responsive Breakpoints</h2>
          <div className="bg-cosmic-light p-4 rounded-lg">
            <p className="text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl">
              This text changes size at different breakpoints
            </p>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
              <div className="bg-sign-sun p-2 rounded text-center text-xs">XS</div>
              <div className="bg-sign-moon p-2 rounded text-center text-xs">SM</div>
              <div className="bg-sign-rising p-2 rounded text-center text-xs">MD</div>
              <div className="bg-star-gold p-2 rounded text-center text-xs">LG</div>
            </div>
          </div>
        </section>

        {/* Gradient Test */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-foreground">Gradients & Effects</h2>
          <div className="space-y-4">
            <div className="bg-cosmic-gradient p-8 rounded-lg text-center">
              <p className="text-gradient text-2xl font-bold">
                Cosmic Gradient Background
              </p>
            </div>
            <div className="bg-cosmic-light p-8 rounded-lg text-center glow-effect">
              <p className="text-foreground text-xl">
                Glow Effect (Yellow)
              </p>
            </div>
            <div className="bg-cosmic-light p-8 rounded-lg text-center glow-effect-blue">
              <p className="text-foreground text-xl">
                Glow Effect (Blue)
              </p>
            </div>
            <div className="bg-cosmic-light p-8 rounded-lg text-center glow-effect-purple">
              <p className="text-foreground text-xl">
                Glow Effect (Purple)
              </p>
            </div>
          </div>
        </section>

        {/* Animation Delays Test */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-foreground">Staggered Animations</h2>
          <div className="flex gap-4">
            <div className="bg-sign-sun p-4 rounded-lg animate-fade-in">1</div>
            <div className="bg-sign-moon p-4 rounded-lg animate-fade-in animation-delay-200">2</div>
            <div className="bg-sign-rising p-4 rounded-lg animate-fade-in animation-delay-400">3</div>
            <div className="bg-star-gold p-4 rounded-lg animate-fade-in animation-delay-600">4</div>
          </div>
        </section>
      </div>
    </main>
  )
}
