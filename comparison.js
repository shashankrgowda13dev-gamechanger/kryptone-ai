// Product descriptions link to the vendors' own documentation.
const comparisonProducts = [
  {name:'Kryptone', url:'https://github.com/shashankrgowda13dev-gamechanger/kryptone-ai', values:['Local Ollama or browser endpoint','Windows Pilot; review each step','Local Whisper, turn based voice','Local notes, tasks and reminders','Imported calendar and email files','Procedural 3D and Figma plugin','Windows desktop and web workspace']},
  {name:'ChatGPT Skydive', url:'https://openai.com/index/meet-skydive/', values:['ChatGPT cloud models','Live desktop computer use','Voice or text input','Task focused interaction','See ChatGPT integrations','Varies by ChatGPT tools','ChatGPT desktop; availability varies']},
  {name:'ChatGPT dots', url:'https://openai.com/index/introducing-dots/', values:['ChatGPT cloud models','Cloud computer and connected apps','ChatGPT conversation','Proactive work between chats','Connected apps','Varies by connected tools','ChatGPT; availability varies']},
  {name:'OpenUltron', url:'https://github.com/codeWithNitish01/OpenUltron', values:['Local or cloud engines','Pilot on supported platforms','Offline wake word and voice','Notes and reminders','Calendar and Gmail tools','Check project integrations','Windows and Android']},
  {name:'Freefall', url:'https://github.com/walidboulanouar/freefall', values:['Local or hosted models','Voice and screen agent','Voice and screen workflow','See project documentation','See project documentation','General screen interaction','macOS; Windows and Linux previews']},
  {name:'Sourcegraph Cody', url:'https://sourcegraph.com/docs/cody', values:['Sourcegraph model options','Code chat and editing','See product documentation','Editor focused workflow','See product documentation','Code context and completions','Editor extensions; sunset announced']},
  {name:'OpenJarvis', url:'https://github.com/open-jarvis/OpenJarvis', values:['Local first with cloud options','Agent tools and skills','Voice capabilities vary by setup','Scheduled and continuous agents','Example morning digest integrations','Coding agent and tools','Desktop and CLI']}
];
const comparisonLabels=['Models','Computer tasks','Voice','Background work','Calendar and mail','Creative tools','Platforms'];
function renderComparison(root){
  if(!root)return;
  const intro=document.createElement('p');
  intro.textContent='Feature overview based on public documentation. Availability varies by version and plan. These are descriptions, not performance rankings.';
  const wrap=document.createElement('div');wrap.className='compare-scroll';
  const table=document.createElement('table');table.className='compare-table';
  const head=table.createTHead().insertRow();
  const first=document.createElement('th');first.textContent='Capability';first.scope='col';head.append(first);
  for(const product of comparisonProducts){
    const th=document.createElement('th');th.scope='col';
    const link=document.createElement('a');link.href=product.url;link.target='_blank';link.rel='noopener';link.textContent=product.name+' ↗';th.append(link);head.append(th);
  }
  const body=table.createTBody();
  comparisonLabels.forEach((label,i)=>{
    const row=body.insertRow(),th=document.createElement('th');th.scope='row';th.textContent=label;row.append(th);
    for(const product of comparisonProducts)row.insertCell().textContent=product.values[i];
  });
  wrap.append(table);root.replaceChildren(intro,wrap);
}
document.querySelectorAll('[data-comparison]').forEach(renderComparison);
