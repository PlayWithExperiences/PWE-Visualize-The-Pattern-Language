import {groupFor,encodeAtlas} from './atlas/compose.js?v=c3e3689ea6ba';
import {patterns} from './data/patterns.js?v=c3e3689ea6ba';
import {normalize, defaults, encode, decode, buildScene} from './model.js?v=c3e3689ea6ba';
import {renderScene} from './scene.js?v=c3e3689ea6ba';
import {createWalk} from './walk.js?v=c3e3689ea6ba';
import {normalizeSun,sampleSun,formatHour} from './sun.js?v=c3e3689ea6ba';
import {getLang,setLang,withLang,formatPatternName,patternTitle,homeUI} from './i18n.js?v=c3e3689ea6ba';
import {trContent} from './i18n-content.js?v=c3e3689ea6ba';

const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let lang=setLang(getLang(),{syncUrl:false});
const t=()=>homeUI[lang];

let {state,error}=decode(location.hash),focus=115,angle=-35,plan=false,cutaway=true,catalog=[],saved=null;
let walking=false,freeCamera=false,walker=null,lastPose=null,lastFree=false;
const STORAGE='pwe-pattern-language:v1';
const presets={garden:defaults,quiet:{...defaults,ids:[105,112,127,159,179,180]},social:{...defaults,ids:[105,106,112,115,159,163,171]},cooking:{...defaults,ids:[105,112,115,127,139,147,159,185,199,201,250,251]},light:{...defaults,ids:[105,115,159,171,179,180,190,200,222,223,238,239]},arrival:{...defaults,ids:[105,106,112,115,163,171,242,245,250,251]},blank:{...defaults,ids:[]}};
let initErrorKey=error?'invalidHash':null;
try{const v=localStorage.getItem(STORAGE);if(v){const parsed=decode(v);if(parsed.error)initErrorKey='corruptSaved';else saved=parsed.state;}}catch{initErrorKey='noStorage';}
const say=text=>{$('status').textContent=text;};

