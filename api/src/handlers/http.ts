import {randomUUID,timingSafeEqual} from "node:crypto"
import {ZodError} from "zod"
import {rules} from "../shared/evaluate"
export type Event={body?:string|null;rawPath:string;headers?:Record<string,string|undefined>;requestContext:{http:{method:string}};isBase64Encoded?:boolean}
export class Failure extends Error{constructor(readonly status:number){super()}}
export function capability(){
 const mode=process.env.AWS_SAM_LOCAL==="true"?"sam":process.env.AWS_LAMBDA_FUNCTION_NAME?"lambda":"local"
 const enabled=process.env.VOICE_ENABLED==="true"&&(mode==="local"||process.env.DEMO_CONFIGURED==="true"||(process.env.DEMO_CODE?.length??0)>=16)
 return {mode,rulesVersion:rules.version,speechInputAvailable:enabled,speechOutputAvailable:enabled}
}
export function endpoint(path:string,serve:(body:unknown)=>Promise<unknown>|unknown){
 return async(event:Event)=>{
 const id=randomUUID().slice(0,8),start=Date.now()
 let statusCode=200,body
 try{
 const health=path==="health"
 if(event.rawPath!=="/api/"+path||event.requestContext.http.method!==(health?"GET":"POST"))throw new Failure(400)
 const raw=event.body??""
 if(Buffer.byteLength(raw)>(path==="recognize"?214000:4096))throw new Failure(413)
 if(event.isBase64Encoded||health&&raw)throw new Failure(400)
 if(["speak","recognize"].includes(path)){
 const info=capability()
 if(!info.speechInputAvailable)throw new Failure(503)
 const code=process.env.DEMO_CODE
 if(info.mode!=="local"||code){
 const sent=Buffer.from(event.headers?.["x-demo-code"]??"")
 if(!code||sent.length!==Buffer.byteLength(code)||!timingSafeEqual(sent,Buffer.from(code)))throw new Failure(403)
 }
 }
 let input
 try{input=health?{}:JSON.parse(raw)}catch{throw new Failure(400)}
 body=await serve(input)
 }catch(e){
 statusCode=e instanceof Failure?e.status:e instanceof ZodError?400:/Throttl|LimitExceeded/.test((e as Error)?.name)?429:503
 body={error:statusCode}
 }
 console.info(JSON.stringify({id,route:path,ms:Date.now()-start,ok:statusCode===200}))
 return {statusCode,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-request-id":id},body:JSON.stringify(body)}
 }
}
