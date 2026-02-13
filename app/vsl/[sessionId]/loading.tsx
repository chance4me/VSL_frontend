export default function VSLLoading() {
  return (
    <div className="min-h-screen bg-cosmic-dark flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-star-yellow mx-auto mb-4"></div>
        <p className="text-foreground/70">Loading your personalized VSL...</p>
      </div>
    </div>
  )
}