function applyStaticUI(){
 const ui=t(),indexHref=withLang('./',lang);
 document.title=ui.title;
 document.querySelector('meta[name="description"]')?.setAttribute('content',ui.metaDesc);
 $('brand-link').setAttribute('aria-label',ui.brandAria);
 $('brand-link').setAttribute('href',indexHref);
 $('brand-name').textContent=ui.brandName;
 $('matrix-trigger')?.setAttribute('aria-label',lang==='en'?'PWE Artifacts':'PWE 制品');
 window.PWEMatrix?.init().setLang(lang);
 $('catalog-open').innerHTML=ui.navCatalog;
 $('about-open').textContent=ui.navAbout;
 $('lang-toggle').textContent=ui.langToggle;
 $('lang-toggle').setAttribute('aria-label',ui.langToggleAria);
 $('intro-eyebrow').textContent=ui.eyebrow;
 $('intro-title').innerHTML=ui.heroH1;
 $('intro-lead').textContent=ui.heroLead;
 $('edition-title').textContent=ui.editionTitle;
 $('edition-meta').textContent=ui.editionMeta;
 $('panel-select').innerHTML=ui.panelSelect;
 $('preset-label').textContent=ui.presetLabel;
 for(const opt of $('preset').options)if(ui.presets[opt.value])opt.textContent=ui.presets[opt.value];
 $('pattern-filter-text').textContent=ui.filterLabel;
 $('pattern-filter').querySelector('option[value="all"]').textContent=ui.filterAll;
 $('pattern-filter').querySelector('option[value="new"]').textContent=ui.filterNew;
 $('catalog-bottom').innerHTML=ui.catalogBottom;
 $('canvas-panel').setAttribute('aria-label',ui.canvasAria);
 $('view-group').setAttribute('aria-label',ui.viewAria);
 $('view-3d').textContent=ui.view3d;$('view-plan').textContent=ui.viewPlan;$('view-walk').textContent=ui.viewWalk;$('view-free').textContent=ui.viewFree;
 $('cutaway-label').textContent=ui.cutaway;
 $('scene-label-text').textContent=ui.sceneLabel;
 $('sun-prefix').textContent=ui.sunPrefix;
 $('sun-mode-text').textContent=ui.sunModeLabel;$('sun-mode').setAttribute('aria-label',ui.sunModeAria);
 $('sun-mode').querySelector('option[value="time"]').textContent=ui.sunModeTime;
 $('sun-mode').querySelector('option[value="manual"]').textContent=ui.sunModeManual;
 $('sun-time-text').textContent=ui.sunTimeLabel;$('sun-time').setAttribute('aria-label',ui.sunTimeLabel);
 $('sun-rate-text').textContent=ui.sunRateLabel;$('sun-rate').setAttribute('aria-label',ui.sunRateLabel);
 $('sun-azimuth-text').textContent=ui.sunAzimuthLabel;$('sun-azimuth').setAttribute('aria-label',ui.sunAzimuthLabel);
 $('sun-elevation-text').textContent=ui.sunElevationLabel;$('sun-elevation').setAttribute('aria-label',ui.sunElevationLabel);
 $('sun-compass-hint').textContent=ui.sunCompassHint;
 $('walk-pad').setAttribute('aria-label',ui.walkPadAria);
 const keyLabels={arrowleft:ui.keyLeft,w:ui.keyForward,arrowright:ui.keyRight,a:ui.keyStrafeLeft,s:ui.keyBack,d:ui.keyStrafeRight,q:ui.keyDown,e:ui.keyUp};
 for(const b of document.querySelectorAll('[data-walk-key]'))b.setAttribute('aria-label',keyLabels[b.dataset.walkKey]||'');
 $('walk-fullscreen').textContent=document.fullscreenElement?ui.walkExitFs:ui.walkFs;
 if(!lastPose)$('walk-location').textContent=ui.walkLocationInit;
 $('scene-model-meta').textContent=ui.sceneModelMeta;
 $('metric-indoor').textContent=ui.metricIndoor;
 $('metric-court').textContent=ui.metricCourt;
 $('metric-modes').textContent=ui.metricModes;
 $('save').textContent=ui.saveBtn;$('compare').textContent=ui.compareBtn;$('share').textContent=ui.shareBtn;
 $('share-fallback-label').textContent=ui.shareFallbackLabel;
 $('inspector-heading').innerHTML=ui.inspectorHeading;
 $('params-heading').textContent=ui.paramsHeading;
 $('param-width-label').textContent=ui.paramWidth;$('width').setAttribute('aria-label',ui.paramWidth);
 $('param-depth-label').textContent=ui.paramDepth;$('depth').setAttribute('aria-label',ui.paramDepth);
 $('param-court-label').textContent=ui.paramCourt;$('court').setAttribute('aria-label',ui.paramCourt);
 $('param-seat-label').textContent=ui.paramSeat;$('seat').setAttribute('aria-label',ui.paramSeat);
 $('reading-tag').textContent=ui.readingTag;$('reading-body').textContent=ui.readingBody;$('reset').textContent=ui.resetScheme;
 $('footer-book').innerHTML=ui.footerBook;$('footer-official').textContent=ui.footerOfficial;
 $('catalog-eyebrow').textContent=ui.catalogEyebrow;$('catalog-title').textContent=ui.catalogTitle;
 $('catalog-close').setAttribute('aria-label',ui.catalogCloseAria);
 $('catalog-note').innerHTML=ui.catalogNote(indexHref);
 $('search').setAttribute('placeholder',ui.catalogSearchPlaceholder);$('search').setAttribute('aria-label',ui.catalogSearchAria);
 $('scale').setAttribute('aria-label',ui.catalogScaleAria);
 $('scale').querySelector('option[value="all"]').textContent=ui.scaleAll;
 $('scale').querySelector('option[value="town"]').textContent=ui.scaleTown;
 $('scale').querySelector('option[value="building"]').textContent=ui.scaleBuilding;
 $('scale').querySelector('option[value="construction"]').textContent=ui.scaleConstruction;
 $('scale').querySelector('option[value="interactive"]').textContent=ui.scaleInteractive;
 $('about-title').textContent=ui.aboutTitle;$('about-close').setAttribute('aria-label',ui.aboutCloseAria);
 $('about-body').innerHTML=ui.aboutHtml(indexHref);
 $('compare-eyebrow').textContent=ui.compareEyebrow;$('compare-title').textContent=ui.compareTitle;
 $('compare-close').setAttribute('aria-label',ui.compareCloseAria);
 $('restore').textContent=ui.restoreBtn;
}

