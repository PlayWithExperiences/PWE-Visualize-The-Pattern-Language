import {defaultSun,formatHour} from './sun.js?v=c3e3689ea6ba';
import {groups,groupFor,compose,normalizeIds,toggleId,encodeAtlas,decodeAtlas,alternatives,influences} from './atlas/compose.js?v=c3e3689ea6ba';
import {esc} from './atlas/primitives.js?v=c3e3689ea6ba';
import {getLang,setLang,withLang,formatPatternName,patternTitle,groupName,groupDesc,indexUI,indexPresetsEn} from './i18n.js?v=c3e3689ea6ba';
import {trContent} from './i18n-content.js?v=c3e3689ea6ba';

const $=s=>document.querySelector(s),storageKey='pwe-pattern-language:atlas:v1';
const presets={region:[['城镇与乡野',[2,3,4,6,7]],['地方自主',[1,2,7]]],city:[['多中心慢行城市',[9,10,16,18,20,21,22]],['邻里的身份与边界',[8,12,13,14,15,24,25]]],neighborhood:[['可以步行的日常',[30,31,37,52,53,54,60,67,68]],['学习与共同服务',[41,43,44,45,46,47,48]],['花园里的邻里生活',[60,63,64,69,70,71,72,73,74]]],institution:[['共享与个人',[75,79,88,89,94]],['小团队与公共街道',[80,81,82,83,85,87,92,93]]],site:[['有生活的庭院',[104,105,106,110,112,115,119,120,125,126]],['沿街的建筑群',[95,98,99,100,102,103,108,122,124]]],plan:[['家庭的共享核心',[127,128,129,136,137,138,139,143,147]],['工作与来访',[130,146,148,149,150,151,152,157]]],edge:[['从屋内到花园',[159,160,161,163,168,171,173,174,176,177]],['种植与照料',[169,170,172,175,177,178]]],room:[['围坐与窗边',[179,180,181,182,185,190,193,200,201]],['睡眠与私人角落',[187,188,189,190,196,198,203,204]],['明亮的工作与烹饪',[183,184,192,194,199,200]]],construction:[['开口与柔和光线',[221,222,223,225,236,237,238,239,240]],['房间与结构构想',[205,209,210,211,212,217,219,229]],['材料与表面',[207,218,233,234,235,240]]],finish:[['门前的停留',[241,242,243,244,245,246,247]],['一个人的生活痕迹',[248,249,250,251,252,253]]]};
const invalidInitialHash=location.hash.startsWith('#atlas=')&&!decodeAtlas(location.hash);
let lang=setLang(getLang(),{syncUrl:false});
let guides,relations,saved=null,state=decodeAtlas(location.hash)||{group:'site',ids:[104,105,106,110,112,115,119,120,125,126],focus:115,view:'combined',surface:'3d',camera:'free',sun:{...defaultSun}};
let worldViewer=null,worldImport=null,worldRequest=0,disposeComparison=null;
const t=()=>indexUI[lang];

