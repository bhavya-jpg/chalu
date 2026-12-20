import {useState,type ReactNode,useEffect} from 'react';
import {Menu,X,AudioLines} from 'lucide-react';
import {routes,type Navigate,type PageName} from '../routes';
import {motion} from 'motion/react';
export function Mark(){
 return <svg className="mark" viewBox="0 0 50 44" fill="none" aria-hidden>
 {Array.from({length:13},(_,i)=><path key={i} d="M25 2v8" stroke="currentColor" strokeWidth="3.2" transform={'rotate('+((i-6)*15)+' 25 25)'}/>)}
 <path d="M14 26a11 11 0 0122 0Z" fill="currentColor"/>
 <path d="M4 31h42M10 37h30" stroke="currentColor" strokeWidth="3.3"/>
 </svg>
}
export function RouteLink({to,go,children,className}:{to:PageName;go:Navigate;children?:ReactNode;className?:string}){
 return <a href={routes[to][0]} className={className} onClick={e=>{
 if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&e.button===0){e.preventDefault();go(to)}
 }}>{children??routes[to][1]}</a>
}
export function Brand({go}:{go:Navigate}){
 return <RouteLink to="home" go={go} className="brand"><Mark/>चालू</RouteLink>
}
export function Navigation({page,go,listen}:{page:PageName;go:Navigate;listen:ReactNode}){
 const [open,setOpen]=useState(false);
 useEffect(()=>{function close(e:KeyboardEvent){if(e.key==="Escape")setOpen(false)}
 window.addEventListener("keydown",close);return ()=>window.removeEventListener("keydown",close)},[])
 const visit:Navigate=to=>{setOpen(false);go(to)};
 return <header className={'mast '+(open?'expanded':'')}><div className="wrap bar">
 <Brand go={visit}/>
 <nav id="links" aria-label="मुख्य मेन्यू">
 {(['home','result','rights','winter','how','about'] as const).map(id=><RouteLink key={id} go={visit} to={id}>
 {routes[id][1]}{page===id&&<motion.i layoutId="nav-index"/>}
 </RouteLink>)}
 </nav>
 <div className="head-actions">{page==="home"?listen:<RouteLink className="primary" go={visit} to="consent"><AudioLines size={20}/> सहायक खोलें</RouteLink>}
 <button className="menu-toggle" aria-label={open?"मेन्यू बंद करें":"मेन्यू खोलें"} aria-expanded={open} aria-controls="links" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
 </div></div></header>
}
