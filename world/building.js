import { buildSite } from './building-site.js?v=c3e3689ea6ba';
import { buildPlan } from './building-plan.js?v=c3e3689ea6ba';
import { buildEdge } from './building-edge.js?v=c3e3689ea6ba';
export function buildBuilding(key,ids=[]){
 if(key==='site')return buildSite(ids);
 if(key==='plan')return buildPlan(ids);
 if(key==='edge')return buildEdge(ids);
 throw new Error(`Unknown building world: ${key}`);
}
