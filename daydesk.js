// Local daily workspace shared by the desktop and browser editions.
const dayKey='kryptone-day-events';
function dayRead(){try{return JSON.parse(localStorage.getItem(dayKey)||'[]');}catch{return [];}}
function dayDate(value){
  const m=String(value).match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?/);
  if(!m)return null;
  const [,y,mo,d,h='00',mi='00',s='00',z]=m;
  const date=z?new Date(`${y}-${mo}-${d}T${h}:${mi}:${s}Z`):new Date(+y,+mo-1,+d,+h,+mi,+s);
  return Number.isFinite(date.getTime())?date.toISOString():null;
}
function parseDayCalendar(raw){
  const unfolded=raw.replace(/\r?\n[ \t]/g,'');
  const field=(block,key)=>block.match(new RegExp('^'+key+'(?:;[^:\\r\\n]*)?:(.*)$','mi'))?.[1]?.trim()||'';
  return unfolded.split('BEGIN:VEVENT').slice(1).map(block=>{
    const title=field(block,'SUMMARY').replace(/\\n/gi,' ').replace(/\\([,;\\])/g,'$1');
    return {title,at:dayDate(field(block,'DTSTART'))};
  }).filter(e=>e.title&&e.at).slice(0,1000);
}
window.kryptoneDayEvents=()=>{
  const now=new Date();return dayRead().filter(e=>new Date(e.at).toDateString()===now.toDateString()).sort((a,b)=>a.at.localeCompare(b.at));
};
function initDayDesk(root){
  if(!root)return;
  root.innerHTML=`<div class="day-grid">
    <article class="day-card"><h2>Calendar</h2><p>Import an ICS file to see your events. Imports replace this workspace's previous calendar. Times without UTC are treated as local; recurring events are not expanded.</p>
    <label class="day-file">Import calendar <input type="file" accept=".ics,text/calendar" data-day-ics></label><div data-day-events></div><p data-day-calendar-status role="status"></p></article>
    <article class="day-card"><h2>Email workspace</h2><p>Open a saved EML file to read its contents. Compose a draft and download it for your mail app.</p>
    <label class="day-file">Open email file <input type="file" accept=".eml,message/rfc822" data-day-eml></label>
    <pre data-day-mail hidden></pre><form data-day-draft><label>To <input name="to" type="email" placeholder="name@example.com" required></label>
    <label>Subject <input name="subject" maxlength="160" required></label><label>Message <textarea name="body" rows="5" required></textarea></label>
    <button type="submit">Download email draft</button></form><p data-day-mail-status role="status"></p></article>
    <article class="day-card"><h2>Technology news</h2><p>Top stories from Hacker News. Internet is required.</p>
    <button type="button" data-day-news>Refresh headlines</button><div data-day-headlines></div></article>
    <article class="day-card"><h2>Daily brief</h2><p>Get a brief of local tasks and calendar events while Kryptone is open.</p>
    <label><input type="checkbox" data-day-enabled> Enable daily brief</label><label> Time <input type="time" value="09:00" data-day-time></label><p data-day-schedule-status role="status"></p></article></div>`;
  const find=sel=>root.querySelector(sel),events=find('[data-day-events]'),calStatus=find('[data-day-calendar-status]');
  const enabled=find('[data-day-enabled]'),time=find('[data-day-time]'),scheduleStatus=find('[data-day-schedule-status]');
  let schedule={enabled:false,time:'09:00',last:''};
  try{schedule={...schedule,...JSON.parse(localStorage.getItem('kryptone-brief-schedule')||'{}')};}catch{}
  enabled.checked=!!schedule.enabled;time.value=schedule.time||'09:00';
  const saveSchedule=()=>{try{localStorage.setItem('kryptone-brief-schedule',JSON.stringify(schedule));}catch{}};
  const showSchedule=()=>{scheduleStatus.textContent=schedule.enabled?'Brief scheduled for '+schedule.time+' while open.':'Daily brief is off.';};
  enabled.onchange=()=>{schedule.enabled=enabled.checked;saveSchedule();showSchedule();};
  time.onchange=()=>{if(time.value){schedule.time=time.value;saveSchedule();showSchedule();}};showSchedule();
  const checkBrief=()=>{if(!schedule.enabled)return;const now=new Date(),day=now.getFullYear()+'-'+(now.getMonth()+1)+'-'+now.getDate();
    const [h,m]=schedule.time.split(':').map(Number);if(schedule.last===day||now.getHours()*60+now.getMinutes()<h*60+m)return;
    schedule.last=day;saveSchedule();window.dispatchEvent(new CustomEvent('kryptone:daily-brief'));
  };
  setInterval(checkBrief,30000);setTimeout(checkBrief,1000);
  const render=()=>{
    events.replaceChildren();const list=dayRead().sort((a,b)=>a.at.localeCompare(b.at));
    if(!list.length){events.textContent='No imported events.';return;}
    for(const e of list.slice(0,50)){const row=document.createElement('p');row.textContent=new Date(e.at).toLocaleString()+' · '+e.title;events.append(row);}
  };
  render();
  find('[data-day-ics]').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;
    try{if(file.size>5000000)throw Error('Calendar is too large.');const list=parseDayCalendar(await file.text());
      if(!list.length)throw Error('No dated events found.');localStorage.setItem(dayKey,JSON.stringify(list));render();calStatus.textContent='Imported '+list.length+' events.';
    }catch(err){calStatus.textContent=err.message||'Could not import calendar.';}e.target.value='';
  };
  find('[data-day-eml]').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;const preview=find('[data-day-mail]'),status=find('[data-day-mail-status]');
    try{if(file.size>2000000)throw Error('Email is too large.');preview.textContent=await file.text();preview.hidden=false;status.textContent='Showing the original message text and headers.';}
    catch(err){status.textContent=err.message||'Could not open email.';}e.target.value='';
  };
  find('[data-day-draft]').onsubmit=e=>{
    e.preventDefault();const form=new FormData(e.target),to=String(form.get('to')),subject=String(form.get('subject')),body=String(form.get('body'));
    const b64=s=>{const bytes=new TextEncoder().encode(s);let bin='';for(const b of bytes)bin+=String.fromCharCode(b);return btoa(bin);};
    const content=`X-Unsent: 1\r\nTo: ${to}\r\nSubject: =?UTF-8?B?${b64(subject)}?=\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${b64(body).match(/.{1,76}/g)?.join('\r\n')||''}\r\n`;
    const url=URL.createObjectURL(new Blob([content],{type:'message/rfc822'})),a=document.createElement('a');a.href=url;a.download='kryptone-draft.eml';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    find('[data-day-mail-status]').textContent='Draft downloaded. Open it in your mail app to review.';
  };
  find('[data-day-news]').onclick=async()=>{
    const out=find('[data-day-headlines]');
    if(!await window.kryptoneInternet.ask('Headlines connect to the Hacker News public API.')){out.textContent='Internet request cancelled.';return;}
    out.textContent='Loading…';
    try{const base='https://hacker-news.firebaseio.com/v0/';const r=await fetch(base+'topstories.json');if(!r.ok)throw Error();const ids=(await r.json()).slice(0,10);
      const items=await Promise.all(ids.map(async id=>{const response=await fetch(base+'item/'+id+'.json');return response.ok?response.json():null;}));
      out.replaceChildren();for(const item of items){if(!item?.title)continue;const p=document.createElement('p'),a=document.createElement('a');a.href=/^https?:\/\//i.test(item.url||'')?item.url:'https://news.ycombinator.com/item?id='+item.id;a.target='_blank';a.rel='noopener';a.textContent=item.title;p.append(a);out.append(p);}if(!out.childNodes.length)out.textContent='No headlines returned.';
    }catch{out.replaceChildren();const a=document.createElement('a');a.href='https://news.ycombinator.com/';a.target='_blank';a.rel='noopener';a.textContent='Open Hacker News ↗';out.append('Feed unavailable here. ',a);}
  };
}
document.querySelectorAll('[data-day-desk]').forEach(initDayDesk);
