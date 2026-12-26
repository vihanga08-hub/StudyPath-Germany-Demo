// Education-only estimator. Source: Nuffic's Sri Lanka GCE O/L & A/L grade bands.
// It is NOT an implementation of a country's HZB/uni-assist evaluation rules.
export const alBands=Object.freeze({A:[75,100],B:[65,74],C:[50,64],S:[35,49],F:[0,34]});
export const bavarian=(score,best=100,pass=35)=>1+3*(best-score)/(best-pass);
export function estimateAl(grades){
 if(!Array.isArray(grades)||grades.length!==3||grades.some(g=>!Object.hasOwn(alBands,g)))return {status:'incomplete'};
 if(grades.includes('F'))return {status:'fail'};
 const bands=grades.map(g=>alBands[g]);
 const min=bands.reduce((a,b)=>a+b[0],0)/3;
 const max=bands.reduce((a,b)=>a+b[1],0)/3;
 return {status:'estimate',bands,min,max,best:bavarian(max),worst:bavarian(min)};
}
