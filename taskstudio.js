(() => {
  const root = document.querySelector('[data-task-studio]');
  if (!root) return;
  const templates = [
    {name:'Daily review',tag:'Planning',desc:'Review your day and outstanding work.',steps:'Morning brief\nShow tasks\nShow reminders'},
    {name:'Project kickoff',tag:'Projects',desc:'Create a starting checklist for a project.',steps:'Task Define the goal for {topic}\nTask Outline milestones for {topic}\nNote Project: {topic}'},
    {name:'Meeting preparation',tag:'Planning',desc:'Collect notes and schedule a review.',steps:'Search notes for {topic}\nTask Prepare talking points for {topic}\nRemind me in 30 minutes to review {topic}'},
    {name:'Focus session',tag:'Focus',desc:'Capture the goal and set a break reminder.',steps:'Task Focus on {topic}\nRemind me in 25 minutes to take a break from {topic}'},
    {name:'Research plan',tag:'Projects',desc:'Organize a research topic and next steps.',steps:'Note Research topic: {topic}\nTask Collect sources for {topic}\nTask Review findings for {topic}'},
    {name:'Writing session',tag:'Focus',desc:'Plan a draft and a follow-up review.',steps:'Task Draft {topic}\nTask Edit and review {topic}\nRemind me in 45 minutes to review {topic}'}
  ];
  const key='kryptone-studio-workflows';
  let saved=[]; try { saved=JSON.parse(localStorage.getItem(key)||'[]'); if(!Array.isArray(saved))saved=[]; } catch {}
  const desktop=!!document.querySelector('[data-view="taskstudio"]');
  root.innerHTML=`<div class="ts-intro"><div><div class="ts-kicker">WORKSPACE / AUTOMATION</div><h2>Task Studio</h2><p>Build repeatable local routines, organize reference files and see what is available.</p></div><span class="ts-badge">Local workspace</span></div>
    <div class="ts-tabs" role="tablist" aria-label="Task Studio sections"><button data-ts-tab="flows" role="tab">Workflows</button><button data-ts-tab="examples" role="tab">Desktop examples</button><button data-ts-tab="files" role="tab">File shelf</button><button data-ts-tab="limits" role="tab">Capabilities</button></div>
    <section data-ts-panel="flows"><div class="ts-section"><h3>Workflow library</h3><p>Choose a recipe, edit its steps, then run it. Changes to tasks, notes and reminders are saved as each step runs.</p></div>
    <div class="ts-library" data-ts-library></div><div class="ts-editor"><h3>Workflow editor</h3><label>Workflow name<input data-ts-name maxlength="80"></label><label>Topic<input data-ts-topic maxlength="120" placeholder="e.g. Website launch"></label><label>Steps, one command per line<textarea data-ts-steps rows="6" spellcheck="false"></textarea></label><p class="ts-help">Use {topic} to insert the topic. Supported commands: Morning brief, Show tasks, Show notes, Show reminders, Search notes for…, Task…, Note…, and Remind me in 5 minutes to…</p><div class="ts-actions"><button class="ts-primary" data-ts-run>Run workflow</button><button data-ts-save>Save recipe</button><button data-ts-stop disabled>Stop after step</button></div></div><div data-ts-results aria-live="polite"></div></section>
    <section data-ts-panel="examples" hidden><div class="ts-section"><h3>Task examples</h3><p>Launch a supported task or open its workspace. Replace the topic for examples that use it.</p></div><label class="ts-search">Topic<input data-ts-example-topic maxlength="120" placeholder="e.g. Project proposal"></label><div class="ts-library" data-ts-examples></div><p data-ts-example-status role="status"></p></section>
    <section data-ts-panel="files" hidden><div class="ts-section"><h3>Local file shelf</h3><p>Keep text references in this workspace. Files are stored in this app's browser storage; removing browser data can erase them.</p></div><label class="ts-upload">Add text files<input data-ts-upload type="file" multiple accept=".txt,.md,.csv,.json,.html,.css,.js,.ts,.py"></label><label class="ts-search">Search names and contents<input data-ts-query type="search" placeholder="Find a reference…"></label><p class="ts-help">Up to 50 files, 60 KB each. Files are read as text and never executed.</p><div class="ts-files" data-ts-files></div><div data-ts-preview></div></section>
    <section data-ts-panel="limits" hidden><div class="ts-section"><h3>Capability guide</h3><p>Availability depends on the workspace, installed models and whether the app is open.</p></div><div class="ts-capabilities" data-ts-caps></div></section>`;
  const $=s=>root.querySelector('[data-ts-'+s+']');
  const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n;};
  const button=(txt,fn)=>{const b=el('button',txt);b.type='button';b.onclick=fn;return b;};
  function tab(name){root.querySelectorAll('[data-ts-panel]').forEach(p=>p.hidden=p.dataset.tsPanel!==name);root.querySelectorAll('[data-ts-tab]').forEach(b=>{const active=b.dataset.tsTab===name;b.classList.toggle('selected',active);b.setAttribute('aria-selected',String(active));});}
  root.querySelectorAll('[data-ts-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tsTab));tab('flows');
  let running=false,stop=false;
  function loadRecipe(t){if(running)return;$('name').value=t.name;$('steps').value=t.steps;$('results').replaceChildren();}
  function library(){const box=$('library');box.replaceChildren();[...templates,...saved].forEach(t=>{const card=el('div',undefined,'ts-recipe');card.append(el('small',t.tag||'Saved'),el('strong',t.name),el('p',t.desc||'Your saved recipe.'),button('Edit recipe',()=>loadRecipe(t)));if(saved.includes(t))card.append(button('Remove recipe',()=>{if(!confirm('Remove this saved recipe?'))return;saved=saved.filter(x=>x!==t);persist();library();}));box.append(card);});}
  function persist(){try{localStorage.setItem(key,JSON.stringify(saved));return true;}catch{return false;}}
  const allowed=/^(?:Morning brief|Show (?:tasks|notes|reminders)|Search notes for .+|Task .+|Note .+|Remind me in \d{1,4}\s*(?:seconds?|minutes?|hours?|days?) to .+)$/i;
  function steps(){const topic=$('topic').value.trim();const raw=$('steps').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(!raw.length||raw.length>8)throw Error('Enter 1 to 8 steps.');if(raw.some(x=>x.includes('{topic}'))&&!topic)throw Error('Enter a topic first.');const result=raw.map(x=>x.replaceAll('{topic}',topic));if(result.some(x=>x.length>300||!allowed.test(x)))throw Error('A step is unsupported or exceeds 300 characters. Use the commands listed above.');return result;}
  root.querySelector('[data-ts-save]').onclick=()=>{try{const name=$('name').value.trim();if(!name)throw Error('Enter a workflow name.');steps();const recipe={name,steps:$('steps').value,tag:'Saved'};saved=[...saved.filter(x=>x.name!==name),recipe];if(!persist())throw Error('Could not save to local storage.');library();$('results').replaceChildren(el('p','Recipe saved.'));}catch(e){$('results').replaceChildren(el('p',e.message));}};
  $('run').onclick=async()=>{if(running)return;let list;try{list=steps();if(!window.kryptoneStudioRun)throw Error('Local commands are unavailable.');}catch(e){$('results').replaceChildren(el('p',e.message));return;}
    running=true;stop=false;$('run').disabled=true;$('stop').disabled=false;$('results').replaceChildren(el('h3','Run results'));for(const command of list){if(stop)break;const row=el('div',undefined,'ts-result');row.append(el('strong',command));$('results').append(row);try{const result=await window.kryptoneStudioRun(command);row.append(el('pre',result??'Command unavailable.'));if(result==null)break;}catch(e){row.append(el('pre','Could not run: '+e.message));break;}}
    $('results').append(el('p',stop?'Stopped. Completed steps remain saved.':'Run finished.'));running=false;$('run').disabled=false;$('stop').disabled=true;};
  $('stop').onclick=()=>{stop=true;$('stop').disabled=true;};
  library();loadRecipe(templates[0]);
  const examples=[
    ['Review my day','Read tasks and imported calendar events.','command','Morning brief'],
    ['List tasks','Review your saved task list.','command','Show tasks'],
    ['Find notes','Search your saved notes by topic.','command','Search notes for {topic}'],
    ['Draft a plan','Ask a connected model for a plan.','command','Create a practical step by step plan for {topic}.'],
    ['Prepare a reminder','Schedule a review in 30 minutes.','command','Remind me in 30 minutes to review {topic}'],
    ['Check the weather','Look up a city with internet permission.','command','Weather in {topic}'],
    ['Search the web','Open a search for your topic with permission.','command','Search web for {topic}'],
    ['Daily desk','Open calendar, mail drafts and headlines.','view','day'],
    ['3D Studio','Open the scene editor and export tools.','view','studio']
  ];
  if(desktop)examples.push(
    ['Open Notepad','Launch the Windows text editor.','command','Open notepad'],
    ['Open Calculator','Launch the Windows calculator.','command','Open calculator'],
    ['PC status','Read the current system status.','command','PC status'],
    ['Media control','Toggle play or pause.','command','Play pause'],
    ['Visual Pilot','Prepare a task for step by step review.','pilot','{topic}']
  );
  examples.forEach(([name,desc,kind,value])=>{const card=el('div',undefined,'ts-recipe');card.append(el('strong',name),el('p',desc),button(kind==='command'?'Run command':'Open workspace',async()=>{try{const topic=$('example-topic').value.trim();if(value.includes('{topic}')&&!topic)throw Error('Enter a topic first.');if(!window.kryptoneStudioLaunch)throw Error('Workspace launcher unavailable.');await window.kryptoneStudioLaunch(kind,value.replaceAll('{topic}',topic));}catch(e){$('example-status').textContent=e.message;}}));$('examples').append(card);});
  let dbPromise;
  function db(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const req=indexedDB.open('kryptone-task-studio',1);req.onupgradeneeded=()=>req.result.createObjectStore('files',{keyPath:'id'});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});return dbPromise;}
  async function store(mode,op){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction('files',mode);const req=op(tx.objectStore('files'));let result;req.onsuccess=()=>{result=req.result;};tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Storage unavailable'));});}
  let files=[];
  async function refresh(){try{files=await store('readonly',s=>s.getAll());renderFiles();}catch(e){$('files').replaceChildren(el('p','Local file storage is unavailable.'));}}
  function preview(f){const box=$('preview');box.replaceChildren(el('h3',f.name),el('pre',f.text,'ts-preview'));box.append(button('Ask assistant about this file',async()=>{if(!window.kryptoneStudioAsk){box.append(el('p','Assistant is unavailable.'));return;}try{await window.kryptoneStudioAsk(f.name,f.text);}catch(e){box.append(el('p',e.message));}}));}
  function renderFiles(){const q=$('query').value.trim().toLowerCase(),box=$('files');box.replaceChildren();const found=files.filter(f=>(f.name+'\n'+f.text).toLowerCase().includes(q));if(!found.length)box.append(el('p',q?'No matching files.':'No files added yet.'));found.forEach(f=>{const row=el('div',undefined,'ts-file');row.append(el('strong',f.name),el('small',Math.ceil(f.size/1024)+' KB'),button('Preview',()=>preview(f)),button('Remove',async()=>{if(!confirm('Remove this file from the shelf?'))return;try{await store('readwrite',s=>s.delete(f.id));$('preview').replaceChildren();await refresh();}catch{box.append(el('p','Could not remove file.'));}}));box.append(row);});}
  $('query').oninput=renderFiles;
  $('upload').onchange=async e=>{const incoming=[...e.target.files];e.target.value='';const messages=[];for(const f of incoming){if(files.length>=50){messages.push('Shelf is full.');break;}if(!/\.(txt|md|csv|json|html|css|js|ts|py)$/i.test(f.name)||f.size>60000){messages.push(f.name+': unsupported or over 60 KB.');continue;}try{const entry={id:Date.now()+'-'+Math.random().toString(36).slice(2),name:f.name,size:f.size,text:await f.text()};await store('readwrite',s=>s.put(entry));files.push(entry);}catch{messages.push(f.name+': could not save.');}}await refresh();if(messages.length)$('files').prepend(el('p',messages.join(' ')));};
  refresh();
  const caps=[['Local workflows','Available','Edit recipes and save tasks, notes and reminders in this workspace.'],['File shelf','Available','Search and preview supported text files stored locally in this app.'],['AI replies','Model dependent','Connect a model to summarize files or answer open questions.'],['Voice','Workspace dependent',desktop?'Desktop voice uses the installed Whisper setup.':'Browser voice depends on browser permissions and provider.'],['Visual Pilot',desktop?'Desktop only':'Desktop only','Windows desktop Pilot requires a vision model and approval for each proposed action.'],['Calendar and mail','File import','Daily desk imports files and exports drafts. Live account sync is not included.'],['Background reminders','App open','Reminders are delivered while the workspace is open or when you return.'],['Web access','Permission required','Online actions ask for internet permission. Availability depends on the provider.']];
  caps.forEach(([name,status,desc])=>{const c=el('div',undefined,'ts-cap');c.append(el('strong',name),el('small',status),el('p',desc));$('caps').append(c);});
  document.querySelectorAll('[data-open-taskstudio]').forEach(b=>b.onclick=()=>document.querySelector('[data-view="taskstudio"],[data-page="taskstudio"]')?.click());
})();