function updateWalkLocation(pose,isFree){
 lastPose=pose;lastFree=isFree;
 const ui=t();
 const inside=pose.x>=0&&pose.x<=state.width&&pose.y>=0&&pose.y<=state.depth;
 const garden=state.ids.includes(115)&&pose.x>state.width-state.court&&(state.ids.includes(105)?pose.y>state.depth-state.court:pose.y<state.court);
 const dir=ui.compass[((Math.round(pose.yaw/(Math.PI/4))%8)+8)%8];
 $('walk-location').textContent=ui.walkLocation(isFree,pose.z.toFixed(1),dir,inside&&!garden);
}

function draw(){
 const ui=t();
 $('scene').hidden=walking;$('walk-scene').hidden=!walking;
 if(walking){
  try{
   if(!walker)walker=createWalk($('walk-canvas'),message=>{const msg=trContent(message,lang);say(msg);$('walk-location').textContent=msg;},updateWalkLocation,settings=>{state.sun=settings;syncSunControls();});
   walker.update(buildScene(state),{freeMode:freeCamera});walker.start();
   if(lastPose)updateWalkLocation(lastPose,freeCamera);
  }catch(e){walking=false;say(trContent(e.message,lang));$('scene').hidden=false;$('walk-scene').hidden=true;}
 }
 if(!walking){walker?.stop();$('scene').innerHTML=renderScene(state,{angle,plan,cutaway,focus,lang});}
 const m=buildScene(state).metrics;
 $('area-value').textContent=m.indoorArea;$('garden-value').textContent=Number(m.courtArea.toFixed(2));$('mode-value').textContent=m.selected;
 $('selected-count').textContent=m.selected+' / '+patterns.length;$('scheme-number').textContent=String(m.selected).padStart(2,'0');
 $('scene-hint').textContent=walking?(freeCamera?ui.hintFree:ui.hintWalk):plan?ui.hintPlan:ui.hintOrbit;
 $('scene').setAttribute('aria-label',plan?ui.sceneAriaPlan:ui.sceneAria3d);
 $('view-3d').setAttribute('aria-pressed',!plan&&!walking);$('view-plan').setAttribute('aria-pressed',plan&&!walking);$('view-walk').setAttribute('aria-pressed',walking&&!freeCamera);$('view-free').setAttribute('aria-pressed',walking&&freeCamera);$('cutaway').disabled=plan||walking;$('cutaway').closest('label').hidden=walking;
 $('reset-view').textContent=walking?(freeCamera?ui.resetFree:ui.resetWalk):ui.resetView;
 $('walk-home').textContent=freeCamera?ui.freeHome:ui.walkHome;
 $('walk-canvas').setAttribute('aria-label',freeCamera?ui.walkCanvasAriaFree:ui.walkCanvasAriaWalk);
 document.querySelector('.walk-help').innerHTML=freeCamera?ui.walkHelpFree:ui.walkHelpWalk;
 for(const item of document.querySelectorAll('[data-flight]'))item.hidden=!freeCamera;
 syncSunControls();
 $('compare').disabled=!saved;
}

function renderList(){
 const ui=t();
 const active=document.activeElement;const toggle=active?.dataset.toggle;const selected=active?.dataset.focus;
 $('pattern-list').innerHTML=patterns.filter(p=>$('pattern-filter').value!=='new'||p.batch===2).map(p=>{
  const title=patternTitle(p,lang);
  return `<div class="pattern-row ${p.id===focus?'focused':''}"><input type="checkbox" data-toggle="${p.id}" ${state.ids.includes(p.id)?'checked':''} aria-label="${esc(ui.applyAria(title))}"><button class="pattern-name" data-focus="${p.id}" aria-pressed="${p.id===focus}"><small>${String(p.id).padStart(3,'0')}</small><span>${esc(title)}</span></button></div>`;
 }).join('');
 if(toggle)$('pattern-list').querySelector(`[data-toggle="${toggle}"]`)?.focus({preventScroll:true});
 else if(selected)$('pattern-list').querySelector(`[data-focus="${selected}"]`)?.focus({preventScroll:true});
}

