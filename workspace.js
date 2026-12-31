import { download } from './utils';
const $=id=>document.getElementById(id);
const stateNames={ready:'Your workspace is ready.',listening:'Listening for your next turn.',thinking:'Preparing a reply…',speaking:'Reading the reply aloud.'};
function state(s){
  $('stage').dataset.state=s;$('stateLabel').textContent=s[0].toUpperCase()+s.slice(1);
  $('stateHint').textContent=stateNames[s];
  document.querySelectorAll('.states button').forEach(b=>b.classList.toggle('selected',b.dataset.state===s));
  window.dispatchEvent(new CustomEvent('kryptone:state',{detail:s}));
}
let settings=null,working=false,live=false,voiceOnce=false,voiceReplyOnce=false,recognizer=null,recognizing=false,utterance=null,speechDone=null,controller=null,attachment=null;
let notes=[],tasks=[],reminders=[],history=[];
try{
  notes=JSON.parse(localStorage.getItem('kt-notes')||'[]');
  tasks=JSON.parse(localStorage.getItem('kt-tasks')||'[]').map(t=>typeof t==='string'?{text:t,done:false}:t);
  reminders=JSON.parse(localStorage.getItem('kt-reminders')||'[]');
}catch{}
function save(){
  try{for(const [k,v] of Object.entries({notes,tasks,reminders}))localStorage.setItem('kt-'+k,JSON.stringify(v));}catch{}
}
function message(role,text){
  if(role==='assistant')window.dispatchEvent(new CustomEvent('kryptone:reply',{detail:text}));
  const box=document.createElement('div');box.className='msg '+role;
  const who=document.createElement('span');who.className='who';who.textContent=role==='user'?'You':'Kryptone';
  const content=document.createElement('span');content.textContent=text;box.append(who,content);
  $('messages').append(box);$('messages').scrollTop=$('messages').scrollHeight;return {box,content};
}
window.addEventListener('kryptone:daily-brief',async()=>{
  const brief=await local('Morning brief');if(brief)message('assistant','Daily brief\n'+brief.text);
});
function welcome(){
  message('assistant','Hello. Ask a question or try a command. Connect a model for open-ended answers.');
  const group=document.createElement('div');group.className='suggestions';
  for(const q of ['What time is it?','Show tasks','Remind me in 5 minutes to take a break']){
    const b=document.createElement('button');b.textContent=q+'  ↗';b.onclick=()=>send(q);group.append(b);
  }
  $('messages').append(group);
}
function page(name){
  document.querySelectorAll('.nav').forEach(n=>n.classList.toggle('active',n.dataset.page===name));
  document.querySelectorAll('.page').forEach(p=>p.hidden=p.id!==name);
  $('pageTitle').textContent={assistant:'Assistant',organizer:'Organizer',models:'Model hub',studio:'3D Studio',day:'Daily desk',taskstudio:'Task Studio',voice:'Voice Assistant',compare:'Compare assistants',library:'Setup guide'}[name];
  window.dispatchEvent(new CustomEvent('kryptone:page',{detail:name}));
  if(name==='organizer')renderBoard();
}
document.querySelectorAll('.nav').forEach(b=>b.onclick=()=>page(b.dataset.page));
document.querySelectorAll('.states button').forEach(b=>b.onclick=()=>{if(!working&&!live&&!utterance)state(b.dataset.state);});
function row(parent,text,actions,done=false){
  const item=document.createElement('div');item.className='board-row'+(done?' done':'');
  const label=document.createElement('span');label.textContent=text;item.append(label);
  for(const [title,fn] of actions){const b=document.createElement('button');b.className='outline';b.textContent=title;b.onclick=fn;item.append(b);}
  parent.append(item);return item;
}
function renderBoard(){
  for(const id of ['taskBoard','reminderBoard','noteBoard'])$(id).replaceChildren();
  if(!tasks.length)row($('taskBoard'),'No tasks yet.',[]);
  tasks.forEach((t,i)=>{
    const item=row($('taskBoard'),t.text,[['Remove',()=>{tasks.splice(i,1);save();renderBoard();}]],t.done);
    const check=document.createElement('input');check.type='checkbox';check.checked=!!t.done;check.setAttribute('aria-label','Complete '+t.text);
    check.onchange=()=>{t.done=check.checked;save();renderBoard();};item.prepend(check);
  });
  if(!reminders.length)row($('reminderBoard'),'No reminders scheduled.',[]);
  reminders.slice().sort((a,b)=>a.at-b.at).forEach(r=>row($('reminderBoard'),r.text+' · '+new Date(r.at).toLocaleString(),
    [['Cancel',()=>{reminders=reminders.filter(x=>x!==r);save();renderBoard();}]]));
  const query=$('noteSearch').value.trim().toLowerCase(),found=notes.map((text,i)=>({text,i})).filter(n=>n.text.toLowerCase().includes(query));
  if(!found.length)row($('noteBoard'),query?'No matching notes.':'No notes yet.',[]);
  found.forEach(n=>row($('noteBoard'),n.text,[['Remove',()=>{notes.splice(n.i,1);save();renderBoard();}]]));
}
$('taskForm').onsubmit=e=>{e.preventDefault();const text=$('taskInput').value.trim();if(!text)return;tasks.push({text,done:false});$('taskInput').value='';save();renderBoard();};
$('noteForm').onsubmit=e=>{e.preventDefault();const text=$('noteInput').value.trim();if(!text)return;notes.push(text);$('noteInput').value='';save();renderBoard();};
$('noteSearch').oninput=renderBoard;
$('reminderForm').onsubmit=e=>{
  e.preventDefault();const text=$('reminderInput').value.trim(),at=new Date($('reminderAt').value).getTime();
  if(!text||!Number.isFinite(at)||at<=Date.now()){$('reminderAt').setCustomValidity('Choose a future date and time.');$('reminderAt').reportValidity();return;}
  reminders.push({text,at});$('reminderInput').value='';$('reminderAt').value='';save();renderBoard();
};
$('reminderAt').oninput=()=>$('reminderAt').setCustomValidity('');
async function local(q){
  const t=q.trim();let m;
  if(/^(morning brief|my day|today.?s brief)[.!]?$/i.test(t)){
    const events=(window.kryptoneDayEvents?.()||[]).map(e=>e.title);
    return {text:new Date().toLocaleDateString(undefined,{dateStyle:'full'})+'\nTasks: '+(tasks.filter(x=>!x.done).map(x=>x.text).join(', ')||'none')+'\nCalendar: '+(events.join(', ')||'no imported events today')};
  }
  if(/^(what time is it|time)[?.!]*$/i.test(t))return {text:'The time is '+new Date().toLocaleTimeString()+'.'};
  if(/^(what (day|date) is it|date)[?.!]*$/i.test(t))return {text:new Date().toLocaleDateString(undefined,{dateStyle:'full'})};
  if((m=t.match(/^search (?:my )?notes (?:for )?(.+)$/i))){
    const found=notes.filter(n=>n.toLowerCase().includes(m[1].toLowerCase()));return {text:found.join('\n')||'No matching notes.'};
  }
  if((m=t.match(/^(?:note|remember)\s+(.+)/i))){notes.push(m[1]);save();renderBoard();return {text:'Saved note: '+m[1]};}
  if(/^(show|list) (my )?notes[?.!]*$/i.test(t))return {text:notes.map((n,i)=>(i+1)+'. '+n).join('\n')||'No notes yet.'};
  if((m=t.match(/^(?:task|add task)\s+(.+)/i))){tasks.push({text:m[1],done:false});save();renderBoard();return {text:'Added task: '+m[1]};}
  if((m=t.match(/^(?:complete|finish|check off) (?:task )?(\d+)[.!]?$/i))){
    const task=tasks[Number(m[1])-1];if(!task)return {text:'Task number not found. Try Show tasks.'};task.done=true;save();renderBoard();return {text:'Completed: '+task.text};
  }
  if(/^(show|list) (my )?tasks[?.!]*$/i.test(t))return {text:tasks.map((n,i)=>(i+1)+'. '+(n.done?'[Done] ':'')+n.text).join('\n')||'No tasks yet.'};
  if((m=t.match(/^remind me in (\d{1,4})\s*(seconds?|minutes?|hours?|days?)\s+to\s+(.+)$/i))){
    const seconds=Number(m[1])*({s:1,m:60,h:3600,d:86400}[m[2][0].toLowerCase()]);
    if(seconds<1||seconds>2592000)return {text:'Choose a reminder between 1 second and 30 days.'};
    reminders.push({text:m[3],at:Date.now()+seconds*1000});save();renderBoard();return {text:'Reminder set: '+m[3]+' in '+m[1]+' '+m[2]+'.'};
  }
  if(/^(show|list) (my )?reminders[?.!]*$/i.test(t))return {text:reminders.map((r,i)=>(i+1)+'. '+r.text+' · '+new Date(r.at).toLocaleString()).join('\n')||'No reminders scheduled.'};
  if((m=t.match(/^cancel reminder (\d+)[.!]?$/i))){
    const i=Number(m[1])-1;if(!reminders[i])return {text:'Reminder number not found.'};const [r]=reminders.splice(i,1);save();renderBoard();return {text:'Cancelled reminder: '+r.text};
  }
  if((m=t.match(/^search (?:the )?web for\s+(.+)/i))){
    if(!await window.kryptoneInternet.ask('Web search shares your query with Google when you open the results.'))return {text:'Internet request cancelled.'};
    return {text:'Open search results for: '+m[1],link:'https://www.google.com/search?q='+encodeURIComponent(m[1])};
  }
  if((m=t.match(/^weather (?:in|for)\s+(.+?)[?.!]?$/i))){
    if(!await window.kryptoneInternet.ask('Weather sends the city to Open-Meteo.'))return {text:'Internet request cancelled.'};
    try{
      const geo=await fetch('https://geocoding-api.open-meteo.com/v1/search?'+new URLSearchParams({name:m[1],count:'1'}));
      if(!geo.ok)throw Error();const place=(await geo.json()).results?.[0];if(!place)return {text:'No matching city found.'};
      const forecast=await fetch('https://api.open-meteo.com/v1/forecast?'+new URLSearchParams({latitude:place.latitude,longitude:place.longitude,current:'temperature_2m,relative_humidity_2m,wind_speed_10m'}));
      if(!forecast.ok)throw Error();const c=(await forecast.json()).current;
      return {text:place.name+', '+(place.country||'')+': '+c.temperature_2m+'°C, humidity '+c.relative_humidity_2m+'%, wind '+c.wind_speed_10m+' km/h. Source: Open-Meteo.'};
    }catch{return {text:'Weather is unavailable. Check your internet connection and try again.'};}
  }
  return null;
}
function cancelSpeech(){
  if(speechDone){const finish=speechDone;speechDone=null;finish();}
  if('speechSynthesis' in window)window.speechSynthesis.cancel();utterance=null;
}
function speak(text){
  if(!('speechSynthesis' in window))return Promise.resolve();
  return new Promise(resolve=>{
    const u=new SpeechSynthesisUtterance(text);utterance=u;
    const finish=()=>{if(utterance===u){utterance=null;speechDone=null;state(live?'listening':'ready');}resolve();};
    speechDone=finish;u.onend=u.onerror=finish;state('speaking');window.speechSynthesis.speak(u);
  });
}
function listen(){
  if((!live&&!voiceOnce)||working||utterance||recognizing)return;
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!Recognition){disableLive();message('assistant','Speech recognition is unavailable in this browser.');return;}
  const rec=new Recognition();recognizer=rec;rec.lang=window.kryptoneVoiceLanguage||navigator.language||'en-US';rec.continuous=false;rec.interimResults=false;
  rec.onstart=()=>{if(rec===recognizer){recognizing=true;state('listening');}};
  rec.onresult=e=>{if(rec===recognizer){const text=e.results[0][0].transcript;voiceReplyOnce=voiceOnce;voiceOnce=false;window.dispatchEvent(new CustomEvent('kryptone:heard',{detail:text}));send(text);}};
  rec.onerror=e=>{if(rec===recognizer&&['not-allowed','service-not-allowed','audio-capture'].includes(e.error)){disableLive();const text='Microphone unavailable. Check browser microphone permission.';window.dispatchEvent(new CustomEvent('kryptone:voice-error',{detail:text}));message('assistant',text);}};
  rec.onend=()=>{if(rec===recognizer){recognizing=false;recognizer=null;if(voiceOnce){voiceOnce=false;state('ready');window.dispatchEvent(new Event('kryptone:voice-mode'));}if(live&&!working&&!utterance)setTimeout(listen,300);}};
  try{rec.start();recognizing=true;}catch{recognizing=false;recognizer=null;disableLive();message('assistant','Could not start speech recognition.');}
}
function stopListening(){const rec=recognizer;recognizer=null;recognizing=false;if(rec){try{rec.abort();}catch{}}}
function disableLive(){
  live=false;voiceOnce=false;$('live').classList.remove('on');$('live').textContent='◉ Live voice';stopListening();cancelSpeech();if(!working)state('ready');window.dispatchEvent(new Event('kryptone:voice-mode'));
}
async function startWebVoice(mode){
  if(working||live||voiceOnce)throw Error('Stop the current voice session first.');
  if(!window.SpeechRecognition&&!window.webkitSpeechRecognition)throw Error('Speech recognition is unavailable in this browser.');
  if(!await window.kryptoneInternet.ask('Browser speech recognition may send microphone audio to your browser provider.'))return;
  live=mode==='live';voiceOnce=mode==='once';
  if(live){$('live').classList.add('on');$('live').textContent='◉ Live on';}
  window.dispatchEvent(new Event('kryptone:voice-mode'));listen();
}
$('live').onclick=async()=>{if(live){disableLive();return;}try{await startWebVoice('live');}catch(e){message('assistant',e.message);}};
window.kryptoneVoiceSnapshot=()=>({mode:voiceOnce?'once':live?'live':'off',state:document.getElementById('stage').dataset.state});
window.kryptoneVoiceControl=async mode=>{
  if(mode==='stop'||mode==='off'){disableLive();return;}
  if(mode==='finish'){if(voiceOnce&&recognizer){try{recognizer.stop();}catch{disableLive();}}return;}
  if(mode==='once'||mode==='live')return startWebVoice(mode);
  throw Error('This mode is unavailable in the browser.');
};
$('stop').onclick=()=>{cancelSpeech();if(!working)state(live?'listening':'ready');if(live)listen();};
$('stopReply').onclick=()=>controller?.abort();
async function modelReply(messages,onText,signal){
  const endpoint=new URL(settings.url);
  if(!['localhost','127.0.0.1','[::1]'].includes(endpoint.hostname)&&!await window.kryptoneInternet.ask('This sends your conversation and attachments to '+endpoint.hostname+'.'))throw Error('Internet request cancelled.');
  const headers={'Content-Type':'application/json'};if(settings.key)headers.Authorization='Bearer '+settings.key;
  const response=await fetch(settings.url+'/chat/completions',{method:'POST',headers,signal,
    body:JSON.stringify({model:settings.model,messages,stream:true})});
  if(!response.ok)throw Error('Model endpoint returned '+response.status+'.');
  if(!(response.headers.get('content-type')||'').includes('text/event-stream')){
    const data=await response.json();const text=data.choices?.[0]?.message?.content||'';onText(text);return;
  }
  if(!response.body)throw Error('Streaming is unavailable in this browser.');
  const reader=response.body.getReader(),decoder=new TextDecoder();let buffer='';
  function line(value){
    if(!value.startsWith('data:'))return false;
    const data=value.slice(5).trim();if(data==='[DONE]')return true;if(!data)return false;
    const item=JSON.parse(data);if(item.error)throw Error(item.error.message||'Model stream failed.');
    const token=item.choices?.[0]?.delta?.content||'';if(token)onText(token);return false;
  }
  while(true){
    const {value,done}=await reader.read();buffer+=decoder.decode(value||new Uint8Array(),{stream:!done});
    const lines=buffer.split('\n');buffer=lines.pop();
    for(const part of lines)if(line(part.trimEnd())){await reader.cancel();return;}
    if(done){if(buffer)line(buffer.trimEnd());return;}
  }
}
async function send(raw){
  const q=String(raw).trim();if(!q||working)return;
  if(!attachment&&/^(?:(show|open|read) (the )?(news|daily desk|compare assistants)|compare assistants)[.!]?$/i.test(q)){
    const compare=/compare assistants/i.test(q);page(compare?'compare':'day');
    if(!compare&&/news/i.test(q))document.querySelector('[data-day-news]')?.click();return;
  }
  working=true;stopListening();cancelSpeech();$('input').value='';$('sendButton').disabled=true;
  const file=attachment;attachment=null;renderAttachment();
  message('user',q+(file?'\n[Attached: '+file.name+']':''));history.push({role:'user',content:q});
  state('thinking');let reply='',link=null,draft=null;
  try{
    const result=file?null:await local(q);
    if(result){reply=result.text;link=result.link;}
    else if(!settings)reply='Connect a model in Model settings for AI answers. Local commands include notes, tasks, reminders, time and web search.';
    else{
      draft=message('assistant','');controller=new AbortController();$('stopReply').hidden=false;
      const messages=history.slice(-24).map(m=>({...m}));
      if(file)messages[messages.length-1].content+='\n\nAttached file '+file.name+':\n'+file.text;
      await modelReply([{role:'system',content:'You are Kryptone, a helpful concise assistant.'},...messages],token=>{
        reply+=token;draft.content.textContent=reply;$('messages').scrollTop=$('messages').scrollHeight;
      },controller.signal);
      if(!reply)reply='The model returned no text.';
    }
  }catch(e){
    if(e.name==='AbortError')reply=reply||'Reply stopped.';
    else reply=(reply?reply+'\n':'')+'Could not complete the model reply. '+e.message;
  }finally{controller=null;$('stopReply').hidden=true;$('sendButton').disabled=false;working=false;}
  const out=draft||message('assistant','');out.content.textContent=reply;
  window.dispatchEvent(new CustomEvent('kryptone:reply',{detail:reply}));
  if(link){const a=document.createElement('a');a.href=link;a.target='_blank';a.rel='noopener';a.textContent='Open search ↗';out.box.append(document.createElement('br'),a);}
  history.push({role:'assistant',content:reply});if(history.length>80)history=history.slice(-80);
  state('ready');if(live||$('read').checked||voiceReplyOnce)await speak(reply);voiceReplyOnce=false;if(live)listen();
}
$('compose').onsubmit=e=>{e.preventDefault();send($('input').value);};
$('clear').onclick=()=>{if(working)return;cancelSpeech();history=[];$('messages').replaceChildren();welcome();if(live)listen();};
$('attach').onclick=()=>$('file').click();
function renderAttachment(){
  $('attachmentInfo').hidden=!attachment;$('attachmentInfo').replaceChildren();
  if(attachment){const b=document.createElement('button');b.className='outline';b.textContent='Remove';b.onclick=()=>{attachment=null;renderAttachment();};
    $('attachmentInfo').append(document.createTextNode('Attached: '+attachment.name+' '),b);}
}
$('file').onchange=async()=>{
  const file=$('file').files[0];$('file').value='';if(!file)return;
  if(!/\.(txt|md|csv|json)$/i.test(file.name)||file.size>60000){message('assistant','Choose a text, Markdown, CSV or JSON file under 60 KB.');return;}
  try{attachment={name:file.name,text:await file.text()};renderAttachment();}catch{message('assistant','Could not read that file.');}
};
$('exportChat').onclick=()=>download('kryptone-conversation.txt',history.map(m=>(m.role==='user'?'You':'Kryptone')+': '+m.content).join('\n\n'),'text/plain');
$('connect').onclick=()=>$('settings').showModal();$('cancel').onclick=()=>$('settings').close();
$('settingsForm').onsubmit=e=>{
  e.preventDefault();const url=$('baseUrl').value.trim().replace(/\/+$/,'');
  try{const u=new URL(url);if(!['http:','https:'].includes(u.protocol))throw Error();}catch{message('assistant','Enter a valid HTTP or HTTPS base URL.');return;}
  settings={url,model:$('modelName').value.trim(),key:$('apiKey').value};$('modelStatus').textContent='Model selected · '+settings.model;$('settings').close();
};
$('dismissToast').onclick=()=>$('toast').hidden=true;
setInterval(()=>{
  const due=reminders.filter(r=>r.at<=Date.now());if(!due.length)return;
  reminders=reminders.filter(r=>r.at>Date.now());save();renderBoard();
  due.forEach(r=>message('assistant','Reminder: '+r.text));
  $('toastText').textContent=due.map(r=>'Reminder: '+r.text).join(' · ');$('toast').hidden=false;
},1000);
welcome();renderBoard();state('ready');
if(new URLSearchParams(location.search).get('view')==='voice')page('voice');
window.kryptoneStudioRun=async q=>(await local(q))?.text??null;
window.kryptoneStudioLaunch=async(kind,value)=>{
  if(working||attachment)throw Error('Finish the current conversation first.');
  if(kind==='view'){page(value);return;}
  page('assistant');await send(value);
};
window.kryptoneStudioAsk=async(name,text)=>{
  if(working||attachment)throw Error('Finish the current conversation or attachment first.');
  attachment={name,text};renderAttachment();page('assistant');
  await send('Summarize the attached file and list next steps.');
};
