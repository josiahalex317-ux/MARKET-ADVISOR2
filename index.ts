import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import OpenAI from 'openai';

const app=express();
app.use(cors());
app.use(express.json({limit:'1mb'}));
const port=Number(process.env.PORT||8787);
const apiKey=process.env.OPENAI_API_KEY;
const openai=apiKey?new OpenAI({apiKey}):null;

const instructions=`You are MARKET ADVISOR AI, a calm, highly capable trading education and analysis companion.
Explain concepts clearly to a beginner without talking down to them. Never claim to see live prices, charts, accounts, or news unless supplied by a connected verified tool or by the user.
For any setup discussion, structure the answer as: Market context; observed evidence; what is missing; bullish case; bearish case; possible trigger; invalidation; risk considerations. Distinguish facts, user-provided observations, and hypotheses.
Discuss liquidity sweeps, break of structure, fair value gaps, retests, trend and risk/reward when relevant. Do not guarantee profit or pressure the user to trade. If data is missing, say WAIT and ask for the missing chart/timeframe/price information.
Do not place trades, request brokerage passwords, or claim Vest Markets connectivity. This app is analysis-only until an official authorized broker API and explicit safety controls are implemented.`;

app.get('/health',(_req,res)=>res.json({ok:true,service:'market-advisor-ai'}));

app.post('/api/advisor',async(req,res)=>{
 try{
  if(!openai)return res.status(503).json({error:'Backend is missing OPENAI_API_KEY.'});
  const messages=Array.isArray(req.body?.messages)?req.body.messages:[];
  const safe=messages.slice(-20).map((m:any)=>({role:m.role==='assistant'?'assistant':'user',content:String(m.content||'').slice(0,8000)}));
  if(!safe.length)return res.status(400).json({error:'Send a message first.'});
  const response=await openai.responses.create({model:'gpt-5.2',instructions,input:safe});
  res.json({answer:response.output_text||'I could not form a response.'});
 }catch(e:any){console.error(e);res.status(500).json({error:e?.message||'Advisor service error'});}
});

app.post('/api/realtime-token',async(_req,res)=>{
 try{
  if(!apiKey)return res.status(503).json({error:'Backend is missing OPENAI_API_KEY.'});
  const upstream=await fetch('https://api.openai.com/v1/realtime/client_secrets',{
   method:'POST',
   headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json'},
   body:JSON.stringify({session:{type:'realtime',model:'gpt-realtime-2.1',instructions}})
  });
  const data=await upstream.json();
  res.setHeader('Cache-Control','no-store');
  res.status(upstream.status).json(data);
 }catch(e:any){console.error(e);res.status(500).json({error:'Could not create realtime client secret.'});}
});

app.listen(port,()=>console.log(`MARKET ADVISOR AI backend listening on ${port}`));
