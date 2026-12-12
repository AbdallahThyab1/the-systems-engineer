import * as React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import styles from './index.module.css';

const stages = [
  {name:'Plan', title:'Understand before building.', detail:'Define requirements, acceptance criteria and architecture. Give the AI agent a precise context.', color:'#64dfd0'},
  {name:'Build', title:'Turn intent into implementation.', detail:'Compose the application, integrate its features and understand the generated code.', color:'#80aaff'},
  {name:'Validate', title:'Prove that the system works.', detail:'Review changes, inspect behavior, test functionality and correct failures.', color:'#c0a9ff'},
  {name:'Deliver', title:'Ship an application you own.', detail:'Build, deploy and document a working application with a maintainable repository.', color:'#f3c783'},
];
const days = [
  ['AI-Augmented Development & Project Foundations','Initialize the project, define requirements and guide AI coding agents.','Repository, context and implementation plan'],
  ['React & UI Engineering','Build reusable components, responsive layouts and accessible interfaces.','Dashboard UI and shared components'],
  ['Next.js Architecture & Project Structure','Organize features, routes, layouts, services and project configuration.','Structured and navigable application'],
  ['Rendering, State & Data Flow','Understand rendering boundaries, state, fetching and caching.','Interactive application behavior'],
  ['API Integration & Application Logic','Consume external APIs, implement CRUD, forms and validation.','Integrated product dashboard'],
  ['Application Quality & Engineering Validation','Test, debug, review and independently modify application code.','Validated application'],
  ['Production Build & Application Delivery','Optimize, build, deploy and document the final application.','Deployed dashboard and repository'],
];
type Vec = [number, number, number];
type Point = {x:number; y:number; z:number};
const initialAngle = 33;
function project([x,y,z]: Vec, degrees: number): Point {
  const a = degrees * Math.PI / 180, p = .55;
  const u = x*Math.cos(a) + z*Math.sin(a);
  const w = -x*Math.sin(a) + z*Math.cos(a);
  const v = y*Math.cos(p) - w*Math.sin(p);
  const depth = y*Math.sin(p) + w*Math.cos(p);
  const scale = 0.94 * 700 / (700-depth);
  return {x: 240+u*scale, y: 145-v*scale, z:depth};
}
function corners(size:number,y:number):Vec[] {
  return [[-size,y,-size],[size,y,-size],[size,y,size],[-size,y,size]];
}
function points(v:Vec[],angle:number):string {
  return v.map(p=>{const q=project(p,angle);return `${q.x.toFixed(2)},${q.y.toFixed(2)}`;}).join(' ');
}
function Segment({a,b,angle,stroke,opacity=1,dash}:{a:Vec;b:Vec;angle:number;stroke:string;opacity?:number;dash?:string}) {
  const p=project(a,angle),q=project(b,angle);
  return <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={stroke} opacity={opacity} strokeDasharray={dash} vectorEffect="non-scaling-stroke"/>;
}
function Model({angle,active}:{angle:number;active:number}) {
  const planes = stages.map((s,i)=>({s,i,y:-69+i*46}));
  return <svg viewBox="0 0 480 350" className={styles.model} aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="se-model-glow"><stop stopColor="#48d9ca" stopOpacity=".14"/><stop offset="1" stopColor="#48d9ca" stopOpacity="0"/></radialGradient>
      <linearGradient id="se-floor" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#63dacc" stopOpacity=".13"/><stop offset="1" stopColor="#63dacc" stopOpacity=".015"/></linearGradient>
    </defs>
    <ellipse cx="240" cy="170" rx="220" ry="166" fill="url(#se-model-glow)"/>
    <polygon points={points(corners(110,-100),angle)} fill="url(#se-floor)" stroke="currentColor" strokeOpacity=".26"/>
    {Array.from({length:9},(_,i)=>-110+i*27.5).map(n=><g key={n}><Segment a={[n,-100,-110]} b={[n,-100,110]} angle={angle} stroke="currentColor" opacity={.15}/><Segment a={[-110,-100,n]} b={[110,-100,n]} angle={angle} stroke="currentColor" opacity={.15}/></g>)}
    {corners(76,-100).map((v,i)=><Segment key={i} a={v} b={[v[0],104,v[2]]} angle={angle} stroke="currentColor" opacity={.42} dash="3 6"/>)}
    <Segment a={[0,-100,0]} b={[0,112,0]} angle={angle} stroke="#64dfd0" opacity={.55} dash="4 5"/>
    {planes.map(({s,i,y})=>{
      const top=corners(77,y),bottom=corners(77,y-11);
      const faces=top.map((v,k)=>({vertices:[v,top[(k+1)%4],bottom[(k+1)%4],bottom[k]],depth:(project(v,angle).z+project(top[(k+1)%4],angle).z)/2})).sort((a,b)=>a.depth-b.depth);
      const color=s.color, chosen=i===active;
      return <g key={s.name}>
        {faces.map((f,k)=><polygon key={k} points={points(f.vertices,angle)} fill={color} fillOpacity={chosen ? .24:.08} stroke={color} strokeOpacity={chosen ? .85:.38} strokeWidth={chosen?1.5:1}/>)}
        <polygon points={points(top,angle)} fill={color} fillOpacity={chosen ? .25:.07} stroke={color} strokeOpacity={chosen?1:.58} strokeWidth={chosen?1.8:1}/>
        <polygon points={points(corners(51,y+.3),angle)} fill="none" stroke={color} strokeOpacity={chosen ? .7:.24} strokeDasharray="4 5"/>
        <Segment a={[-77,y,0]} b={[77,y,0]} angle={angle} stroke={color} opacity={.35}/>
        <Segment a={[0,y,-77]} b={[0,y,77]} angle={angle} stroke={color} opacity={.35}/>
        {top.map((v,k)=>{const q=project(v,angle);return <circle key={k} cx={q.x} cy={q.y} r={chosen?3.7:2.4} fill={color}/>;})}
        {(()=>{const q=project([0,y+.8,0],angle);return <circle cx={q.x} cy={q.y} r={chosen?5:3} fill={color} stroke="#122638" strokeWidth="1.5"/>;})()}
      </g>;
    })}
    {[[0,-100,120],[120,-100,0],[0,119,0]].map((v,i)=>{const q=project(v as Vec,angle);return <text key={i} x={q.x} y={q.y} fill="currentColor" fontSize="10" fontFamily="monospace" textAnchor="middle" opacity=".8">{['Z','X','Y'][i]}</text>;})}
  </svg>;
}

