/* DeepDive 22: one consistent layout. Persistent section navigation, tidy page headers,
   and grouped optional tools. Presentation only; study logic and data are unchanged. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const es=()=>{try{return localStorage.getItem('deepdive-language')==='es'}catch(e){return false}};
const L=(en,sp)=>es()?sp:en;
/* After a click shows new content below the screen, scroll that content into view. */
window.ddReveal=function(el,force){
 if(!el||typeof el.getBoundingClientRect!=='function')return;
 var b=el.getBoundingClientRect();
 if(!b.width&&!b.height)return;
 var bar=document.querySelector('.v12-nav');
 var off=(bar?bar.getBoundingClientRect().height:0)+10;
 if(!force&&b.top>=0&&b.top<window.innerHeight-90)return;
 if(!force&&b.top<0&&b.bottom>0&&b.bottom<=window.innerHeight)return;
 var sy=window.pageYOffset||document.documentElement.scrollTop||0;
 var y=Math.max(0,Math.round(sy+b.top-off));
 var reduce=false;try{reduce=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){}
 try{window.scrollTo({top:y,behavior:reduce?'auto':'smooth'})}catch(e){window.scrollTo(0,y)}
};
/* Optional background colours for the dark look. */
const BG_KEY='deepdive-bg';
const BGS=[
 {id:'midnight',en:'Midnight',es:'Medianoche',color:'#14233d',sw:'linear-gradient(135deg,#273779,#163f68)'},
 {id:'plum',en:'Plum',es:'Ciruela',color:'#140e24',sw:'linear-gradient(135deg,#3a2a6e,#5a2458)'},
 {id:'forest',en:'Forest',es:'Bosque',color:'#06130d',sw:'linear-gradient(135deg,#194d39,#2c4b23)'},
 {id:'espresso',en:'Espresso',es:'Espresso',color:'#160e0a',sw:'linear-gradient(135deg,#4a2a1c,#4b2333)'},
 {id:'graphite',en:'Graphite',es:'Grafito',color:'#0f0f11',sw:'linear-gradient(135deg,#35353d,#2b2b32)'},
 {id:'wine',en:'Wine',es:'Vino',color:'#170b13',sw:'linear-gradient(135deg,#54203f,#4f2a1f)'}
];
let bgState='midnight',bgBtn=null,bgMenu=null,themeBtn=null;
function readBg(){try{const v=localStorage.getItem(BG_KEY);return BGS.some(p=>p.id===v)?v:'midnight'}catch(e){return 'midnight'}}
function paintBg(){const p=BGS.find(x=>x.id===bgState)||BGS[0];document.body.dataset.ddBg=p.id;const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.setAttribute('content',document.body.classList.contains('v11-light')?'#f3f6fa':p.color);if(bgMenu)bgMenu.querySelectorAll('[data-dd-bg-pick]').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.ddBgPick===p.id)));}
function applyBg(id,save){const p=BGS.find(x=>x.id===id)||BGS[0];bgState=p.id;if(save){try{localStorage.setItem(BG_KEY,p.id)}catch(e){}}paintBg();}
bgState=readBg();paintBg();
const NAV=[
 ['Discover','Descubrir',[['cfm','Come Follow Me','Ven, sígueme'],['explore','Topics','Temas'],['map','Connection map','Mapa de conexiones'],['search','Search','Buscar']]],
 ['Go deeper','Profundizar',[['research','Research','Investigación'],['linguistic','Voices & language','Voces y lenguaje'],['idiolects','Spiritual idiolects','Idiolectos espirituales'],['savior','The Savior in different languages','El Salvador en distintos idiomas']]],
 ['My study','Mi estudio',[['path','Guided paths','Rutas guiadas'],['builder','Build a path','Crear una ruta'],['quiz','Quiz','Prueba de conocimiento'],['journal','Journal','Diario'],['saved','Saved verses','Versículos guardados']]]
];
const topNav=document.querySelector('.v12-nav');
if(!topNav||typeof tab!=='function')return;
document.body.classList.add('dd22');

/* Brand inside the sticky bar (the separate banner header is hidden by CSS). */
const brand=document.createElement('button');brand.type='button';brand.className='dd-brand';brand.innerHTML='✦ <span>DeepDive</span>';
brand.onclick=()=>$('v12Home')?.click();
topNav.insertBefore(brand,topNav.firstChild);