function detail(){
 const ui=t();
 const p=patterns.find(p=>p.id===focus), entry=catalog.find(c=>c.id===focus);
 const title=patternTitle(p,lang);
 const sub=lang==='en'?`Pattern #${p.id} · ${p.tagEn}`:(entry?.name||'A PATTERN LANGUAGE');
 const question=lang==='en'?p.questionEn:p.question;
 const idea=lang==='en'?p.ideaEn:p.idea;
 const effect=lang==='en'?p.effectEn:p.effect;
 const tradeoff=lang==='en'?p.tradeoffEn:p.tradeoff;
 const atlasHref=withLang('./'+encodeAtlas({group:groupFor(p.id).key,ids:[p.id],focus:p.id,view:'single'}),lang);
 $('pattern-detail').innerHTML=`<div class="pattern-id">${p.id}</div><h3 class="detail-title">${esc(title)}</h3><p class="detail-en">${esc(sub)}</p><p class="detail-question">${esc(question)}</p><p class="detail-idea">${esc(idea)}</p><div class="effect"><strong>${esc(ui.effectHeading(state.ids.includes(p.id)))}</strong><p>${esc(effect)}</p></div><p class="tradeoff">${esc(tradeoff)}</p><p><a class="text-link" href="${atlasHref}">${esc(ui.fullLabLink)}</a></p><span class="related-label">${esc(ui.relatedLabel)}</span><div class="related">${p.related.map(id=>{const rp=patterns.find(x=>x.id===id);return `<button data-focus="${id}">${id} ${esc(patternTitle(rp,lang))}</button>`;}).join('')}</div>`;
}

function controls(){
 const ui=t();
 for(const key of ['width','depth','court','seat']){$(key).value=state[key];$(key+'-out').textContent=state[key]+' m';}
 $('seat').disabled=!state.ids.includes(180);
 $('parameter-note').textContent=state.ids.includes(115)?ui.paramNoteCourt:ui.paramNoteRect;
}

function update({push=true}={}){
 state=normalize(state);renderList();detail();controls();draw();
 if(push){history.replaceState(null,'',location.pathname+location.search+encode(state));$('preset').value='custom';$('share-fallback').hidden=true;}
}

function setFocus(id){focus=id;renderList();detail();draw();}

$('lang-toggle').onclick=()=>{
 lang=setLang(lang==='en'?'zh':'en',{syncUrl:true});
 applyStaticUI();
 renderList();detail();controls();draw();
 if(catalog.length)catalogRender();
};

