import { gsap } from 'gsap';
import catalog from './models.json';
import './style.css';
import './motion.css';
import './character.css';
import './character.js';
import './comparison.css';
import './daydesk.css';
import './light.css';
import './internet.js';
import './internet.css';
import './comparison.js';
import './daydesk.js';
import './taskstudio.css';
import './workspace.js';
import './taskstudio.js';
import './app.js';
import './palette.css';
import './palette.js';
import './voiceconsole.css';
import './voiceconsole.js';

type Model = {
  id: string;
  name: string;
  role: string;
  description: string;
  vision: boolean;
  lite: boolean;
  url: string;
};
const models: Model[] = catalog;
const element = <T extends HTMLElement>(id: string): T => {
  const found = document.getElementById(id);
  if (!found) throw new Error('Missing element: ' + id);
  return found as T;
};
const preset = element<HTMLSelectElement>('modelPreset');
const modelName = element<HTMLInputElement>('modelName');
const baseUrl = element<HTMLInputElement>('baseUrl');
const cards = element<HTMLDivElement>('modelCards');

function chooseModel(id: string): void {
  preset.value = id;
  modelName.value = id;
  if (!baseUrl.value) baseUrl.value = 'http://localhost:11434/v1';
}
preset.addEventListener('change', () => {
  if (preset.value) chooseModel(preset.value);
});
for (const model of models) {
  preset.add(new Option(model.name + ' · ' + model.role, model.id));
  const card = document.createElement('article');
  card.className = 'card model-card';
  const meta = document.createElement('div');
  meta.className = 'model-meta';
  const tag = document.createElement('span');
  tag.className = 'model-tag';
  tag.textContent = model.role;
  const mode = document.createElement('span');
  mode.textContent = model.vision ? 'TEXT + VISION' : 'TEXT';
  meta.append(tag, mode);
  const title = document.createElement('h2');
  title.textContent = model.name;
  const description = document.createElement('p');
  description.textContent = model.description;
  const command = document.createElement('code');
  command.className = 'pull-command';
  command.textContent = 'ollama pull ' + model.id;
  const actions = document.createElement('div');
  actions.className = 'model-actions';
  const copy = document.createElement('button');
  copy.className = 'outline';
  copy.textContent = 'Copy command';
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(command.textContent || '');
      copy.textContent = 'Copied';
      window.setTimeout(() => { copy.textContent = 'Copy command'; }, 1800);
    } catch {
      copy.textContent = 'Select command to copy';
    }
  };
  const use = document.createElement('button');
  use.className = 'primary';
  use.textContent = 'Select model';
  use.onclick = () => {
    element<HTMLDialogElement>('settings').showModal();
    chooseModel(model.id);
  };
  const link = document.createElement('a');
  link.href = model.url;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = 'Ollama ↗';
  actions.append(copy, use, link);
  card.append(meta, title, description, command, actions);
  cards.append(card);
}

// Motion is progressive enhancement; respect the operating system preference.
const media = gsap.matchMedia();
media.add('(prefers-reduced-motion: no-preference)', () => {
  document.documentElement.classList.add('motion-ready');
  const core = '.stage .orb';
  const shells = '.stage .shells';
  const ring = '.stage .r2';
  const animateState = (event: Event) => {
    const state = (event as CustomEvent<string>).detail;
    gsap.killTweensOf([core, shells, ring]);
    gsap.set(core, {scale: 1, transformOrigin: '50% 50%'});
    gsap.set(shells, {rotation: 0, svgOrigin: '120 120'});
    gsap.set(ring, {scale: 1, opacity: 1, transformOrigin: '50% 50%'});
    if (state === 'thinking') {
      gsap.to(shells, {rotation: 18, duration: .9, repeat: -1, yoyo: true, ease: 'sine.inOut'});
    } else if (state === 'listening' || state === 'speaking') {
      gsap.to(core, {scale: state === 'speaking' ? 1.07 : 1.035, duration: state === 'speaking' ? .38 : .8, repeat: -1, yoyo: true, ease: 'sine.inOut'});
      gsap.to(ring, {scale: 1.2, opacity: .3, duration: 1.3, repeat: -1, yoyo: true, ease: 'sine.inOut'});
    } else {
      gsap.to(core, {y: -3, duration: 2.6, repeat: -1, yoyo: true, ease: 'sine.inOut'});
    }
  };
  const animatePage = () => {
    const targets = document.querySelectorAll('.page:not([hidden]) .card, .page:not([hidden]) .stage, .page:not([hidden]) .chat');
    gsap.fromTo(targets, {opacity: 0, y: 12}, {opacity: 1, y: 0, duration: .42, stagger: .045, ease: 'power2.out', clearProps: 'opacity,transform', overwrite: true});
  };
  window.addEventListener('kryptone:state', animateState);
  window.addEventListener('kryptone:page', animatePage);
  animateState(new CustomEvent('kryptone:state', {detail: 'ready'}));
  gsap.fromTo('header', {opacity: 0, y: -8}, {opacity: 1, y: 0, duration: .5, clearProps: 'opacity,transform'});
  animatePage();
  return () => {
    window.removeEventListener('kryptone:state', animateState);
    window.removeEventListener('kryptone:page', animatePage);
    gsap.killTweensOf([core, shells, ring]);
    gsap.set([core, shells, ring], {clearProps: 'all'});
    document.documentElement.classList.remove('motion-ready');
  };
});
