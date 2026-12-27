import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {groups,compose} from '../atlas/compose.js';
import {buildWorld} from '../world/index.js';
import {patterns} from '../data/patterns.js';
import {defaults,allowed} from '../model.js';
import {renderScene} from '../scene.js';
import {withLang,formatPatternName,indexUI,homeUI,indexPresetsEn} from '../i18n.js';
import {trContent} from '../i18n-content.js';

const CJK=/[\u4e00-\u9fff]/;
const guides=JSON.parse(readFileSync(new URL('../data/guide-catalog.json',import.meta.url)));

test('all 253 guides have complete, original English summaries and notes without Chinese leakage',()=>{
 assert.equal(guides.length,253);
 let noteCount=0;
 for(const p of guides){
  assert.ok(typeof p.problemEn==='string'&&p.problemEn.length>12,`missing problemEn on #${p.id}`);
  assert.ok(typeof p.principleEn==='string'&&p.principleEn.length>25,`missing principleEn on #${p.id}`);
  assert.doesNotMatch(p.problemEn,CJK,`Chinese found in problemEn #${p.id}`);
  assert.doesNotMatch(p.principleEn,CJK,`Chinese found in principleEn #${p.id}`);
  assert.ok(formatPatternName(p.name).length>2,`empty English title #${p.id}`);
  if(p.note){
   noteCount++;
   assert.ok(typeof p.noteEn==='string'&&p.noteEn.length>12,`missing noteEn on #${p.id}`);
   assert.doesNotMatch(p.noteEn,CJK,`Chinese found in noteEn #${p.id}`);
  }
 }
 assert.equal(noteCount,42);
 assert.match(guides[162].noteEn,/767/);
 assert.match(guides[213].noteEn,/unresolved/i);
});

test('all 25 classic residence patterns have complete English metadata without Chinese leakage',()=>{
 assert.equal(patterns.length,25);
 for(const p of patterns){
  for(const k of ['en','tagEn','questionEn','ideaEn','effectEn','tradeoffEn']){
   assert.ok(typeof p[k]==='string'&&p[k].length>2,`missing ${k} on #${p.id}`);
   assert.doesNotMatch(p[k],CJK,`Chinese found in ${k} #${p.id}`);
  }
 }
});

test('all 10 scales 2D diagrams and notes translate cleanly to English with zero Chinese characters',()=>{
 for(const g of groups){
  assert.ok(g.nameEn&&!CJK.test(g.nameEn));
  assert.ok(g.descriptionEn&&!CJK.test(g.descriptionEn));
  assert.ok(Array.isArray(indexPresetsEn[g.key])&&indexPresetsEn[g.key].length>0);
  const allIds=Array.from({length:g.to-g.from+1},(_,i)=>g.from+i);
  for(const ids of [[],allIds,...allIds.map(id=>[id])]){
   const result=compose(g.key,ids,0,'en');
   assert.doesNotMatch(result.svg,CJK,`Chinese left in EN 2D SVG for ${g.key} (${ids.join(',')})`);
   for(const n of result.diagram.notes){
    assert.doesNotMatch(n.text,CJK,`Chinese left in EN 2D note for ${g.key} #${n.id}`);
   }
  }
 }
});

test('all 253 patterns 3D world landmarks and observations translate cleanly to English',()=>{
 for(const g of groups){
  const allIds=Array.from({length:g.to-g.from+1},(_,i)=>g.from+i);
  for(const ids of [allIds,...allIds.map(id=>[id])]){
   const scene=buildWorld(g.key,ids);
   for(const m of scene.landmarks){
    if(m.label&&m.label!==`#${m.id}`){
     assert.doesNotMatch(trContent(m.label,'en'),CJK,`Untranslated 3D landmark in ${g.key} #${m.id}: ${m.label}`);
    }
   }
   for(const o of scene.state.observations||[]){
    assert.doesNotMatch(trContent(o.observation,'en'),CJK,`Untranslated 3D observation in ${g.key} #${o.id}: ${o.observation}`);
   }
   for(const note of scene.state.notes||[]){
    assert.doesNotMatch(trContent(note,'en'),CJK,`Untranslated 3D state note in ${g.key}: ${note}`);
   }
  }
 }
});

test('classic residence SVG renderer translates labels and metadata cleanly in English mode',()=>{
 for(const plan of [false,true]){
  const svg=renderScene({...defaults,ids:allowed},{plan,lang:'en'});
  assert.doesNotMatch(svg,CJK,`Chinese left in EN residence SVG (plan=${plan})`);
 }
});

test('URL language propagation preserves hashes and brand v0.5 rules remain intact',()=>{
 assert.equal(withLang('./home.html','en'),'./home.html?lang=en');
 assert.equal(withLang('./#atlas=abc','en'),'./?lang=en#atlas=abc');
 assert.equal(withLang('./home.html','zh'),'./home.html');
 assert.equal(withLang('./home.html?lang=en','zh'),'./home.html?lang=zh');
 assert.equal(indexUI.en.langToggle,'中文');
 assert.equal(indexUI.zh.langToggle,'EN');
 assert.equal(homeUI.en.langToggle,'中文');
 assert.equal(homeUI.zh.langToggle,'EN');
 const atlasCss=readFileSync(new URL('../atlas.css',import.meta.url),'utf8');
 const styleCss=readFileSync(new URL('../style.css',import.meta.url),'utf8');
 const indexHtml=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const homeHtml=readFileSync(new URL('../home.html',import.meta.url),'utf8');
 assert.doesNotMatch(atlasCss,/backdrop-filter/i);
 assert.doesNotMatch(styleCss,/backdrop-filter/i);
 assert.match(atlasCss,/--pwe-aurora/);
 assert.match(styleCss,/--pwe-aurora/);
 assert.match(indexHtml,/pwe-subbrand-split/);
 assert.match(homeHtml,/pwe-subbrand-split/);
 assert.match(indexHtml,/data-pwe-matrix-trigger="pattern-language"/);
 assert.match(homeHtml,/data-pwe-matrix-trigger="pattern-language"/);
 assert.match(indexHtml,/brand\/pwe-matrix\.css/);
 assert.match(homeHtml,/brand\/pwe-matrix\.css/);
 assert.match(indexHtml,/brand\/pwe-matrix\.js/);
 assert.match(homeHtml,/brand\/pwe-matrix\.js/);
 assert.match(indexHtml,/favicon\.svg/);
 assert.match(homeHtml,/favicon\.svg/);
 const matrixCss=readFileSync(new URL('../brand/pwe-matrix.css',import.meta.url),'utf8').replace(/\/\*[\s\S]*?\*\//g,'');
 assert.doesNotMatch(matrixCss,/backdrop-filter/i);
});
