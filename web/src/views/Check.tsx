import {questions, display, labels, answer, followup} from "@shared/copy";
import {fields,type Field,type Value,type Answers} from "@shared/types";
import {AnswerChoices} from "../components/AnswerChoices";
import {Check as Tick, Undo2, PencilLine, ListChecks} from "lucide-react";
import {motion,useReducedMotion} from "motion/react";
import type {ReactNode} from "react";
import {VoiceStage,type OrbState} from "../components/Orb";
export function Summary({a,edit}:{a:Answers;edit?:(f:Field)=>void}){
 const rows=fields.map(f=>{
 const v=answer(a,f); if(!v)return null;
 const row=<><span>{labels[f]}</span><strong>{display(f,v)}</strong></>;
 return edit?<button key={f} onClick={()=>edit(f)}>{row}<PencilLine size={18}/></button>:<div key={f}>{row}</div>
 });
 return edit?<section className="edit-list"><h1>जवाब बदलें</h1><p>जो जवाब बदलना है, उसे चुनें।</p>{rows}</section>:
 a.delhi?<details className="responses"><summary><ListChecks/> आपके जवाब</summary>{rows}</details>:null;
}
// Words arrive in reading order. The full sentence stays in the accessibility tree.
function Spoken({text,still}:{text:string;still:boolean}){
 if(still)return text;
 return <>{text.split(" ").map((w,i)=><motion.span key={i+w} initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.2,delay:Math.min(i*.035,.5)}}>{i?" ":""}{w}</motion.span>)}</>
}
export function Check({field,a,candidate,confirmText,pick,redo,mic,follow,edit,listen,state,level}:{
 field:Field;a:Answers;candidate?:Value;confirmText:string;pick:(v:Value)=>void;redo:()=>void;mic:ReactNode;follow:boolean;edit:boolean;listen:ReactNode;state:OrbState;level:number;
}){
 const q=questions[field],reduce=useReducedMotion();
 const last=edit?undefined:fields.slice(0,fields.indexOf(field)).reverse().find(f=>answer(a,f));
 const text=candidate?confirmText:follow?followup:q.title;
 return <section className="workspace check" data-field={field}>
 <VoiceStage state={state} level={level}>{!candidate&&mic}</VoiceStage>
 <div className="work-body">
 <div className="between"><b className="step">{edit?"जवाब बदलें · ":""}चरण {q.group} / 6</b>{listen}</div>
 <div className="progress" role="progressbar" aria-label="जाँच" aria-valuemin={1} aria-valuemax={6} aria-valuenow={q.group}>
 {[1,2,3,4,5,6].map(n=><i key={n}><motion.span animate={{scaleX:n<=q.group?1:0}} transition={{duration:reduce?0:.32}} /></i>)}
 </div>
 <motion.div key={field+String(candidate)+follow} initial={reduce?false:{y:6,opacity:.68}} animate={{opacity:1,y:0}} transition={{duration:.18}}>
 {last&&!follow&&!candidate&&<div className="turn"><span>{labels[last]}</span><b><Tick size={17}/>{display(last,answer(a,last)!)}</b></div>}
 {(candidate||follow)&&<div className="turn"><span>आपका जवाब</span><b>{candidate?display(field,candidate):"कार्ड बनने का साल"}</b></div>}
 <h1 data-spoken-text><Spoken text={text} still={!!reduce}/></h1>
 {candidate?<div className="options confirmation">
 <button className="primary" onClick={()=>pick(candidate)}>सही है<Tick/></button>
 <button onClick={redo}>बदलें<Undo2/></button>
 </div>:<>
 {q.hint&&!follow&&<p>{q.hint}</p>}
 <AnswerChoices field={field} pick={pick} current={answer(a,field)}/>
 </>}
 </motion.div>
 <Summary a={a}/>
 </div></section>
}