function applyStaticUI(){
 const ui=t();
 document.title=ui.title;
 document.querySelector('meta[name="description"]')?.setAttribute('content',ui.metaDesc);
 $('#brand-link').setAttribute('aria-label',ui.brandAria);
 $('#brand-link').setAttribute('href',withLang('./',lang));
 $('#brand-name').textContent=ui.brandName;
 $('#matrix-trigger')?.setAttribute('aria-label',lang==='en'?'PWE Artifacts':'PWE 制品');
 window.PWEMatrix?.init().setLang(lang);
 $('#nav-home').textContent=ui.navHome;
 $('#about').textContent=ui.navAbout;
 $('#lang-toggle').textContent=ui.langToggle;
 $('#lang-toggle').setAttribute('aria-label',ui.langToggleAria);
 for(const a of document.querySelectorAll('[data-cross-link]'))a.setAttribute('href',withLang(a.dataset.crossLink,lang));
 $('#intro-eyebrow').textContent=ui.eyebrow;
 $('#intro-title').innerHTML=ui.heroH1;
 $('#intro-lead').textContent=ui.heroLead;
 $('#edition-count').textContent=ui.editionCount;
 $('#edition-sub').textContent=ui.editionSub;
 $('#edition-meta').textContent=ui.editionMeta;
 $('#scale-bar').setAttribute('aria-label',ui.scaleBarAria);
 $('#catalog-heading').textContent=ui.catalogHeading;
 $('#search').setAttribute('aria-label',ui.searchAria);
 $('#search').setAttribute('placeholder',ui.searchPlaceholder);
 $('#only-selected-label').textContent=ui.onlySelected;
 $('#empty').textContent=ui.emptyList;
 $('#surface-group').setAttribute('aria-label',ui.surfaceAria);
 $('#surface-3d').textContent=ui.surface3d;
 $('#surface-diagram').textContent=ui.surfaceDiagram;
 $('#combined').textContent=ui.combined;
 $('#single').textContent=ui.single;
 $('#baseline-label').textContent=ui.baselineLabel;
 $('#fullscreen').textContent=document.fullscreenElement?ui.exitFullscreen:ui.fullscreen;
 $('#world-panel').setAttribute('aria-label',ui.worldPanelAria);
 $('#cam-free').textContent=ui.camFree;
 $('#cam-walk').textContent=ui.camWalk;
 $('#world-reset').textContent=ui.worldReset;
 $('#world-zoom-group').setAttribute('aria-label',ui.zoomGroupAria);
 $('#world-zoom-in').setAttribute('aria-label',ui.zoomInAria);$('#world-zoom-in').setAttribute('title',ui.zoomInTitle);
 $('#world-zoom-out').setAttribute('aria-label',ui.zoomOutAria);$('#world-zoom-out').setAttribute('title',ui.zoomOutTitle);
 $('#world-cutaway-label').textContent=ui.cutaway;
 $('#world-emphasis-label').textContent=ui.emphasis;
 $('#world-hide-ui').textContent=ui.hideUi;$('#world-hide-ui').setAttribute('title',ui.hideUiTitle);
 $('#world-exit-fullscreen').textContent=ui.worldExitFs;
 $('#world-canvas').setAttribute('aria-label',ui.worldCanvasAria);
 $('#world-sun-prefix').textContent=ui.sunPrefix;
 $('#world-sun-mode-label').textContent=ui.sunModeLabel;
 $('#world-sun-mode option[value="time"]').textContent=ui.sunModeTime;
 $('#world-sun-mode option[value="manual"]').textContent=ui.sunModeManual;
 $('#world-hour-text').textContent=ui.sunHourLabel;$('#world-hour').setAttribute('aria-label',ui.sunHourLabel);
 $('#world-rate-text').textContent=ui.sunRateLabel;$('#world-rate').setAttribute('aria-label',ui.sunRateLabel);
 $('#world-azimuth-text').textContent=ui.sunAzimuthLabel;$('#world-azimuth').setAttribute('aria-label',ui.sunAzimuthLabel);
 $('#world-elevation-text').textContent=ui.sunElevationLabel;$('#world-elevation').setAttribute('aria-label',ui.sunElevationLabel);
 $('#world-night-aid-label').textContent=ui.sunNightAid;
 $('#world-sun-hint').textContent=ui.sunHint;
 const keyLabels={arrowleft:ui.keyLeft,w:ui.keyForward,arrowright:ui.keyRight,a:ui.keyStrafeLeft,s:ui.keyBack,d:ui.keyStrafeRight,q:ui.keyDown,e:ui.keyUp};
 for(const b of document.querySelectorAll('[data-world-key]'))b.setAttribute('aria-label',keyLabels[b.dataset.worldKey]||'');
 $('#world-speed-label').textContent=ui.speedLabel;
 $('#world-help').textContent=ui.worldHelp;
 $('#drawing-caption-meta').textContent=ui.captionMeta;
 $('#preset-label').textContent=ui.presetLabel;
 $('#apply-preset').textContent=ui.applyPreset;
 $('#clear-context').textContent=ui.clearContext;
 $('#save').textContent=ui.saveBtn;
 $('#compare').textContent=ui.compareBtn;
 $('#export').textContent=ui.exportBtn;
 $('#share').textContent=ui.shareBtn;
 $('#share-url').setAttribute('aria-label',ui.shareUrlAria);
 $('#reader-heading').textContent=ui.readerHeading;
 $('#closing-tag').textContent=ui.closingTag;
 $('#closing-text').textContent=ui.closingText;
 $('#closing-link').textContent=ui.closingLink;
 $('#footer-book').innerHTML=ui.footerBook;
 $('#footer-official').textContent=ui.footerOfficial;
 $('#about-close').setAttribute('aria-label',ui.aboutCloseAria);
 $('#about-content').innerHTML=ui.aboutHtml;
 $('#compare-close').setAttribute('aria-label',ui.compareCloseAria);
 $('#compare-title').textContent=ui.compareTitle;
 $('#compare-lead').textContent=ui.compareLead;
 $('#restore').textContent=ui.restoreBtn;
}

