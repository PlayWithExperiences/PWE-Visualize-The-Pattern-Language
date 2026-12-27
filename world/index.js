import {normalizeIds} from '../atlas/compose.js?v=c3e3689ea6ba';
import {buildTerritory} from './territory.js?v=c3e3689ea6ba';
import {buildBuilding} from './building.js?v=c3e3689ea6ba';
import {buildDetail} from './detail.js?v=c3e3689ea6ba';
import {normalizeSun} from '../sun.js?v=c3e3689ea6ba';
export function buildWorld(key,ids=[],sun){
 const selected=normalizeIds(ids);
 const scene=['region','city','neighborhood','institution'].includes(key)?buildTerritory(key,selected):['site','plan','edge'].includes(key)?buildBuilding(key,selected):buildDetail(key,selected);
 scene.state.sun=normalizeSun(sun);return scene;
}
