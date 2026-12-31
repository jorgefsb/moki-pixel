// Two familiar faces at the far end, looking at the prints. They receive no story
// state and never hear this conversation. Reuse the actors' existing rigs and maps.
import {guest} from './guests.js';
import * as T from './vendor/three.module.js';
export async function evening(scene){
 const actors=await Promise.all([1,0].map(guest));
 const group=new T.Group;scene.add(group);
 const spots=[[.387,-1.414,-1.62,-2.745,.849],[.746,-1.456,-1.60,-2.01,.892]];
 for(let i=0;i<2;i++){
    const q=actors[i],a=q.actor,l=spots[i];a.position.set(...l.slice(0,3));a.scale.setScalar(l[4]);a.rotation.y=l[3];
    for(const x of q.skin){
       const m=x.material;m.dispose();
       x.material=new T.MeshLambertMaterial({emissive:new T.Color(i?0x321d18:0x645448).multiplyScalar(x.material.name==='body'?.29:.052),map:m.map,alphaTest:m.alphaTest,side:m.side,color:i?0xc3b598:0xf8e8cf});
       x.receiveShadow=x.castShadow=false;
    }
    group.add(a)
 }
 return function update(t,show,still){
   group.visible=show;if(!show)return;
   for(let i=0;i<2;i++){
     const q=actors[i];q.update(t*(i?.58:.75)+i*1.3,0,still);
     q.actor.rotation.y=spots[i][3]+(still?0:Math.sin(t*.538+i*1.9)*.112);
   }
 };
}