// This class keeps browser-only APIs in lifecycle methods, not in SSR.
class EngineeringLab extends React.Component<Record<string,never>,{angle:number;active:number;playing:boolean;reduced:boolean}> {
  state={angle:initialAngle,active:1,playing:false,reduced:false};
  private timer: number | undefined;
  private motion: MediaQueryList | undefined;
  componentDidMount(){
    this.motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    this.setState({reduced:this.motion.matches});
    this.motion.addEventListener('change',this.handleMotion);
  }
  componentWillUnmount(){this.stopTimer();this.motion?.removeEventListener('change',this.handleMotion);}
  private handleMotion=(event:MediaQueryListEvent)=>{
    if(event.matches){this.stopTimer();this.setState({reduced:true,playing:false});}
    else this.setState({reduced:false});
  };
  private stopTimer(){if(this.timer!==undefined){window.clearInterval(this.timer);this.timer=undefined;}}
  private rotate=(delta:number)=>{this.stopTimer();this.setState(s=>({angle:(s.angle+delta+360)%360,playing:false}));};
  private reset=()=>{this.stopTimer();this.setState({angle:initialAngle,active:1,playing:false});};
  private toggle=()=>{
    if(this.state.playing){this.stopTimer();this.setState({playing:false});return;}
    if(this.state.reduced)return;
    this.stopTimer();
    this.timer=window.setInterval(()=>{if(!document.hidden)this.setState(s=>({angle:(s.angle+0.65)%360}));},33);
    this.setState({playing:true});
  };
  render(){
    const {angle,active,playing,reduced}=this.state;
    return <section className={styles.lab} aria-label="Interactive systems model">
      <div className={styles.labHeader}><span><span className={styles.statusDot}/> SYSTEMS LAB <span className={styles.dim}>/ 01</span></span><span className={styles.labTag}>INTERACTIVE 3D</span></div>
      <div className={styles.viewport}>
        <div className={styles.viewportTop}><span>EXPLODED ARCHITECTURE</span><span>PROJECTION / XYZ</span></div>
        <Model angle={angle} active={active}/>
        <div className={styles.viewportBottom}><span>4 ENGINEERING LAYERS</span><span>YAW {Math.round(angle)}°</span></div>
      </div>
      <div className={styles.controls} aria-label="Model controls">
        <button type="button" onClick={()=>this.rotate(-30)} aria-label="Rotate left">←</button>
        <button type="button" onClick={()=>this.rotate(30)} aria-label="Rotate right">→</button>
        <button type="button" onClick={this.toggle} disabled={reduced}>{playing?'Pause':'Auto rotate'}</button>
        <button type="button" onClick={this.reset}>Reset</button>
      </div>
      <p className={styles.labHint}>{reduced?'Reduced motion is enabled. Use the rotation arrows.':'Rotate the model or select an engineering layer.'}</p>
      <div className={styles.flow} role="group" aria-label="Engineering workflow stages">
        {stages.map((stage,i)=><button type="button" key={stage.name} aria-pressed={active===i} onClick={()=>this.setState({active:i})} className={active===i?styles.flowActive:undefined}><span className={styles.flowNumber} style={{background:stage.color}}>{i+1}</span><span>{stage.name}</span></button>)}
      </div>
      <div className={styles.stageDetail} aria-live="polite"><strong>{stages[active].title}</strong><p>{stages[active].detail}</p></div>
    </section>;
  }
}

