'use client'

import { useEffect } from 'react';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-cosmic-dark flex items-center justify-center p-8">
      <div className="text-center max-w-2xl">
        <h1 className="text-4xl font-bold text-red-400 mb-4">
          Something went wrong!
        </h1>
        <p className="text-foreground/70 mb-8">
          {error.message || 'An unexpected error occurred'}
        </p>
        <div className="space-x-4">
          <button
            onClick={reset}
            className="px-6 py-3 bg-sign-sun text-cosmic-dark rounded-lg font-semibold hover:bg-star-gold transition-colors"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-block px-6 py-3 bg-cosmic-light text-foreground rounded-lg font-semibold hover:bg-cosmic-lighter transition-colors"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
