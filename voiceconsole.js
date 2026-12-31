(() => {
  const root=document.querySelector('[data-voice-console]');if(!root)return;
  const desktop=!!document.querySelector('[data-view="voice"]');
  const languages=[['','Browser default'],['en-US','English'],['hi-IN','Hindi'],['es-ES','Spanish'],['pt-BR','Portuguese (Brazil)'],['it-IT','Italian'],['fr-FR','French'],['de-DE','German'],['ja-JP','Japanese'],['kn-IN','Kannada']];
  root.innerHTML=`<div class="vc-head"><div><div class="vc-kicker">KRYPTONE / VOICE</div><h2>Voice Assistant</h2><p>Talk to Kryptone, choose a listening mode and follow the conversation.</p></div><span class="vc-pill" data-vc-status>Ready</span></div>
    <div class="vc-stage" data-vc-stage data-state="ready"><div class="vc-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><strong data-vc-headline>Microphone is off</strong><p data-vc-hint>Choose a mode to start.</p></div>
    <div class="vc-modes"><button data-vc-once><b>Push to talk</b><small>Record one request</small></button><button data-vc-live><b>Live conversation</b><small>Listen between replies</small></button><button data-vc-wake ${desktop?'':'hidden'}><b>Hands-free</b><small>Wait for a wake word</small></button></div>
    <div class="vc-settings"><label data-vc-language-wrap ${desktop?'hidden':''}>Recognition language <select data-vc-language></select></label><label data-vc-wake-wrap ${desktop?'':'hidden'}>Wake word <select data-vc-word><option>Kryptone</option><option>Ultron</option></select></label><button data-vc-stop>Stop voice</button></div>
    <p class="vc-note">${desktop?'Desktop transcription uses the installed offline Whisper model. Speech output uses the Windows voice.':'Browser speech recognition may use your browser provider’s service. Starting it asks for internet permission when needed.'}</p>
    <div class="vc-log"><h3>Latest exchange</h3><div><small>YOU SAID</small><p data-vc-heard>No voice request yet.</p></div><div><small>KRYPTONE</small><p data-vc-reply>No reply yet.</p></div></div>
    <div class="vc-examples"><h3>Try saying</h3><div data-vc-examples></div></div><p data-vc-error role="status"></p>`;
  const $=s=>root.querySelector('[data-vc-'+s+']');
  const lang=$('language');languages.forEach(([id,name])=>lang.add(new Option(name,id)));
  try{lang.value=localStorage.getItem('kryptone-voice-language')||'';}catch{}
  window.kryptoneVoiceLanguage=lang.value;
  lang.onchange=()=>{window.kryptoneVoiceLanguage=lang.value;try{localStorage.setItem('kryptone-voice-language',lang.value);}catch{}};
  function refresh(){
    const s=window.kryptoneVoiceSnapshot?.()||{mode:'off',state:'ready'};
    const mode=s.mode||'off',state=s.state||'ready';$('stage').dataset.state=state;
    $('status').textContent=state==='speaking'?'Speaking':state==='thinking'?'Thinking':mode==='off'?'Off':mode==='wake'?'Wake word':'Listening';
    $('headline').textContent=state==='speaking'?'Kryptone is speaking':state==='thinking'?'Preparing your reply':mode==='once'?'Recording your request':mode==='live'?'Live conversation active':mode==='wake'?'Waiting for the wake word':'Microphone is off';
    $('hint').textContent=mode==='once'?'Select Finish recording when you are done.':mode==='live'?'Listening pauses while Kryptone replies.':mode==='wake'?'Say the selected wake word followed by your request.':'Choose a mode to start.';
    $('once').querySelector('b').textContent=mode==='once'?'Finish recording':'Push to talk';
    $('live').querySelector('b').textContent=mode==='live'?'End live conversation':'Live conversation';
    $('wake').querySelector('b').textContent=mode==='wake'?'End hands-free':'Hands-free';
    for(const [id,m] of [['once','once'],['live','live'],['wake','wake']]){$(id).classList.toggle('selected',mode===m);$(id).setAttribute('aria-pressed',String(mode===m));}
    $('stop').disabled=mode==='off'&&state!=='speaking';lang.disabled=mode!=='off';$('word').disabled=mode!=='off';
  }
  async function control(mode){$('error').textContent='';try{if(!window.kryptoneVoiceControl)throw Error('Start the desktop app to use voice.');await window.kryptoneVoiceControl(mode,$('word').value);}catch(e){$('error').textContent=e.message;}refresh();}
  $('once').onclick=()=>control(window.kryptoneVoiceSnapshot?.().mode==='once'?'finish':'once');
  $('live').onclick=()=>control(window.kryptoneVoiceSnapshot?.().mode==='live'?'off':'live');
  $('wake').onclick=()=>control(window.kryptoneVoiceSnapshot?.().mode==='wake'?'off':'wake');
  $('stop').onclick=()=>control('stop');
  const examples=['What time is it?','Morning brief','Show tasks','Remind me in 5 minutes to take a break'];
  examples.forEach(q=>{const b=document.createElement('button');b.textContent=q;b.onclick=()=>{$('error').textContent='Say this aloud when listening: '+q;};$('examples').append(b);});
  window.addEventListener('kryptone:state',refresh);window.addEventListener('kryptone:voice-mode',refresh);
  window.addEventListener('kryptone:heard',e=>{$('heard').textContent=e.detail;});
  window.addEventListener('kryptone:reply',e=>{$('reply').textContent=e.detail;});
  window.addEventListener('kryptone:voice-error',e=>{$('error').textContent=e.detail;refresh();});
  refresh();
})();