$('pattern-filter').onchange=renderList;
$('pattern-list').addEventListener('change',e=>{const id=Number(e.target.dataset.toggle);if(!id)return;state.ids=e.target.checked?[...state.ids,id]:state.ids.filter(n=>n!==id);focus=id;update();say(t().toggledStatus(patternTitle(patterns.find(p=>p.id===id),lang),e.target.checked));});
document.addEventListener('click',e=>{const target=e.target.closest('[data-focus]');if(target)setFocus(Number(target.dataset.focus));const close=e.target.closest('[data-close]');if(close)$(close.dataset.close).close();});
$('preset').addEventListener('change',()=>{const key=$('preset').value;if(!presets[key])return;state=normalize({...presets[key],sun:state.sun});focus=({garden:115,quiet:179,social:163,cooking:139,light:222,arrival:242,blank:115})[key];update();$('preset').value=key;say(t().presetLoaded);});
for(const key of ['width','depth','court','seat'])$(key).addEventListener('input',()=>{state[key]=Number($(key).value);update();});
$('view-3d').onclick=()=>{walking=false;plan=false;state.sun.playing=false;draw();};$('view-plan').onclick=()=>{walking=false;plan=true;state.sun.playing=false;draw();};
$('view-free').onclick=()=>{walking=true;freeCamera=true;plan=false;draw();if(walking)$('walk-canvas').focus({preventScroll:true});};
$('view-walk').onclick=()=>{walking=true;freeCamera=false;plan=false;draw();if(walking)$('walk-canvas').focus({preventScroll:true});};$('cutaway').onchange=()=>{cutaway=$('cutaway').checked;draw();};$('reset-view').onclick=()=>{angle=-35;if(walking){walker?.reset();$('walk-canvas').focus({preventScroll:true});}draw();};
$('walk-home').onclick=()=>{walker?.reset();$('walk-canvas').focus({preventScroll:true});};
document.addEventListener('fullscreenchange',()=>{$('walk-fullscreen').textContent=document.fullscreenElement?t().walkExitFs:t().walkFs;});
$('walk-fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('walk-scene').requestFullscreen();$('walk-canvas').focus({preventScroll:true});}catch{say(t().fsUnsupported);}};
for(const button of document.querySelectorAll('[data-walk-key]')){
 const key=button.dataset.walkKey;
 button.addEventListener('pointerdown',e=>{button.focus({preventScroll:true});button.setPointerCapture(e.pointerId);walker?.key(key,true);});
 for(const event of ['pointerup','pointercancel','lostpointercapture','blur'])button.addEventListener(event,()=>walker?.key(key,false));
 button.addEventListener('click',e=>{if(e.detail===0)walker?.step(key);});
}

let drag=null;
$('scene').addEventListener('pointerdown',e=>{if(plan||walking)return;drag={x:e.clientX,angle};$('scene').setPointerCapture(e.pointerId);});
$('scene').addEventListener('pointermove',e=>{if(!drag)return;angle=drag.angle+(e.clientX-drag.x)*.35;draw();});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])$('scene').addEventListener(ev,()=>drag=null);
$('scene').addEventListener('keydown',e=>{if(plan||walking)return;if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();angle+=e.key==='ArrowLeft'?-10:10;draw();}});
$('save').onclick=()=>{try{localStorage.setItem(STORAGE,encode(state));saved=decode(encode(state)).state;draw();say(t().savedOk);}catch{say(t().saveFail);}};
$('compare').onclick=()=>{
 if(!saved)return;
 const ui=t();
 $('comparison').innerHTML=[[ui.compareSaved,saved],[ui.compareCurrent,state]].map(([title,s])=>{const m=buildScene(s).metrics;return `<section class="compare-scene"><h3>${esc(title)}</h3>${renderScene(s,{angle,plan,cutaway,lang})}<p>${esc(ui.compareMetrics(m.indoorArea,Number(m.courtArea.toFixed(2)),s.ids.length))}</p><p>${s.ids.length?s.ids.map(id=>esc(patternTitle(patterns.find(p=>p.id===id),lang))).join(' / '):esc(ui.compareNone)}</p><p>${esc(ui.compareDims(s.width,s.depth,s.court,s.seat))}</p><p>${esc(ui.compareSun(s.sun.mode,formatHour(s.sun.hour),s.sun.azimuth,s.sun.elevation))}</p></section>`;}).join('');
 $('compare-dialog').showModal();
};
$('restore').onclick=()=>{state=normalize(saved);update();$('compare-dialog').close();say(t().restoredOk);};
$('share').onclick=async()=>{
 const url=new URL(location.href);url.hash=encode(state);
 try{await navigator.clipboard.writeText(url.href);say(t().shareCopied);}
 catch{$('share-fallback').hidden=false;$('share-url').value=url.href;$('share-url').select();say(t().shareFallback);}
};
$('reset').onclick=()=>{state=normalize(defaults);focus=115;angle=-35;update();$('preset').value='garden';say(t().resetDone);};
window.addEventListener('hashchange',()=>{const result=decode(location.hash);state=result.state;update({push:false});$('preset').value='custom';say(result.error?t().invalidHash:t().loadedFromLink);});