/* Background colour picker. It opens under the palette button and saves the choice. */
const navRight=topNav.querySelector('.v12-nav-right');
themeBtn=$('v11Theme');
bgBtn=document.createElement('button');bgBtn.type='button';bgBtn.id='ddBgBtn';bgBtn.setAttribute('aria-haspopup','dialog');bgBtn.setAttribute('aria-expanded','false');bgBtn.setAttribute('aria-controls','ddBgMenu');
if(navRight&&themeBtn)navRight.insertBefore(bgBtn,themeBtn);else if(navRight)navRight.appendChild(bgBtn);else topNav.appendChild(bgBtn);
bgMenu=document.createElement('div');bgMenu.id='ddBgMenu';bgMenu.className='dd-bg-menu hidden';bgMenu.setAttribute('role','dialog');document.body.appendChild(bgMenu);
function bgName(p){return L(p.en,p.es)}
function buildBgMenu(){
 bgMenu.innerHTML='<p class="dd-bg-title" id="ddBgTitle">'+L('Background color','Color de fondo')+'</p><p class="dd-bg-hint">'+L('Pick a color for the dark look. Your choice is saved on this device.','Elige un color para el aspecto oscuro. Tu elección se guarda en este dispositivo.')+'</p><div class="dd-bg-grid" role="radiogroup" aria-labelledby="ddBgTitle">'+
  BGS.map(p=>'<button type="button" class="dd-bg-opt" role="radio" data-dd-bg-pick="'+p.id+'" aria-checked="'+(p.id===bgState)+'"><span class="dd-bg-swatch" style="background:'+p.sw+'" aria-hidden="true"></span><span>'+bgName(p)+'</span><span class="dd-bg-check" aria-hidden="true">✓</span></button>').join('')+'</div>';
 bgMenu.setAttribute('aria-label',L('Background color','Color de fondo'));
 bgMenu.querySelectorAll('[data-dd-bg-pick]').forEach(b=>{b.onclick=()=>{applyBg(b.dataset.ddBgPick,true);closeBgMenu(false)}});
}
function labelBg(){
 const lbl=L('Background color','Color de fondo');
 bgBtn.textContent='🎨';bgBtn.setAttribute('aria-label',lbl);bgBtn.title=lbl;
 const open=!bgMenu.classList.contains('hidden');buildBgMenu();
 if(open){placeBgMenu();const sel=bgMenu.querySelector('[aria-checked=true]')||bgMenu.querySelector('.dd-bg-opt');if(sel)sel.focus()}
}
function placeBgMenu(){const r=bgBtn.getBoundingClientRect(),vw=document.documentElement.clientWidth||window.innerWidth,w=Math.min(310,Math.max(200,vw-20));let left=Math.round(r.right-w);left=Math.max(10,Math.min(left,vw-10-w));bgMenu.style.top=Math.round(r.bottom+8)+'px';bgMenu.style.left=left+'px';bgMenu.style.right='auto'}
function openBgMenu(){if(!bgMenu.classList.contains('hidden'))return;bgMenu.classList.remove('hidden');bgBtn.setAttribute('aria-expanded','true');placeBgMenu();const sel=bgMenu.querySelector('[aria-checked=true]')||bgMenu.querySelector('.dd-bg-opt');if(sel)sel.focus()}
function closeBgMenu(refocus){if(bgMenu.classList.contains('hidden'))return;bgMenu.classList.add('hidden');bgBtn.setAttribute('aria-expanded','false');if(refocus)bgBtn.focus()}
bgBtn.onclick=()=>{if(bgMenu.classList.contains('hidden'))openBgMenu();else closeBgMenu(false)};
document.addEventListener('click',e=>{if(bgMenu.classList.contains('hidden'))return;if(e.target===bgBtn||bgBtn.contains(e.target)||bgMenu.contains(e.target))return;closeBgMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!bgMenu.classList.contains('hidden')){e.preventDefault();closeBgMenu(true)}});
bgMenu.addEventListener('keydown',e=>{const opts=[...bgMenu.querySelectorAll('.dd-bg-opt')],i=opts.indexOf(document.activeElement);if(e.key==='ArrowDown'||e.key==='ArrowRight'){e.preventDefault();opts[(i+1+opts.length)%opts.length]?.focus()}else if(e.key==='ArrowUp'||e.key==='ArrowLeft'){e.preventDefault();opts[(i-1+opts.length)%opts.length]?.focus()}});
window.addEventListener('resize',()=>{if(!bgMenu.classList.contains('hidden'))placeBgMenu()});
window.addEventListener('scroll',()=>{if(!bgMenu.classList.contains('hidden'))placeBgMenu()},{passive:true});
themeBtn?.addEventListener('click',()=>setTimeout(paintBg,0));
/* The footer scripture link opens the English or Spanish scriptures site. */
function labelFooter(){const a=$('ddScripturesLink');if(a)a.href='https://www.churchofjesuschrist.org/study/scriptures?lang='+(es()?'spa':'eng')}
labelFooter();
$('v12Language')?.addEventListener('click',()=>{setTimeout(labelBg,40);setTimeout(labelFooter,40)});
labelBg();