export default function Home():React.ReactElement {
  return <Layout title="Engineering Knowledge Base" description="Personal engineering roadmap, AI-assisted learning and project-based practice.">
    <main className={styles.main}>
      <div className={styles.shell}>
        <section className={styles.hero} aria-labelledby="home-title">
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}><span className={styles.statusDot}/> PERSONAL ENGINEERING KNOWLEDGE BASE</p>
            <h1 id="home-title">THE SYSTEMS<br/><span>ENGINEER.</span></h1>
            <p className={styles.subtitle}>AI accelerates implementation.<br/>Engineering understanding drives decisions.</p>
            <p className={styles.arabic} lang="ar" dir="rtl">مرجع هندسي شخصي يجمع بين الفهم العميق والتطبيق العملي والتوثيق المنهجي، باستخدام الذكاء الاصطناعي.</p>
            <div className={styles.actions}><Link className={styles.primary} to="/docs/intro">Explore documentation <span aria-hidden="true">↗</span></Link><Link className={styles.secondary} to="/docs/master-roadmap">Master roadmap <span aria-hidden="true">→</span></Link></div>
            <div className={styles.mantra}><span>ONE SPRINT.</span><span>ONE FOCUS.</span><span>ONE DELIVERABLE.</span></div>
          </div>
          <EngineeringLab/>
        </section>
        <section className={styles.sprint} aria-labelledby="sprint-title">
          <header className={styles.sectionHead}><div><p className={styles.eyebrow}>01 / ENGINEERING DEVELOPMENT PROGRAM</p><h2 id="sprint-title">Application Engineering</h2><p>From project initialization to application delivery.</p></div><Link className={styles.textLink} to="/docs/master-roadmap">View learning plan →</Link></header>
          <div className={styles.sprintGrid}>
            <div className={styles.days}>
              {days.map(([title,description,output],i)=><details className={styles.day} key={title}><summary><span className={styles.number}>{String(i+1).padStart(2,'0')}</span><span className={styles.dayTitle}>{title}</span><span className={styles.expand} aria-hidden="true">+</span></summary><div className={styles.dayBody}><p>{description}</p><div><span>DAILY OUTPUT</span><strong>{output}</strong></div></div></details>)}
            </div>
            <aside className={styles.deliverable} aria-label="Sprint deliverable"><p className={styles.eyebrow}>FINAL DELIVERABLE</p><div className={styles.dashboard} aria-hidden="true"><div className={styles.dashNav}><i/><i/><i/><i/></div><div className={styles.dashContent}><div className={styles.dashHeader}/><div className={styles.dashMetrics}><i/><i/><i/></div><div className={styles.dashRows}><i/><i/><i/><i/></div></div></div><h3>Product Management Dashboard</h3><p>One application, built incrementally from the first day to delivery.</p><div className={styles.stack}>{['Next.js','React','TypeScript','Tailwind CSS','REST API','Git / GitHub','AI Coding Agent'].map(t=><span key={t}>{t}</span>)}</div><p className={styles.output}>Deployed application · GitHub repository · Personal engineering documentation</p></aside>
          </div>
        </section>
        <div className={styles.closing}><span>THE SYSTEMS ENGINEER</span><span>AI-assisted learning · Project-based practice · Personal documentation</span></div>
      </div>
    </main>
  </Layout>;
}