function renderWorldEffects(scene){
 const ui=t();
 const local=state.ids.filter(id=>groupFor(id).key===state.group),shown=state.view==='single'?[state.focus]:local;
 $('#effects-title').textContent=ui.worldEffectsTitle(shown.length);
 $('#effects-list').innerHTML=shown.map(id=>{
  const p=guide(id),ob=scene.state.observations?.find(o=>o.id===id)?.observation,mark=scene.landmarks.find(m=>m.id===id);
  const rawLabel=mark?.rawLabel??mark?.label;
  const fallbackPrinciple=lang==='en'?p.principleEn:p.principle;
  const summary=ob?trContent(ob,lang):(rawLabel&&rawLabel!==`#${id}`?trContent(rawLabel,lang):fallbackPrinciple);
  return `<div class="effect"><button data-focus="${id}">#${id} ${esc(patternTitle(p,lang))}</button><p>${esc(summary)}</p><p>${esc(ui.worldEffectTip)}</p></div>`;
 }).join('');
 const others=state.ids.length-local.length;
 $('#context-note').textContent=ui.worldContextNote(others);
 $('#drawing-note').textContent=ui.worldDrawingNote(state.view==='single',state.focus);
}

async function renderWorld(){
 const use3d=state.surface==='3d';$('#surface-3d').setAttribute('aria-pressed',use3d);$('#surface-diagram').setAttribute('aria-pressed',!use3d);$('#drawing').hidden=use3d;$('#world-panel').hidden=!use3d;$('#baseline').disabled=use3d;$('#baseline-control').hidden=use3d;$('#baseline-drawing').hidden=use3d||!$('#baseline').checked;
 if(!use3d){worldRequest++;worldViewer?.hide();return;}
 const request=++worldRequest;
 try{if(!worldViewer){worldImport??=import('./world/viewer.js?v=c3e3689ea6ba');const {createWorldViewer}=await worldImport;if(request!==worldRequest)return;worldViewer=createWorldViewer({onSun:(sun,save)=>{state.sun=sun;if(save)persistURL();},onCamera:camera=>{state.camera=camera;render();},onSelect:select,onTitle:id=>patternTitle(guide(id),lang),onCutaway:value=>{state.cutaway=value;render();},onEmphasis:value=>{state.emphasis=value;render();},onError:status,getLang:()=>lang});}
 if(request!==worldRequest)return;const scene=worldViewer.update(state);worldViewer.show();$('#world-canvas').style.visibility='visible';renderWorldEffects(scene);
 }catch(error){const ui=t();worldViewer?.hide();$('#world-canvas').style.visibility='hidden';$('#world-error').hidden=false;$('#world-error').textContent=ui.worldLoadError(trContent(error.message,lang));status(ui.worldLoadErrorStatus);}
}

const guide=id=>guides.find(p=>p.id===id),status=text=>{$('#status').textContent=text;};
function persistURL(){history.replaceState(null,'',location.pathname+location.search+encodeAtlas(state));}
function select(id){state.focus=id;state.group=groupFor(id).key;render();}
function toggle(id){const rival=alternatives.find(a=>a.includes(id))?.find(n=>state.ids.includes(n)&&n!==id);state.ids=toggleId(state.ids,id);render();if(rival)status(t().replacedRival(id,rival));}
function geometry(result){return JSON.stringify(result.diagram.shapes.filter(s=>s.kind!=='text').map(s=>[s.kind,s.attrs]));}
function activeDiagram(){return compose(state.group,state.view==='single'?[state.focus]:state.ids,state.focus,lang);}
let listedFocus=0,listedQuery='';