/* Persistent section navigation. */
const sections=document.createElement('nav');sections.className='dd-sections';sections.setAttribute('aria-label','Sections');
topNav.appendChild(sections);
function renderNav(){
 sections.innerHTML=NAV.map(([gEn,gEs,items])=>'<div class="dd-group"><span class="dd-group-label">'+L(gEn,gEs)+'</span>'+
  items.map(([id,en,sp])=>'<button type="button" data-dd-go="'+id+'">'+L(en,sp)+'</button>').join('')+'</div>').join('');
 sections.querySelectorAll('[data-dd-go]').forEach(b=>b.onclick=()=>{tab(b.dataset.ddGo);window.scrollTo({top:0,behavior:'smooth'})});
 markActive();
}
function current(){const s=[...document.querySelectorAll('main>section')].find(x=>!x.classList.contains('hidden'));return s?s.id:'home'}
function markActive(){
 const id=current();document.body.classList.toggle('dd-home',id==='home');document.body.dataset.ddSection=id;
 sections.querySelectorAll('[data-dd-go]').forEach(b=>{const on=b.dataset.ddGo===id;b.classList.toggle('active',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 const active=sections.querySelector('.active');if(active&&active.scrollIntoView&&window.innerWidth<760)active.scrollIntoView({block:'nearest',inline:'center'});const homeBtn=document.getElementById('v12Home');if(homeBtn){if(id==='home')homeBtn.setAttribute('aria-current','page');else homeBtn.removeAttribute('aria-current')}
}
const oldTab=tab;window.tab=function(id){const r=oldTab.apply(this,arguments);markActive();return r};
new MutationObserver(markActive).observe(document.querySelector('main'),{subtree:false,childList:false,attributes:true,attributeFilter:['class']});
document.querySelectorAll('main>section').forEach(s=>new MutationObserver(markActive).observe(s,{attributes:true,attributeFilter:['class']}));
$('v12Language')?.addEventListener('click',()=>setTimeout(renderNav,30));
renderNav();


/* Home: choosing Discover / Go deeper / My study opens its own screen instead of a list below the cards. */
const DESC={cfm:['This week’s Come Follow Me lesson, linked to topics and search','La lección Ven, sígueme de esta semana, enlazada a temas y búsqueda'],explore:['Pick a theme and read curated passages','Elige un tema y lee pasajes seleccionados'],map:['See how topics connect in a constellation','Mira cómo se conectan los temas en una constelación'],search:['Search the full text for a word or phrase','Busca una palabra o frase en todo el texto'],research:['Apply five study lenses to example topics and two worked examples','Aplica cinco enfoques de estudio a temas de ejemplo y a dos ejemplos desarrollados'],linguistic:['Compare Book of Mormon voices, women of scripture, and modern voices','Compara voces del Libro de Mormón, mujeres de las Escrituras y voces modernas'],idiolects:['A lesson on dialects, idiolects, and how the Spirit speaks to you','Una lección sobre dialectos, idiolectos y cómo te habla el Espíritu'],path:['Follow a ready-made path step by step','Sigue paso a paso una ruta preparada'],builder:['Choose topics and build your own path','Elige temas y crea tu propia ruta'],quiz:['Match scriptures to their topics','Relaciona escrituras con sus temas'],journal:['Write and save your reflections','Escribe y guarda tus reflexiones'],saved:['Read the verses you saved','Lee los versículos que guardaste'],savior:['Explore 125 languages and how they name the Savior','Explora 125 lenguas y cómo nombran al Salvador']};
const groupPanel=$('v12GroupPanel');
function decorate(){if(!groupPanel)return;groupPanel.querySelectorAll('[data-v12-go]').forEach(b=>{const d=DESC[b.dataset.v12Go],span=b.querySelector('span');if(d&&span){const t=L(d[0],d[1])+' →';if(span.textContent!==t)span.textContent=t}})}
let groupPushed=false;
function openGroup(g){document.body.classList.add('dd-group-open');document.body.dataset.ddGroup=g||'';decorate();window.scrollTo({top:0});try{if(!history.state||!history.state.ddGroup){history.pushState({ddGroup:g},'');groupPushed=true}}catch(e){}}
function closeGroup(fromPop){if(!document.body.classList.contains('dd-group-open'))return;document.body.classList.remove('dd-group-open');groupPanel?.classList.add('hidden');document.querySelector('.v12-choice-grid')?.classList.remove('hidden');window.scrollTo({top:0});if(fromPop){groupPushed=false}else if(groupPushed){groupPushed=false;try{history.back()}catch(e){}}}
document.querySelectorAll('[data-v12-group]').forEach(b=>b.addEventListener('click',()=>setTimeout(()=>openGroup(b.dataset.v12Group),0)));
groupPanel?.addEventListener('click',e=>{if(e.target.closest('#v12Back'))closeGroup(false);else if(e.target.closest('[data-v12-go]')){document.body.classList.remove('dd-group-open')}});
$('v12Home')?.addEventListener('click',()=>closeGroup(false));
brand.addEventListener('click',()=>closeGroup(false));
window.addEventListener('popstate',()=>{groupPushed=false;closeGroup(true)});
if(groupPanel)new MutationObserver(decorate).observe(groupPanel,{childList:true,subtree:true,characterData:true});
/* Safety net: whenever the group list becomes visible by any route, show it as its own screen. */
if(groupPanel)new MutationObserver(()=>{const shown=!groupPanel.classList.contains('hidden');const open=document.body.classList.contains('dd-group-open');if(shown&&!open){const t=groupPanel.querySelector('.v12-group-title')?.textContent||'';const g=[...document.querySelectorAll('[data-v12-group]')].find(b=>b.querySelector('strong')?.textContent===t)?.dataset.v12Group;openGroup(g)}else if(!shown&&open){document.body.classList.remove('dd-group-open')}}).observe(groupPanel,{attributes:true,attributeFilter:['class']});
if(groupPanel&&!groupPanel.classList.contains('hidden'))openGroup();

/* Research: fold the comparison studio and difficult questions; the two worked examples are folds too. */
const research=document.querySelector('#research .panel');
if(research){
 const researchHead=t=>[...research.querySelectorAll(':scope>h3')].find(h=>h.textContent.trim()===t)||null;
 function fold(head,content){const d=document.createElement('details');d.className='dd-fold';const s=document.createElement('summary');if(head)s.appendChild(head);d.appendChild(s);(content||[]).forEach(el=>{if(el)d.appendChild(el)});research.appendChild(d);return d}
 const compareHead=researchHead('Scripture Comparison Studio');
 if(compareHead&&$('v10CompareA')){
  const intro=compareHead.nextElementSibling&&compareHead.nextElementSibling.matches('p')?compareHead.nextElementSibling:null;
  const row=document.createElement('div');row.className='dd-compare-row';
  ['v10CompareA','v10CompareB','v10CompareBtn'].forEach(id=>{const el=$(id);if(el)row.appendChild(el)});
  fold(compareHead,[intro,row,$('v10CompareOutput')]);
 }
 const questionsHead=researchHead('Difficult questions');
 if(questionsHead&&$('v10Questions'))fold(questionsHead,[$('v10Questions')]);
 research.querySelectorAll('details.v19-disclosure').forEach(d=>{if(!d.querySelector('select,button,#v10Questions,#v10CompareOutput,#v10ZionStages,#v10ImperfectionChoices'))d.remove()});
 research.querySelectorAll('.v10-two').forEach(x=>{if(!x.querySelector('select,div,p,button'))x.remove()});
}
})();
