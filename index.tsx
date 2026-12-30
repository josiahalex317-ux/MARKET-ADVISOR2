import React, {useState} from 'react';
import {View, Text, ScrollView, Pressable, TextInput, KeyboardAvoidingView, Platform, ActivityIndicator} from 'react-native';
import * as Speech from 'expo-speech';

const API = process.env.EXPO_PUBLIC_API_URL || '';
const C = {bg:'#070B13', panel:'#101827', line:'#243247', white:'#F4F7FB', muted:'#91A0B5', cyan:'#63D9E8', green:'#54D6A0', amber:'#F4C46A'};
type Msg={role:'user'|'assistant';content:string};
export default function Home(){
 const [tab,setTab]=useState('Advisor');
 const [text,setText]=useState('');
 const [busy,setBusy]=useState(false);
 const [messages,setMessages]=useState<Msg[]>([{role:'assistant',content:"I'm online. Tell me what market you're watching, or ask me to explain a setup. I will separate confirmed data from assumptions."}]);
 async function send(value=text){
  const q=value.trim(); if(!q||busy)return;
  setText(''); setMessages(m=>[...m,{role:'user',content:q}]); setBusy(true);
  try{
   if(!API) throw new Error('Set EXPO_PUBLIC_API_URL in mobile/.env first.');
   const r=await fetch(`${API}/api/advisor`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[...messages,{role:'user',content:q}]})});
   const data=await r.json(); if(!r.ok) throw new Error(data.error||'Advisor request failed');
   const answer=data.answer||'I could not produce an answer.';
   setMessages(m=>[...m,{role:'assistant',content:answer}]);
  }catch(e:any){setMessages(m=>[...m,{role:'assistant',content:`Connection issue: ${e.message}`}]);}
  finally{setBusy(false);}
 }
 const Card=({title,children}:any)=><View style={{backgroundColor:C.panel,borderColor:C.line,borderWidth:1,borderRadius:18,padding:16,marginBottom:12}}><Text style={{color:C.white,fontSize:15,fontWeight:'700',marginBottom:10}}>{title}</Text>{children}</View>;
 const nav=['Advisor','Markets','Setups','Journal'];
 return <KeyboardAvoidingView style={{flex:1,backgroundColor:C.bg}} behavior={Platform.OS==='ios'?'padding':undefined}>
  <View style={{paddingTop:58,paddingHorizontal:20,paddingBottom:12,flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>
   <View><Text style={{color:C.cyan,fontSize:11,fontWeight:'800',letterSpacing:2}}>MARKET ADVISOR</Text><Text style={{color:C.white,fontSize:25,fontWeight:'800'}}>AI <Text style={{color:C.green}}>●</Text></Text></View>
   <View style={{borderWidth:1,borderColor:C.line,borderRadius:20,paddingVertical:7,paddingHorizontal:11}}><Text style={{color:C.green,fontSize:11,fontWeight:'700'}}>● SYSTEM READY</Text></View>
  </View>
  <View style={{flexDirection:'row',paddingHorizontal:14,marginBottom:10}}>
   {nav.map(n=><Pressable key={n} onPress={()=>setTab(n)} style={{flex:1,paddingVertical:11,borderBottomWidth:tab===n?2:0,borderColor:C.cyan}}><Text style={{textAlign:'center',color:tab===n?C.cyan:C.muted,fontSize:12,fontWeight:'700'}}>{n}</Text></Pressable>)}
  </View>
  <ScrollView contentContainerStyle={{padding:16,paddingBottom:24}}>
   {tab==='Advisor'&&<>
    <Card title="Your AI trading partner"><Text style={{color:C.muted,lineHeight:21}}>Ask questions in plain language. I can explain liquidity, structure, FVGs, entries, risk and what would invalidate an idea.</Text><Text style={{color:C.amber,fontSize:11,marginTop:9}}>Market quotes are not connected yet. Do not assume prices are live.</Text></Card>
    <Card title="Conversation">
     {messages.map((m,i)=><View key={i} style={{alignSelf:m.role==='user'?'flex-end':'stretch',backgroundColor:m.role==='user'?'#173447':'#0B1220',borderRadius:14,padding:12,marginBottom:9,maxWidth:'96%'}}><Text style={{color:m.role==='user'?C.cyan:C.green,fontSize:10,fontWeight:'800',marginBottom:5}}>{m.role==='user'?'YOU':'ADVISOR'}</Text><Text style={{color:C.white,lineHeight:21}}>{m.content}</Text>{m.role==='assistant'&&<Pressable onPress={()=>Speech.speak(m.content,{rate:0.96})} style={{marginTop:10}}><Text style={{color:C.cyan,fontSize:12}}>▶ Speak response</Text></Pressable>}</View>)}
     {busy&&<ActivityIndicator color={C.cyan}/>}
     <TextInput value={text} onChangeText={setText} placeholder="Ask about BTC, a setup, risk..." placeholderTextColor="#6F7E92" multiline style={{color:C.white,backgroundColor:'#080E18',borderColor:C.line,borderWidth:1,borderRadius:13,padding:13,minHeight:48,marginTop:8}}/>
     <Pressable onPress={()=>send()} style={{backgroundColor:C.cyan,padding:14,borderRadius:13,alignItems:'center',marginTop:9}}><Text style={{color:'#061018',fontWeight:'900'}}>SEND TO ADVISOR</Text></Pressable>
    </Card>
   </>}
   {tab==='Markets'&&<><Card title="Watchlist"><Text style={{color:C.muted}}>Connect a market-data provider to populate verified quotes.</Text>{['BTC / USD','ETH / USD','S&P 500','EUR / USD','GOLD'].map(x=><View key={x} style={{paddingVertical:13,borderBottomColor:C.line,borderBottomWidth:1,flexDirection:'row',justifyContent:'space-between'}}><Text style={{color:C.white,fontWeight:'700'}}>{x}</Text><Text style={{color:C.amber}}>Waiting for live feed</Text></View>)}</Card><Card title="Data integrity"><Text style={{color:C.muted,lineHeight:21}}>Every quote should show its provider and timestamp. Until a feed is configured, this app intentionally does not invent prices.</Text></Card></>}
   {tab==='Setups'&&<><Card title="Setup checklist"><Text style={{color:C.muted,lineHeight:22}}>1. Identify a meaningful prior high or low.{"\n"}2. Wait for a sweep and candle close back through the level.{"\n"}3. Look for a confirmed break of structure.{"\n"}4. Mark the fair value gap.{"\n"}5. Wait for a retest and assess invalidation.{"\n"}6. Calculate position risk before considering entry.</Text></Card><Card title="Current status"><Text style={{color:C.amber,fontWeight:'700'}}>WAITING — no verified market feed or chart input</Text><Text style={{color:C.muted,marginTop:7}}>This is a checklist, not an active signal.</Text></Card></>}
   {tab==='Journal'&&<><Card title="Trade journal"><Text style={{color:C.muted,lineHeight:21}}>Journal storage is not connected yet. The next milestone adds secure sign-in and cloud persistence so your notes follow you across devices.</Text></Card><Card title="Broker connection"><Text style={{color:C.amber,fontWeight:'700'}}>Vest Markets: not connected</Text><Text style={{color:C.muted,marginTop:7,lineHeight:21}}>Live trading remains disabled until an official, authorized API integration is verified. Never enter your brokerage password into this app.</Text></Card></>}
   <Text style={{color:'#65748A',fontSize:10,textAlign:'center',marginTop:8}}>AI analysis is fallible. Verify market data and every trade independently.</Text>
  </ScrollView>
 </KeyboardAvoidingView>;
}
