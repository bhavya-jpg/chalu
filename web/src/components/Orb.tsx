import { useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import type { Phase } from "./MicButton";

const states={
 idle:"जवाब का इंतज़ार", listening:"सुन रहा हूँ", processing:"कृपया रुकें",
 speaking:"बोल रहा हूँ", confirmation:"जवाब की पुष्टि करें", error:"फिर कोशिश करें",
 ready:"शुरू करने के लिए तैयार",touch:"बटन से जवाब दें"
};
export type OrbState=keyof typeof states;
export function orbState(phase:Phase,error:boolean,confirmation:boolean,voice:boolean):OrbState{
 if(error)return "error";
 if(phase==="record")return "listening";
 if(phase==="play")return "speaking";
 if(phase!=="idle")return "processing";
 return confirmation?"confirmation":voice?"idle":"touch";
}

// Fine contour lines move as one surface. Only recording uses microphone energy.
export function Orb({state,level=0}:{state:OrbState;level?:number}){
 const canvas=useRef<HTMLCanvasElement>(null);
 const amplitude=useRef(0);
 const reduce=useReducedMotion();
 amplitude.current=level;
 useEffect(()=>{
  const el=canvas.current, ctx=el?.getContext("2d");
  if(!el||!ctx)return;
  const size=Math.min(800,Math.round((el.clientWidth||280)*Math.min(devicePixelRatio,2)));
  el.width=el.height=size;
  ctx.setTransform(size/400,0,0,size/400,size/2,size/2);
  const listening=state==="listening",speaking=state==="speaking";
  const warm=state==="error"||state==="processing";
  const colors=state==="error"?["#f9a580","#ed7357","#fcdb92"]:warm||speaking?["#ffd286","#eaa445","#d9f1bc"]:["#acedd0","#40bc99","#ffcd75"];
  const stroke=ctx.createLinearGradient(-116,-128,88,152);
  stroke.addColorStop(0,colors[0]); stroke.addColorStop(.45,colors[1]);stroke.addColorStop(1,colors[2]);
  const light=ctx.createRadialGradient(-44,-58,8,0,0,158);
  light.addColorStop(0,colors[0]+"35");light.addColorStop(.72,colors[1]+"18");light.addColorStop(1,colors[1]+"00");
  let frame=0,last=-1000,energy=0,visible=true;
  const tau=Math.PI*2;
  function draw(now:number){
   if(!ctx||!visible||document.hidden)return;
   if(!reduce)frame=requestAnimationFrame(draw);
   if(now-last<(listening||speaking?32:48))return;
   last=now;
   const t=reduce?0:now*.001*(state==="processing"?2.5:speaking?1.55:.65);
   energy+=((listening?Math.min(1,amplitude.current*1.9):0)-energy)*.42;
   const wave=reduce?0:listening?energy:speaking?.46+.32*Math.sin(5*t):.08;
   ctx.clearRect(-200,-200,400,400);
   ctx.fillStyle=light;ctx.fillRect(-200,-200,400,400);
   ctx.strokeStyle=stroke;
   ctx.lineWidth=1;
   for(let k=0;k<58;k++){
    const f=k/57, tilt=f*2.5+t*.34, offset=15*Math.sin(t*1.2+f*5);
    ctx.globalAlpha=.32+.46*f;
    ctx.beginPath();
    for(let i=0;i<=112;i++){
     const a=tau*i/112;
     const radius=133+offset+Math.sin(a*3+t+f*5)*(8+wave*14)+Math.cos(a*2-t+f*3)*12+wave*(13+10*Math.sin(a*6+t*3+f*4));
     const x=Math.cos(a)*radius,y=Math.sin(a)*radius*(.24+.72*Math.pow(Math.cos(f*Math.PI),2));
     ctx.lineTo(x*Math.cos(tilt)-y*Math.sin(tilt),x*Math.sin(tilt)+y*Math.cos(tilt));
    }
    ctx.closePath();ctx.stroke();
   }
   ctx.globalAlpha=.68;ctx.fillStyle=stroke;
   for(let i=0;i<96;i++){
    const a=tau*i/96+t*.08,r=187+Math.sin(5*a+t)*4*wave;
    ctx.beginPath();ctx.arc(Math.cos(a)*r,Math.sin(a)*r,i%8===0?1.75:.8,0,tau);ctx.fill();
   }
  }
  function refresh(){
   cancelAnimationFrame(frame);last=-1000;
   if(visible&&!document.hidden)draw(performance.now());
  }
  const watcher=new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()});
  watcher.observe(el);document.addEventListener("visibilitychange",refresh);refresh();
  return ()=>{watcher.disconnect();cancelAnimationFrame(frame);document.removeEventListener("visibilitychange",refresh)};
 },[state,reduce]);
 return <canvas className="orb" ref={canvas} aria-hidden="true" />;
}
export function VoiceStage({state,level,children}:{state:OrbState;level?:number;children?:ReactNode}){
 return <div className="stage" data-voice-state={state}>
 <div className="stage-label" aria-live="polite"><i/>{states[state]}</div>
 <Orb state={state} level={level}/>
 {children&&<div className="stage-controls">{children}</div>}
 </div>
}
