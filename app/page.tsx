import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-court/20 flex items-center justify-center">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-court"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
          </div>
          <span className="font-semibold text-foreground tracking-tight">
            Rally
          </span>
        </div>
        <Link
          href="/analyze"
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          Get Started →
        </Link>
      </nav>

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-20">
        <div className="max-w-2xl text-center space-y-8 animate-fade-in">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-court/10 border border-court/20 text-court text-xs font-medium">
            <div className="w-1.5 h-1.5 rounded-full bg-court animate-pulse" />
            100% Client-Side Processing
          </div>

          {/* Title */}
          <div className="space-y-4">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight">
              <span className="text-foreground">Your best</span>
              <br />
              <span className="bg-gradient-to-r from-court to-court-light bg-clip-text text-transparent">
                tennis moments
              </span>
              <br />
              <span className="text-foreground">automatically.</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-md mx-auto leading-relaxed">
              Upload your match footage. Rally analyzes every frame to find
              serves, rallies, and smashes — then exports a highlight reel.
            </p>
          </div>

          {/* CTA */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/analyze"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-court hover:bg-court-dark text-black font-semibold text-sm transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-court/20"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              Analyze a Match
            </Link>
            <span className="text-xs text-muted-foreground/60">
              No upload to server • Your video stays private
            </span>
          </div>
        </div>

        {/* 3-Step Explainer */}
        <div
          className="mt-24 max-w-3xl w-full animate-slide-up"
          style={{ animationDelay: "200ms" }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                title: "Upload",
                desc: "Drop your match video — MP4, MOV, or WebM up to 2GB.",
                icon: (
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" />
                ),
              },
              {
                step: "02",
                title: "Analyze",
                desc: "AI detects motion, poses, and audio impacts in real time.",
                icon: (
                  <>
                    <path d="M2 12h4l3-9 4 18 3-9h4" />
                  </>
                ),
              },
              {
                step: "03",
                title: "Export",
                desc: "Review highlights, reorder clips, and download your reel.",
                icon: (
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                ),
              },
            ].map((item) => (
              <div
                key={item.step}
                className="group relative bg-white/[0.02] border border-white/5 rounded-xl p-5 hover:bg-white/[0.04] hover:border-white/10 transition-all duration-300"
              >
                <div className="absolute top-4 right-4 text-xs font-mono text-muted-foreground/30">
                  {item.step}
                </div>
                <div className="w-10 h-10 rounded-lg bg-court/10 flex items-center justify-center mb-4 group-hover:bg-court/15 transition-colors">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="text-court"
                  >
                    {item.icon}
                  </svg>
                </div>
                <h3 className="text-sm font-semibold text-foreground mb-1">
                  {item.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="px-6 py-4 border-t border-white/5 flex items-center justify-between">
        <span className="text-xs text-muted-foreground/40">
          Rally • Tennis Highlight Extractor
        </span>
        <span className="text-xs text-muted-foreground/40 font-mono">
          v1.0.0
        </span>
      </footer>
    </main>
  );
}
