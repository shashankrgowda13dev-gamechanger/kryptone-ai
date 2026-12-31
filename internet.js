// Internet access is opt-in. Local chat and desktop tools do not require it.
(()=>{
  const key='kryptone-internet-allowed';let remembered=false,pending=null,dialog,button,resolveChoice;
  try{remembered=localStorage.getItem(key)==='yes';}catch{}
  const save=()=>{try{localStorage.setItem(key,remembered?'yes':'no');}catch{}update();};
  function update(){if(button)button.textContent=remembered?'Internet: allowed':'Internet: ask first';}
  function finish(value){const resolve=resolveChoice;resolveChoice=null;dialog?.close();resolve?.(value);pending=null;}
  function setup(){
    if(dialog)return;
    dialog=document.createElement('dialog');dialog.className='internet-dialog';
    dialog.innerHTML='<div class="internet-kicker">CONNECTION PREFERENCES</div><h2>Internet access</h2><p data-internet-detail></p><div class="internet-actions"><button type="button" data-once>Allow this time</button><button type="button" data-always>Always allow</button><button type="button" data-off>Keep offline</button></div>';
    document.body.append(dialog);
    dialog.querySelector('[data-once]').onclick=()=>finish(true);
    dialog.querySelector('[data-always]').onclick=()=>{remembered=true;save();finish(true);};
    dialog.querySelector('[data-off]').onclick=()=>{if(!resolveChoice){remembered=false;save();}finish(false);};
    dialog.addEventListener('cancel',e=>{e.preventDefault();finish(false);});
  }
  function show(detail,preferences=false){
    setup();if(pending)return pending;
    dialog.querySelector('[data-internet-detail]').textContent=preferences?'Choose whether Kryptone may use online features without asking each time. You can turn this off here.':detail+' This connects to an external service. Allow this request?';
    dialog.querySelector('[data-once]').hidden=preferences;
    dialog.querySelector('[data-always]').hidden=preferences&&remembered;
    dialog.querySelector('[data-off]').textContent=preferences?'Keep offline':'Cancel';
    pending=new Promise(resolve=>{resolveChoice=preferences?null:resolve;});
    if(preferences){pending=null;resolveChoice=null;}
    dialog.showModal();return pending||Promise.resolve(false);
  }
  window.kryptoneInternet={ask:detail=>remembered?Promise.resolve(true):show(detail),preferences:()=>show('',true)};
  function init(){
    const header=document.querySelector('header');if(!header)return;
    button=document.createElement('button');button.type='button';button.className='internet-toggle';button.onclick=()=>show('',true);update();header.append(button);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
