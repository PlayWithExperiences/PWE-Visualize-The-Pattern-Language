import { buildSite } from './building-site.js?v=769e0cc61305';
import { buildPlan } from './building-plan.js?v=769e0cc61305';
import { buildEdge } from './building-edge.js?v=769e0cc61305';
export function buildBuilding(key,ids=[]){
 if(key==='site')return buildSite(ids);
 if(key==='plan')return buildPlan(ids);
 if(key==='edge')return buildEdge(ids);
 throw new Error(`Unknown building world: ${key}`);
}
