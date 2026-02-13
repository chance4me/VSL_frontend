'use client'

import { useParams } from 'next/navigation';

export default function VSLPage() {
  const params = useParams();
  const sessionId = params.sessionId as string;

  return (
    <main className="min-h-screen bg-cosmic-dark">
      <div className="container mx-auto p-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gradient mb-4">
            Your Personalized VSL Experience
          </h1>
          <p className="text-foreground/70">
            Session ID: {sessionId}
          </p>
        </div>
        
        <div className="bg-cosmic-light p-8 rounded-lg">
          <p className="text-foreground/80 text-center">
            VSL player will be implemented in Step 16-17
          </p>
          <p className="text-foreground/60 text-center mt-4 text-sm">
            This page will display the personalized astrology VSL experience
          </p>
        </div>
      </div>
    </main>
  )
}
