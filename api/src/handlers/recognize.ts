import {z} from "zod"
import {fields} from "../shared/types"
import {parseAnswer} from "../shared/parse"
import {transcribe} from "../aws/transcribe"
import {endpoint,Failure} from "./http"
const schema=z.strictObject({field:z.enum(fields),pcmBase64:z.base64(),sampleRateHz:z.literal(16000),language:z.literal("hi-IN")})
export const handler=endpoint("recognize",async input=>{
 const {field,pcmBase64}=schema.parse(input)
 const pcm=Buffer.from(pcmBase64,"base64")
 try{
 if(pcm.length>160000)throw new Failure(413)
 if(pcm.length<6400||pcm.length%2)throw new Failure(400)
 let active=0
 for(let i=0;i<pcm.length;i+=2)if(Math.abs(pcm.readInt16LE(i))>160)active++
 if(active<160)return {kind:"retry"}
 return parseAnswer(field,await transcribe(pcm))
 }finally{pcm.fill(0)}
})
