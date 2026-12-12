import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import EngineeringMap from '../components/EngineeringMap';
import {tracks} from '../data/roadmap';

export default function Home():React.JSX.Element {
  return <Layout title="AI-Augmented Engineering" description="Personal engineering knowledge base. A roadmap for complete system engineering.">
    <main className="se-home">
      <section className="se-hero se-shell">
        <div className="se-hero-copy"><span className="se-kicker se-edition"><span className="se-signal"/> ENGINEERING DEVELOPMENT PROGRAM <span className="se-edition-code">/ V4</span></span>
          <h1>THE SYSTEMS<br/><span>ENGINEER.</span></h1><p className="se-hero-subtitle">AI-augmented engineering.<br/>A roadmap for complete system engineering.</p>
          <p className="se-hero-body">Build knowledge with intention. Work through one engineering focus at a time, turn understanding into working software, and preserve what matters.</p>
          <div className="se-actions"><Link className="se-primary" to="/docs/intro/">Open documentation <span aria-hidden="true">↗</span></Link><Link className="se-secondary" to="/docs/master-roadmap/">Explore roadmap <span aria-hidden="true">→</span></Link></div>
          <div className="se-author"><span className="se-author-icon" aria-hidden="true">AT</span><div><strong>Abdallah Thyab</strong><small>Personal engineering knowledge base</small></div></div>
        </div>
        <EngineeringMap compact/>
      </section>
      <section className="se-path se-shell" aria-label="High-level roadmap"><div className="se-section-head"><span className="se-kicker">01 / THE ENGINEERING PATH</span><Link to="/docs/master-roadmap/" className="se-text-link">Full master roadmap →</Link></div><div className="se-path-grid">{tracks.map(t=><div key={t.id} className="se-path-item" style={{'--layer':t.color} as React.CSSProperties}><span className="se-path-index">{t.id}</span><h2>{t.title}</h2><small>{t.state}</small></div>)}</div></section>
      <section className="se-manifesto se-shell"><div className="se-manifesto-inner"><div><span className="se-kicker">02 / ENGINEERING PRINCIPLE</span><h2>AI accelerates implementation.<br/><span>Engineering understanding drives decisions.</span></h2></div><div className="se-principle"><span>ONE SPRINT.</span><span>ONE FOCUS.</span><span>ONE DELIVERABLE.</span></div></div></section>
    </main>
  </Layout>;
}
