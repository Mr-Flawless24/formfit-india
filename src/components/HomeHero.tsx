import Link from "next/link";

export function HomeHero() {
  return (
    <section className="home-hero" aria-labelledby="home-heading">
      <div className="hero-copy">
        <p className="eyebrow"><span className="status-dot" /> IMAGE RESIZER IN KB • EXAMS &amp; VISAS</p>
        <h1 id="home-heading">Resize Photos, Signatures.<br /><span>Exact Image Resizer in KB.</span></h1>
        <p className="hero-description">FormFit India (Form Fit) helps you resize photos and signatures for online applications. Set dimensions, choose a KB limit, and inspect the result before downloading. No account or watermark.</p>
        <div className="hero-actions"><a className="primary-action" href="#workspace">Open the workspace <span aria-hidden="true">↗</span></a><Link className="secondary-action" href="/exams/">Explore exam presets <span aria-hidden="true">→</span></Link></div>
        <div className="hero-promises"><span>✓ No sign-up</span><span>✓ No watermark</span><span>✓ Local image processing</span></div>
      </div>
      <div className="hero-art" aria-label="Illustration of a photo prepared to 200 by 230 pixels">
        <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
        <div className="art-label">SMALL DETAILS. BIG POSSIBILITIES.</div>
        <div className="photo-proof">
          <div className="proof-heading"><span>YOUR PERFECT FIT</span><span aria-hidden="true">↗</span></div>
          <div className="portrait-illustration"><svg viewBox="0 0 200 230" aria-hidden="true"><rect width="200" height="230" fill="#183958"/><circle cx="100" cy="85" r="39" fill="#78aff0"/><path d="M29 230v-30a71 71 0 0 1 142 0v30" fill="#367de0"/><path d="M63 76c0-48 76-52 76 5-15-3-31-14-39-27-7 13-19 20-37 22" fill="#10243d"/><path d="M12 42V12h30M158 12h30v30M188 188v30h-30M42 218H12v-30" fill="none" stroke="#fff" strokeWidth="2"/><path d="M100 0v230M0 115h200" stroke="#fff" strokeOpacity=".45" strokeDasharray="4 5"/></svg><span className="scan-line" /></div>
          <div className="proof-footer"><span>200 × 230 px</span><span>JPEG</span></div>
        </div>
        <div className="floating-chip size-chip"><span className="chip-icon">↘</span><div><small>RIGHT SIZE. EVERY TIME.</small><strong>Precisely compressed.</strong></div></div>
        <div className="floating-chip privacy-chip"><span className="check-icon">✓</span><div><strong>Stays on your device</strong><small>YOUR PHOTO. YOUR PRIVACY.</small></div></div>
        <span className="art-caption">A little precision. A lot more confidence.</span>
      </div>
    </section>
  );
}