function renderList(){
 const ui=t(),q=$('#search').value.trim().toLowerCase(),only=$('#only-selected').checked;
 const filtered=guides.filter(p=>(q?[p.id,p.zh,p.name,formatPatternName(p.name),p.problem,p.principle,p.note||'',p.problemEn||'',p.principleEn||'',p.noteEn||''].join(' ').toLowerCase().includes(q):p.group===state.group)&&(!only||state.ids.includes(p.id)));
 $('#result-count').textContent=ui.resultCount(filtered.length);$('#empty').hidden=filtered.length>0;
 $('#pattern-list').innerHTML=filtered.map(p=>{
  const title=patternTitle(p,lang);
  const gLabel=groupName(groupFor(p.id),lang);
  const sub=lang==='en'?(q?gLabel:''):`${p.name}${q?' · '+gLabel:''}`;
  return `<div class="pattern-row" data-focus="${p.id===state.focus}"><input type="checkbox" data-toggle="${p.id}" aria-label="${esc(ui.applyAria(p.id,title))}" ${state.ids.includes(p.id)?'checked':''}><button data-focus="${p.id}"><span class="num">${String(p.id).padStart(3,'0')}</span>${esc(title)}${sub?`<small>${esc(sub)}</small>`:''}</button></div>`;
 }).join('');
 const list=$('#pattern-list');if(q!==listedQuery)list.scrollTop=0;const focused=list.querySelector('[data-focus="true"]');
 if(focused&&listedFocus!==state.focus){const top=focused.getBoundingClientRect().top-list.getBoundingClientRect().top+list.scrollTop;list.scrollTop=Math.max(0,top-list.clientHeight*.25);}
 listedFocus=state.focus;listedQuery=q;
}

function renderDetail(){
 const ui=t();
 const p=guide(state.focus)||guide(groups.find(g=>g.key===state.group).from);state.focus=p.id;
 const out=relations.edges.filter(([a])=>a===p.id).map(([,b])=>b),incoming=relations.edges.filter(([,b])=>b===p.id).map(([a])=>a);
 const buttons=ids=>ids.map(id=>`<button data-focus="${id}">#${id} ${esc(patternTitle(guide(id),lang))}</button>`).join('');
 const title=patternTitle(p,lang);
 const subtitle=lang==='en'?`Pattern #${p.id} · ${groupName(groupFor(p.id),lang)}`:p.name;
 const problem=lang==='en'?p.problemEn:p.problem;
 const principle=lang==='en'?p.principleEn:p.principle;
 const note=lang==='en'?p.noteEn:p.note;
 $('#detail').innerHTML=`<div><span class="number">${String(p.id).padStart(3,'0')}</span><h3>${esc(title)}</h3><p class="english">${esc(subtitle)}</p><button class="toggle ${state.ids.includes(p.id)?'':'primary'}" data-toggle="${p.id}">${esc(state.ids.includes(p.id)?ui.removeFromScheme:ui.addToScheme)}</button></div><div><h4>${esc(ui.detailProblem)}</h4><p>${esc(problem)}</p><h4>${esc(ui.detailPrinciple)}</h4><p>${esc(principle)}</p>${note?`<p class="note">${esc(note)}</p>`:''}<h4>${esc(ui.detailObserve)}</h4><p>${esc(ui.detailObserveText(groupDesc(groupFor(p.id),lang)))}</p></div><div class="source"><strong>${esc(ui.sourceTitle)}</strong><p>${ui.sourcePages(p.source.pdfPages,p.source.printedStartCandidate,p.source.printedEndCandidate,p.source.solutionPdfPage)}</p><p>${esc(ui.sourceBasis(p.source.reviewBasis))}</p><details><summary>${esc(ui.relationsSummary(out.length,incoming.length))}</summary><p>${esc(ui.relationsNote)}</p><div class="relations">${buttons(out)}</div>${incoming.length?`<details><summary>${esc(ui.relationsIncoming)}</summary><div class="relations">${buttons(incoming)}</div></details>`:''}</details></div>`;
}

