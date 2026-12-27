import { buildSite } from './building-site.js?v=0baf150069a5';
import { buildPlan } from './building-plan.js?v=0baf150069a5';
import { buildEdge } from './building-edge.js?v=0baf150069a5';
export function buildBuilding(key,ids=[]){
 if(key==='site')return buildSite(ids);
 if(key==='plan')return buildPlan(ids);
 if(key==='edge')return buildEdge(ids);
 throw new Error(`Unknown building world: ${key}`);
}
