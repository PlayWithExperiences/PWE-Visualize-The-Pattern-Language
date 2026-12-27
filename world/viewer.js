import {prepareWorldComparison} from './comparison.js?v=c3e3689ea6ba';
import {createWalk} from '../walk.js?v=c3e3689ea6ba';
import {buildWorld} from './index.js?v=c3e3689ea6ba';
import {projectMarker} from './navigation.js?v=c3e3689ea6ba';
import {EYE_HEIGHT,floorHeight} from '../walk-physics.js?v=c3e3689ea6ba';
import {normalizeSun,formatHour} from '../sun.js?v=c3e3689ea6ba';
import {indexUI} from '../i18n.js?v=c3e3689ea6ba';
import {trContent} from '../i18n-content.js?v=c3e3689ea6ba';
const $=s=>document.querySelector(s);
export function createWorldViewer({onSun,onCamera,onSelect,onTitle,onCutaway,onEmphasis,onError,getLang=()=>'zh'}){
 let scene=null,focus=0,lastKey='',currentState=null,engine=null,mode='free',speed=1,visible=false,lost=false,lastPose=null,lastFree=true;
 const canvas=$('#world-canvas'),labels=$('#world-labels');let labelSignature='';
 const t=()=>indexUI[getLang()];
 const markText=m=>{const lang=getLang();const raw=m?.rawLabel??m?.label;if(!raw||raw===`#${m?.id}`)return onTitle?.(m.id)||raw||'';return trContent(raw,lang);};
 function locate(pose,free){
  if(!scene)return;lastPose=pose;lastFree=free;const lang=getLang(),ui=t();const eye=free?pose.z:floorHeight(scene.boxes,pose.x,pose.y,pose.feet??Infinity)+EYE_HEIGHT;
  const landmarks=scene.landmarks.filter(m=>m.id===focus).slice(0,3),signature=JSON.stringify([lang,pose.x,pose.y,eye,pose.yaw,pose.pitch,free,focus,canvas.clientWidth,canvas.clientHeight,landmarks.map(m=>[m.id,m.x,m.y,m.z,markText(m)])]);
  if(signature===labelSignature)return;labelSignature=signature;
  $('#world-location').textContent=free?ui.camFreeLoc(eye):ui.camWalkLoc(eye);
  labels.replaceChildren();
  for(const m of landmarks){const p=projectMarker({...m,z:(m.z||1.5)+.5},pose,eye,canvas.clientWidth,canvas.clientHeight);if(!p)continue;const b=document.createElement('button');b.className='world-label';b.textContent=`#${m.id} ${markText(m)}`;b.style.left=p.x+'px';b.style.top=p.y+'px';b.onclick=()=>onSelect(m.id);labels.append(b);}
 }
 function lighting(s){
  const ui=t(),sun=normalizeSun(s);if(currentState)currentState.sun=sun;
  $('#world-hour-label').textContent=formatHour(sun.hour);$('#world-light-summary').textContent=sun.mode==='time'?formatHour(sun.hour):`${Math.round(sun.azimuth)}° / ${Math.round(sun.elevation)}°`;
  if(document.activeElement!==$('#world-hour'))$('#world-hour').value=Math.round(sun.hour*60);
  $('#world-play').textContent=sun.playing?ui.sunPause:ui.sunPlay;$('#world-play').setAttribute('aria-pressed',sun.playing);onSun(sun,false);
 }
 function applySun(patch){const sun=normalizeSun({...currentState.sun,...patch});currentState.sun=sun;engine?.setLighting(sun);lighting(sun);onSun(sun,true);}
 function controls(){
  const panel=$('#world-panel');
  const hideUI=value=>{panel.classList.toggle('ui-hidden',value);engine?.setEmphasis(focus,!value&&currentState?.emphasis!==false);canvas.focus({preventScroll:true});};
  $('#world-hide-ui').onclick=()=>hideUI(true);
  document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&panel.classList.contains('ui-hidden'))hideUI(false);});
  $('#world-exit-fullscreen').onclick=()=>document.exitFullscreen().catch(error=>onError(t().exitFsError(error.message)));
  $('#world-night-aid').onchange=e=>engine?.setNightAid(e.target.checked);
  canvas.addEventListener('dblclick',()=>{if(panel.classList.contains('ui-hidden'))hideUI(false);});
  panel.addEventListener('keydown',e=>{
   if(e.target.closest('input,select,textarea')||e.ctrlKey||e.metaKey||e.altKey)return;
   const key=e.key.toLowerCase();
   if(key==='f'&&!e.repeat&&!$('#world-focus').disabled){e.preventDefault();engine?.goToPattern(focus);canvas.focus({preventScroll:true});}
   if(key==='v'&&!e.repeat&&!$('#world-emphasis').disabled){e.preventDefault();onEmphasis(currentState.emphasis===false);canvas.focus({preventScroll:true});}
   if(key==='h'&&!e.repeat){e.preventDefault();hideUI(!panel.classList.contains('ui-hidden'));}
   if(key==='escape')hideUI(false);
  });
  for(const button of document.querySelectorAll('[data-world-camera]'))button.onclick=()=>{onCamera(button.dataset.worldCamera);};
  $('#world-reset').onclick=()=>engine?.reset();$('#world-emphasis').onchange=e=>onEmphasis(e.target.checked);
  for(const [id,amount]of [['world-zoom-in',1],['world-zoom-out',-1]])$('#'+id).onclick=()=>{engine?.zoom(amount);canvas.focus({preventScroll:true});};
  canvas.addEventListener('wheel',e=>{if(mode==='free'&&document.activeElement===canvas){e.preventDefault();const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1);engine?.zoom(-Math.sign(delta)*Math.min(1,Math.abs(delta)/100));}},{passive:false});$('#world-cutaway').onchange=e=>onCutaway(e.target.checked);$('#world-focus').onclick=()=>{engine?.goToPattern(focus);canvas.focus({preventScroll:true});};
  $('#world-speed').onchange=e=>{speed=+e.target.value;engine?.setSpeed(speed);};
  $('#world-hour').oninput=e=>applySun({hour:+e.target.value/60,playing:false});$('#world-rate').oninput=e=>{applySun({rate:+e.target.value});$('#world-rate-label').textContent=e.target.value+t().rateUnit;};
  $('#world-azimuth').oninput=e=>{applySun({azimuth:+e.target.value});$('#world-azimuth-label').textContent=e.target.value+'°';};
  $('#world-elevation').oninput=e=>{applySun({elevation:+e.target.value});$('#world-elevation-label').textContent=e.target.value+'°';};
  $('#world-sun-mode').onchange=e=>{applySun({mode:e.target.value,playing:false});$('#world-time-controls').hidden=e.target.value!=='time';$('#world-manual-controls').hidden=e.target.value!=='manual';};
  $('#world-play').onclick=()=>applySun({playing:!currentState.sun.playing});
  for(const button of document.querySelectorAll('[data-world-key]')){
   const key=button.dataset.worldKey;button.onpointerdown=e=>{e.preventDefault();canvas.focus({preventScroll:true});button.setPointerCapture(e.pointerId);engine?.key(key,true);};
   for(const name of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(name,()=>engine?.key(key,false));
   button.onclick=e=>{if(e.detail===0){canvas.focus({preventScroll:true});engine?.step(key);}};
  }
 }
 controls();
 return {
  update(state){
   const ui=t(),lang=getLang();
   if(lost)throw Error(ui.contextLost);
   currentState=state;focus=state.focus;mode=state.camera==='walk'?'walk':'free';
   const ids=state.view==='single'?[state.focus]:state.ids,key=state.group+':'+ids.join(',');
   const changed=key!==lastKey;
   if(changed){scene=buildWorld(state.group,ids,state.sun);for(const m of scene.landmarks)m.rawLabel=m.label;lastKey=key;}
   scene.state.sun=normalizeSun(state.sun);scene.focus=focus;scene.cutaway=mode==='free'&&(state.cutaway??['plan','room'].includes(state.group));$('#world-cutaway').checked=scene.cutaway;$('#world-cutaway').disabled=mode==='walk';
   if(!engine)engine=createWalk(canvas,message=>{visible=false;lost=true;const msg=trContent(message,getLang());$('#world-error').hidden=false;$('#world-error').textContent=msg;onError(msg);},locate,lighting);
   const engineKey=key+':'+mode+':'+scene.cutaway+':'+(scene.cutaway?focus:0);
   if(this.engineKey!==engineKey){engine.update(scene,{freeMode:mode==='free',resetView:changed&&state.view==='single',emphasis:{id:focus,enabled:state.emphasis!==false}});this.engineKey=engineKey;}else engine.setLighting(scene.state.sun);
   engine.setEmphasis(focus,state.emphasis!==false&&!$('#world-panel').classList.contains('ui-hidden'));$('#world-emphasis').checked=state.emphasis!==false;$('#world-emphasis').disabled=!scene.applied.includes(focus);
   $('#world-zoom-in').disabled=mode!=='free';$('#world-zoom-out').disabled=mode!=='free';
   canvas.dataset.worldKey=scene.key;canvas.dataset.modelPatterns=scene.applied.join(',');engine.setSpeed(speed);engine.setNightAid($('#world-night-aid').checked);
   $('#world-error').hidden=true;$('#world-focus').disabled=!scene.landmarks.some(m=>m.id===focus);$('#world-focus').textContent=ui.focusBtn(focus);
   for(const b of document.querySelectorAll('[data-world-camera]'))b.setAttribute('aria-pressed',b.dataset.worldCamera===mode);
   for(const b of document.querySelectorAll('[data-world-lift]'))b.hidden=mode!=='free';
   const s=scene.state.sun;$('#world-sun-mode').value=s.mode;$('#world-time-controls').hidden=s.mode!=='time';$('#world-manual-controls').hidden=s.mode!=='manual';$('#world-hour').value=Math.round(s.hour*60);$('#world-rate').value=s.rate;$('#world-rate-label').textContent=s.rate+ui.rateUnit;$('#world-azimuth').value=s.azimuth;$('#world-azimuth-label').textContent=s.azimuth+'°';$('#world-elevation').value=s.elevation;$('#world-elevation-label').textContent=s.elevation+'°';lighting(s);
   const mark=scene.landmarks.find(m=>m.id===focus);$('#world-observation').textContent=mark?`#${focus} · ${markText(mark)||ui.obsFallback}${state.emphasis!==false?ui.obsEmphasis:''}`:ui.obsUnselected;
   if(lastPose)locate(lastPose,lastFree);
   if(visible)engine.start();return scene;
  },
  reset(){engine?.reset();},
  show(){visible=true;engine?.start();},hide(){visible=false;engine?.stop();},dispose(){engine?.dispose();}
 };
}

export function mountWorldComparison(container,current,saved,onError,lang='zh'){
 const ui=indexUI[lang]||indexUI.zh;
 const engines=[],scenes=prepareWorldComparison(current.group,current,saved);
 for(const [i,scene]of scenes.entries()){
  const canvas=container.querySelectorAll('canvas')[i];
  try{const engine=createWalk(canvas,msg=>onError(trContent(msg,lang)));engine.update(scene,{freeMode:true});engine.start();engines.push(engine);}catch(error){canvas.replaceWith(Object.assign(document.createElement('p'),{textContent:ui.compareWorldFail(trContent(error.message,lang))}));}
 }
 return ()=>engines.forEach(e=>e.dispose());
}
