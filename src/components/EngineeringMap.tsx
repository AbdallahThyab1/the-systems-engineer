import React from 'react';
import Link from '@docusaurus/Link';
import {tracks} from '../data/roadmap';

type Point = [number,number,number];
type Projected = {x:number; y:number; depth:number};
type Face = {pts:Point[]; color:string; opacity:number; line:number; layer:number; name:string};
export function project(point:Point, yaw:number):Projected {
  const [x,y,z]=point;
  const a=yaw*Math.PI/180, p=0.52;
  const u=x*Math.cos(a)+z*Math.sin(a), w=-x*Math.sin(a)+z*Math.cos(a);
  const v=y*Math.cos(p)-w*Math.sin(p), depth=y*Math.sin(p)+w*Math.cos(p);
  const s=.78*720/(720-depth);
  return {x:320+u*s,y:197-v*s,depth};
}
const square=(r:number,y:number):Point[]=>[[-r,y,-r],[r,y,-r],[r,y,r],[-r,y,r]];
const points=(p:Point[],yaw:number)=>p.map(v=>{const q=project(v,yaw);return `${q.x.toFixed(2)},${q.y.toFixed(2)}`;}).join(' ');
export function Scene({angle,active}:{angle:number;active:number}):React.JSX.Element {
  const faces:Face[]=[];
  const levels=tracks.map((t,i)=>({y:-116+i*46,r:108-i*4,t,i}));
  levels.forEach(({y,r,t,i})=>{
    const top=square(r,y), bottom=square(r,y-10);
    for(let j=0;j<4;j++) faces.push({pts:[top[j],top[(j+1)%4],bottom[(j+1)%4],bottom[j]],color:t.color,opacity:active===i?.27:.09,line:active===i?1.4:.7,layer:i,name:`side-${j}`});
    faces.push({pts:top,color:t.color,opacity:active===i?.22:.055,line:active===i?1.8:1,layer:i,name:'top'});
  });
  faces.sort((a,b)=>a.pts.reduce((s,p)=>s+project(p,angle).depth,0)/a.pts.length-b.pts.reduce((s,p)=>s+project(p,angle).depth,0)/b.pts.length);
  const lines=Array.from({length:9},(_,i)=>-160+40*i);
  const line=(a:Point,b:Point)=>{const p=project(a,angle),q=project(b,angle);return {x1:p.x,y1:p.y,x2:q.x,y2:q.y};};
  return <svg className="se-scene" viewBox="0 0 640 450" aria-hidden="true" focusable="false">
    <g stroke="#294050" strokeWidth=".75" opacity=".65">{lines.map(n=><g key={n}><line {...line([n,-150,-160],[n,-150,160])}/><line {...line([-160,-150,n],[160,-150,n])}/></g>)}</g>
    <polygon points={points(square(160,-150),angle)} fill="none" stroke="#446171" strokeDasharray="5 7"/>
    {square(108,-150).map((q,i)=><line key={i} {...line(q,[q[0],120,q[2]])} stroke="#567481" strokeWidth=".8" strokeDasharray="3 8" opacity=".65"/>)}
    {faces.map(f=><polygon key={`${f.layer}-${f.name}`} points={points(f.pts,angle)} fill={f.color} fillOpacity={f.opacity} stroke={f.color} strokeOpacity={f.layer===active?1:.55} strokeWidth={f.line} strokeLinejoin="round"/>)}
    {levels.map(({y,r,t,i})=><g key={i} opacity={i===active?1:.45}>
      <polygon points={points(square(r*.72,y+.5),angle)} fill="none" stroke={t.color} strokeWidth=".8" strokeDasharray="4 4"/>
      <polygon points={points(square(22,y+1),angle)} fill="#0c1822" stroke={t.color} strokeWidth="1.3"/>
      {[-1,1].map(s=><g key={s} stroke={t.color} strokeWidth="1"><polyline points={points([[s*22,y+1,0],[s*48,y+1,0],[s*48,y+1,s*39],[s*(r-13),y+1,s*39]],angle)} fill="none"/><polyline points={points([[0,y+1,s*22],[0,y+1,s*65],[s*40,y+1,s*65]],angle)} fill="none"/></g>)}
      {square(r-8,y+2).map((v,j)=>{const q=project(v,angle);return <circle key={j} cx={q.x} cy={q.y} r={i===active?3:1.9} fill={t.color}/>;})}
    </g>)}
    <g fill="#a1b6c7" fontFamily="monospace" fontSize="10" letterSpacing="1"><text x="22" y="428">FIG 01 / ENGINEERING STACK</text><text x="618" y="428" textAnchor="end">6 LAYERS · XYZ</text></g>
  </svg>;
}
type State={angle:number;active:number;playing:boolean;reduced:boolean};
export default class EngineeringMap extends React.Component<{compact?:boolean},State>{
  state:State={angle:33,active:0,playing:false,reduced:false};
  private timer:ReturnType<typeof setInterval>|undefined;
  private media:MediaQueryList|undefined;
  private onMedia=()=>{const reduced=Boolean(this.media?.matches);if(reduced)this.stop();this.setState({reduced});};
  componentDidMount(){this.media=window.matchMedia('(prefers-reduced-motion: reduce)');this.onMedia();this.media.addEventListener('change',this.onMedia);}
  componentWillUnmount(){if(this.timer!==undefined)clearInterval(this.timer);this.media?.removeEventListener('change',this.onMedia);}
  private stop=()=>{if(this.timer!==undefined)clearInterval(this.timer);this.timer=undefined;this.setState({playing:false});};
  private toggle=()=>{if(this.state.playing){this.stop();return;}if(this.state.reduced)return;this.setState({playing:true});this.timer=setInterval(()=>this.setState(s=>({angle:(s.angle+2)%360})),80);};
  private rotate=(delta:number)=>{this.stop();this.setState(s=>({angle:(s.angle+delta+360)%360}));};
  private reset=()=>{this.stop();this.setState({angle:33,active:0});};
  render(){const {active,angle,playing,reduced}=this.state;const t=tracks[active];const compact=this.props.compact;
    return <section className={`se-map ${compact?'se-map-compact':''}`} aria-label="Interactive engineering roadmap">
      <div className="se-map-head"><span className="se-kicker"><span className="se-signal"/> SYSTEMS ATLAS / 01</span><span className="se-mono se-muted">{String(active+1).padStart(2,'0')} / 06</span></div>
      <div className="se-visual"><Scene angle={angle} active={active}/></div>
      <div className="se-map-controls"><button type="button" className="se-small-button" onClick={()=>this.rotate(-30)} aria-label="Rotate left">−30°</button><label className="se-range"><span className="se-sr-only">Rotation angle</span><input type="range" min="0" max="359" value={angle} onChange={e=>{this.stop();this.setState({angle:Number(e.currentTarget.value)});}}/></label><button type="button" className="se-small-button" onClick={()=>this.rotate(30)} aria-label="Rotate right">+30°</button><button type="button" className="se-small-button" onClick={this.toggle} disabled={reduced&&!playing}>{playing?'Pause':'Rotate'}</button><button type="button" className="se-small-button" onClick={this.reset}>Reset</button></div>
      <div className="se-layer-select" aria-label="Select roadmap layer">{tracks.map((item,i)=><button type="button" key={item.id} className="se-layer" style={{'--layer':item.color} as React.CSSProperties} aria-pressed={active===i} onClick={()=>this.setState({active:i})} aria-label={item.title}>{item.id}</button>)}</div>
      <div className="se-map-detail" style={{'--layer':t.color} as React.CSSProperties} aria-live="polite"><div><span className="se-kicker">LAYER {t.id} / {t.state}</span><h3>{t.title}</h3>{!compact&&<p>{t.summary}</p>}</div>{!compact&&'path' in t&&<Link className="se-text-link" to={t.path}>Explore track →</Link>}</div>
    </section>;
  }
}