function render(){
 const ui=t();
 const group=groups.find(g=>g.key===state.group);if(!guide(state.focus)||groupFor(state.focus).key!==state.group)state.focus=group.from;
 $('#scale-tabs').innerHTML=groups.map(g=>`<button data-group="${g.key}" aria-pressed="${g.key===state.group}">${esc(groupName(g,lang))}<small>${state.ids.filter(id=>groupFor(id).key===g.key).length}/${g.to-g.from+1}</small></button>`).join('');
 renderList();renderDetail();const result=activeDiagram();$('#drawing').innerHTML=result.svg;$('#baseline-drawing').innerHTML=$('#baseline').checked?compose(state.group,[],0,lang).svg:'';$('#baseline-drawing').hidden=!$('#baseline').checked;
 $('#group-title').textContent=groupName(group,lang)+' / '+group.from+'—'+group.to;
 const localCount=state.ids.filter(id=>groupFor(id).key===state.group).length;
 $('#context-count').textContent=ui.contextCount(localCount,state.ids.length);
 $('#single').setAttribute('aria-pressed',state.view==='single');$('#combined').setAttribute('aria-pressed',state.view==='combined');
 $('#drawing-note').textContent=state.view==='single'?ui.drawingNoteSingle(state.focus):(state.ids.includes(state.focus)?ui.drawingNoteReading(state.focus):ui.drawingNoteUnselected(state.focus));
 const foreign=state.ids.filter(id=>groupFor(id).key!==state.group),influencing=foreign.filter(id=>(influences[state.group]||[]).includes(id));
 $('#context-note').textContent=ui.contextNote(foreign.length,influencing,state.group==='site'&&influencing.includes(21),result.localIds.length>12);
 const current=presets[state.group],preset=$('#preset'),previous=preset.dataset.group===state.group?preset.value:'0';
 const local=state.ids.filter(id=>groupFor(id).key===state.group).join(','),matching=current.findIndex(([,ids])=>[...ids].sort((a,b)=>a-b).join(',')===local);
 preset.innerHTML=current.map(([name],i)=>`<option value="${i}">${esc(lang==='en'?(indexPresetsEn[state.group]?.[i]||name):name)}</option>`).join('');preset.value=matching>=0?String(matching):previous;preset.dataset.group=state.group;
 $('#effects-title').textContent=ui.diagramEffectsTitle(result.localIds.length);
 const whole=geometry(result);
 $('#effects-list').innerHTML=result.localIds.map(id=>{
  const p=guide(id),suppressed=state.view==='combined'&&whole===geometry(compose(state.group,state.ids.filter(n=>n!==id),state.focus,lang));
  const note=result.diagram.notes.find(n=>n.id===id)?.text;
  const fallbackPrinciple=lang==='en'?p.principleEn:p.principle;
  return `<div class="effect"><button data-focus="${id}">#${id} ${esc(patternTitle(p,lang))}</button><p>${esc(note||fallbackPrinciple)}</p>${suppressed?`<p class="suppressed">${esc(ui.diagramSuppressed)}</p>`:''}</div>`;
 }).join('')||`<p>${esc(ui.diagramNone)}</p>`;
 persistURL();renderWorld();
}

function loadSaved(){try{const raw=localStorage.getItem(storageKey);if(!raw)return null;const s=decodeAtlas('#atlas='+encodeURIComponent(raw));if(!s)throw Error(t().savedCorrupt);return s;}catch(error){status(t().readSavedFail(error.message));return undefined;}}

