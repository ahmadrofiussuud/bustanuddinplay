import './style.css';

const slots = [
  ['Background arena', '1920×1080 WebP', 'needs-production'],
  ['Blue team · 3 characters', '320×480 each · 7 poses', 'needs-production'],
  ['Red team · 3 characters', '320×480 each · 7 poses', 'needs-production'],
  ['Rope + center marker', '1400×96 + SVG marker', 'needs-production'],
  ['Dust + victory effects', 'transparent WebP atlas', 'needs-production'],
];

export default function ArtReviewPage() {
  if (process.env.NODE_ENV !== 'development') {
    return <main className="art-review-locked">Development-only art review page.</main>;
  }

  return (
    <main className="art-review">
      <header className="art-review-header">
        <div>
          <p> BUSTANUDDIN PLAY · PHASE 02</p>
          <h1>Tarik Tambang — Asset Review Board</h1>
          <span>Neutral review layout only. Final artwork is intentionally not fabricated.</span>
        </div>
        <div className="review-chip">WAITING FOR APPROVED ASSETS</div>
      </header>

      <section className="review-stage" aria-label="Tarik Tambang composition preview">
        <div className="stage-sky" />
        <div className="stage-school" />
        <div className="stage-title">SHARED CLASSROOM ARENA</div>
        <div className="stage-zone zone-blue">BLUE TEAM ZONE</div>
        <div className="stage-zone zone-red">RED TEAM ZONE</div>
        <div className="stage-rope"><span>ROPE CONTACT + CENTER MARKER</span></div>
        <div className="stage-boundary" />
        <div className="stage-ground" />
        <div className="stage-note">Characters will be placed here only after hands, feet, and rope anchors are approved.</div>
      </section>

      <section className="review-grid">
        {slots.map(([name, spec, status]) => (
          <article className="asset-slot" key={name}>
            <div className="asset-slot-preview"><span>ASSET SLOT</span></div>
            <div><strong>{name}</strong><small>{spec}</small><em>{status}</em></div>
          </article>
        ))}
      </section>

      <section className="palette-review">
        <div><strong>BLUE TEAM</strong><span style={{ background: '#2677D8' }} /><code>#2677D8</code></div>
        <div><strong>RED TEAM</strong><span style={{ background: '#E94B55' }} /><code>#E94B55</code></div>
        <div><strong>INK</strong><span style={{ background: '#17345E' }} /><code>#17345E</code></div>
        <div><strong>GROUND</strong><span style={{ background: '#81BD65' }} /><code>#81BD65</code></div>
        <div><strong>HIGHLIGHT</strong><span style={{ background: '#FFD22E' }} /><code>#FFD22E</code></div>
      </section>
    </main>
  );
}
