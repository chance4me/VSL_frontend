import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-cosmic-dark flex items-center justify-center p-8">
      <div className="text-center max-w-2xl">
        <h1 className="text-6xl font-bold text-gradient mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-foreground mb-4">
          Page Not Found
        </h2>
        <p className="text-foreground/70 mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link
          href="/"
          className="inline-block px-6 py-3 bg-sign-sun text-cosmic-dark rounded-lg font-semibold hover:bg-star-gold transition-colors"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