function catalogRender(){
 const ui=t();
 const query=$('search').value.trim().toLowerCase(), scale=$('scale').value;
 const scaleNames={town:lang==='en'?'Towns':'城镇',building:lang==='en'?'Buildings':'建筑',construction:lang==='en'?'Construction':'建造'};
 const matches=catalog.filter(c=>{
  const p=patterns.find(x=>x.id===c.id);
  return (scale==='all'||c.scale===scale||(scale==='interactive'&&p))&&`${c.id} ${c.name} ${formatPatternName(c.name)} ${c.zh||''} ${p?.zh||''} ${p?.en||''} ${p?.questionEn||''} ${p?.ideaEn||''}`.toLowerCase().includes(query);
 });
 $('catalog-count').textContent=ui.catalogCount(matches.length);
 $('catalog-results').innerHTML=matches.length?matches.map(c=>{
  const p=patterns.find(x=>x.id===c.id);
  const title=lang==='en'?(p?.en||formatPatternName(c.name)):(p?.zh||c.zh||c.name);
  const sub=lang==='en'?`Pattern #${c.id} · ${scaleNames[c.scale]||c.scale}`:c.name;
  return `<article class="catalog-item"><span>${String(c.id).padStart(3,'0')}</span><div><h3>${esc(title)}</h3><p>${esc(sub)}</p></div>${p?`<button data-explore="${c.id}">${esc(ui.catalogExplore)}</button>`:`<span class="index-only">${esc(ui.catalogIndexOnly)}</span>`}</article>`;
 }).join(''):`<p class="catalog-note">${esc(ui.catalogEmpty)}</p>`;
}

async function loadCatalog(){
 try{const res=await fetch('./data/catalog.json?v=c3e3689ea6ba');if(!res.ok)throw Error('HTTP '+res.status);catalog=await res.json();if(catalog.length!==253)throw Error('Unexpected catalog count');catalogRender();detail();}
 catch(e){const ui=t();$('catalog-count').textContent=ui.catalogFailTitle;$('catalog-results').innerHTML=`<p>${esc(ui.catalogFailBody)}<button id="retry-catalog" class="secondary">${esc(ui.catalogRetry)}</button></p>`;$('retry-catalog').onclick=loadCatalog;say(ui.catalogFailStatus(e.message));}
}

const openCatalog=()=>{$('catalog-dialog').showModal();$('search').focus();};
$('catalog-open').onclick=openCatalog;$('catalog-bottom').onclick=openCatalog;$('about-open').onclick=()=>$('about-dialog').showModal();
$('search').oninput=catalogRender;$('scale').onchange=catalogRender;
$('catalog-results').onclick=e=>{const b=e.target.closest('[data-explore]');if(b){setFocus(Number(b.dataset.explore));$('catalog-dialog').close();$('pattern-detail').scrollIntoView({block:'nearest',behavior:'smooth'});}};

function syncSunControls(){
 const ui=t(),sun=normalizeSun(state.sun),sample=sampleSun(sun);
 $('sun-mode').value=sun.mode;
 $('sun-time-controls').hidden=sun.mode!=='time';$('sun-manual-controls').hidden=sun.mode!=='manual';
 $('sun-time').value=Math.floor(sun.hour*60);$('sun-time-out').textContent=formatHour(sun.hour);
 $('sun-rate').value=sun.rate;$('sun-rate-out').textContent=sun.rate+ui.rateUnit;
 for(const key of ['azimuth','elevation']){$('sun-'+key).value=sun[key];$('sun-'+key+'-out').textContent=sun[key]+'°';}
 $('sun-play').textContent=sun.playing?ui.sunPause:ui.sunPlay;$('sun-play').setAttribute('aria-pressed',sun.playing);
 $('sun-summary').textContent=sun.mode==='time'?formatHour(sun.hour):ui.sunManualSummary;
 $('sun-description').textContent=(sun.mode==='time'?ui.sunDescTime:ui.sunDescManual)+(sample.elevation<0?ui.sunNightSuffix:'');
}

function applySun(){
 state.sun=normalizeSun(state.sun);walker?.setLighting(state.sun);syncSunControls();
 history.replaceState(null,'',location.pathname+location.search+encode(state));
}

$('sun-mode').onchange=()=>{state.sun.mode=$('sun-mode').value;state.sun.playing=false;applySun();};
$('sun-time').oninput=()=>{state.sun.hour=Number($('sun-time').value)/60;state.sun.playing=false;applySun();};
$('sun-rate').oninput=()=>{state.sun.rate=Number($('sun-rate').value);applySun();};
for(const key of ['azimuth','elevation'])$('sun-'+key).oninput=()=>{state.sun[key]=Number($('sun-'+key).value);applySun();};
$('sun-play').onclick=()=>{state.sun.playing=!state.sun.playing;applySun();};

applyStaticUI();
update({push:false});if(location.hash)$('preset').value='custom';say(initErrorKey?t()[initErrorKey]:t().initialHint);loadCatalog();