async function init(){
 applyStaticUI();
 $('#lang-toggle').onclick=()=>{
  lang=setLang(lang==='en'?'zh':'en',{syncUrl:true});
  applyStaticUI();
  if(guides)render();
 };
 try{[guides,relations]=await Promise.all(['./data/guide-catalog.json?v=c3e3689ea6ba','./data/book-relations.json?v=c3e3689ea6ba'].map(async url=>{const r=await fetch(url);if(!r.ok)throw Error(`${url}: HTTP ${r.status}`);return r.json();}));if(guides.length!==253)throw Error('Incomplete pattern catalog');}catch(error){status(t().loadDataFail(error.message));$('#drawing').textContent=t().loadDataBox;return;}
 document.addEventListener('click',e=>{const tEl=e.target.closest('button');if(!tEl)return;if(tEl.dataset.focus)select(+tEl.dataset.focus);if(tEl.dataset.toggle)toggle(+tEl.dataset.toggle);if(tEl.dataset.group){state.group=tEl.dataset.group;delete state.cutaway;state.focus=groups.find(g=>g.key===state.group).from;render();}if(tEl.classList.contains('close'))tEl.closest('dialog').close();});
 $('#pattern-list').addEventListener('change',e=>{if(e.target.dataset.toggle)toggle(+e.target.dataset.toggle);});
 $('#search').addEventListener('input',renderList);$('#only-selected').addEventListener('change',renderList);
 for(const surface of ['3d','diagram'])$('#surface-'+surface).onclick=()=>{state.surface=surface;state.camera??='free';state.sun??={...defaultSun};render();};
 for(const view of ['single','combined'])$('#'+view).onclick=()=>{state.view=view;render();};$('#baseline').onchange=render;
 $('#clear-context').onclick=()=>{state.ids=state.ids.filter(id=>groupFor(id).key!==state.group);render();status(t().clearedScale);};
 $('#apply-preset').onclick=()=>{const ids=presets[state.group][+$('#preset').value][1];state.ids=normalizeIds([...state.ids.filter(id=>groupFor(id).key!==state.group),...ids]);state.focus=ids[0];state.view='combined';render();worldViewer?.reset();status(t().appliedPreset);};
 $('#save').onclick=()=>{try{localStorage.setItem(storageKey,JSON.stringify(state));status(t().savedOk);}catch(e){status(t().saveFail(e.message));}};
 $('#share').onclick=async()=>{persistURL();const url=location.href;$('#share-url').value=url;$('#share-url').hidden=false;status(t().copyingShare);try{await navigator.clipboard.writeText(url);status(t().copiedShare);}catch{$('#share-url').hidden=false;$('#share-url').value=url;$('#share-url').select();status(t().copyFallback);}};
 $('#export').onclick=()=>{const blob=new Blob([activeDiagram().svg],{type:'image/svg+xml;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`pattern-language-${state.group}.svg`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status(t().exportedSvg);};
 $('#compare').onclick=async()=>{
  const ui=t();
  saved=loadSaved();if(saved===undefined)return;if(!saved){status(ui.saveBeforeCompare);return;}
  disposeComparison?.();disposeComparison=null;const three=state.surface==='3d';
  $('#comparison').innerHTML=[[ui.compareCurrent,state],[ui.compareSaved,saved]].map(([label,s])=>`<section><h3>${esc(label)}</h3>${three?`<canvas class="comparison-world" aria-label="${esc(ui.compareWorldAria(label))}"></canvas>`:compose(state.group,s.ids,0,lang).svg}<p>${three?ui.compareSunPrefix+(s.sun?.mode==='manual'?`${s.sun.azimuth}° / ${s.sun.elevation}°`:formatHour(s.sun?.hour??15))+ui.compareWorldTag+'<br>':''}${esc(ui.compareLocalLabel)}${s.ids.filter(id=>groupFor(id).key===state.group).join(ui.listSep)||esc(ui.compareNone)}</p></section>`).join('');
  $('#compare-dialog').showModal();
  if(three){const {mountWorldComparison}=await import('./world/viewer.js?v=c3e3689ea6ba');if($('#compare-dialog').open)disposeComparison=mountWorldComparison($('#comparison'),state,saved,status,lang);}
 };
 $('#compare-dialog').addEventListener('close',()=>{disposeComparison?.();disposeComparison=null;});
 $('#restore').onclick=()=>{if(saved){state={...saved,ids:[...saved.ids]};$('#compare-dialog').close();render();status(t().restoredOk);}};
 $('#about').onclick=()=>$('#about-dialog').showModal();
 $('#fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await (state.surface==='3d'?$('#world-panel'):$('.drawing-panel')).requestFullscreen();}catch(e){status(t().fullscreenFail(e.message));}};
 document.addEventListener('fullscreenchange',()=>{$('#world-exit-fullscreen').hidden=document.fullscreenElement!==$('#world-panel');$('#fullscreen').textContent=document.fullscreenElement?t().exitFullscreen:t().fullscreen;});
 window.addEventListener('hashchange',()=>{const decoded=decodeAtlas(location.hash);if(decoded){state=decoded;render();}});
 render();if(invalidInitialHash)status(t().invalidHash);
}
init();
