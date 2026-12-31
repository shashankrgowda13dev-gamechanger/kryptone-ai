(() => {
  const palettes=[
    ['aurora','Aurora','linear-gradient(100deg,#a9e7d9,#ffc9ad,#c9b8f6)'],
    ['ocean','Ocean','linear-gradient(100deg,#9cddf5,#9bbcff,#ffe1a3)'],
    ['citrus','Citrus','linear-gradient(100deg,#cbe89a,#ffd481,#93dfc8)'],
    ['orchid','Orchid','linear-gradient(100deg,#d5b5ff,#ffc6af,#a9dafa)']
  ];
  const key='kryptone-daylight-palette';
  function apply(id){
    const p=palettes.find(x=>x[0]===id)||palettes[0];
    document.documentElement.dataset.palette=p[0];
    document.querySelectorAll('[data-palette-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.paletteChoice===p[0])));
    document.querySelectorAll('.color-label').forEach(n=>n.textContent=p[1]+' / Daylight');
    document.querySelectorAll('.stage-meta span:last-child').forEach(n=>n.textContent=p[1].toUpperCase());
    window.dispatchEvent(new CustomEvent('kryptone:palette',{detail:p[0]}));
  }
  let initial;try{initial=localStorage.getItem(key);}catch{}
  apply(initial);
  const rail=document.querySelector('.rail');
  if(rail){
    const picker=document.createElement('details');picker.className='palette-picker';
    const summary=document.createElement('summary');summary.innerHTML='<span class="palette-icon" aria-hidden="true"></span><span class="palette-name">Color palette</span>';summary.setAttribute('aria-label','Color palette');picker.append(summary);
    const options=document.createElement('div');options.className='palette-options';
    palettes.forEach(([id,name,gradient])=>{
      const b=document.createElement('button');b.type='button';b.dataset.paletteChoice=id;
      const swatch=document.createElement('span');swatch.className='palette-swatch';swatch.style.background=gradient;swatch.setAttribute('aria-hidden','true');
      b.append(swatch,document.createTextNode(name));b.onclick=()=>{try{localStorage.setItem(key,id);}catch{}apply(id);picker.open=false;};options.append(b);
    });
    picker.append(options);rail.insertBefore(picker,rail.querySelector('.rail-bottom'));
    apply(initial);
  }
  window.addEventListener('storage',e=>{if(e.key===key)apply(e.newValue);});
})();
