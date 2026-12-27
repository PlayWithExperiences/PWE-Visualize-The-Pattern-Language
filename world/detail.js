import {buildRooms} from './detail-room.js?v=c3e3689ea6ba';
import {buildConstruction} from './detail-construction.js?v=c3e3689ea6ba';
import {buildFinish} from './detail-finish.js?v=c3e3689ea6ba';

export function buildDetail(key,ids=[]){
 if(key==='room')return buildRooms(ids);
 if(key==='construction')return buildConstruction(ids);
 if(key==='finish')return buildFinish(ids);
 throw new Error(`Unknown detail world: ${key}`);
}
