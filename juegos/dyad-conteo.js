// Only the Dyad chapter. Reuse the counter class in its own namespace.
// No cookie, IP, selections, transcripts, timestamps or visitor identifier in storage.
const sources=['directo','x','instagram','linkedin','facebook','threads','bluesky','youtube','tiktok','diario','portal','amigo'];
const stories=['general','tresgolpes','taza','foto'];
const minCount=5;
const stages=['inicio','continuar','encuentro','cierre','volver'];
const dayFmt=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'});
function localDay(now){
  const parts=Object.fromEntries(dayFmt.formatToParts(now).map(p=>[p.type,p.value]));
  return [parts.year,parts.month,parts.day].join('-');
}
function reply(data,status=200,extra={}){
  const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin',...extra};
  return status===204?new Response(null,{status,headers}):Response.json(data,{status,headers});
}
async function readEvent(request){
  if(!request.body||Number(request.headers.get('Content-Length'))>100)return;
  const stream=request.body.getReader();
  const bytes=new Uint8Array(100);
  let n=0;
  for(;;){
    const {done,value}=await stream.read();
    if(done)break;
    if(n+value.length>100){await stream.cancel();return}
    bytes.set(value,n);
    n+=value.length;
  }
  const record=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,n)));
  if(!record||Object.keys(record).sort().join(',')!=='paso,pieza,ref')return;
  const {ref,pieza,paso}=record;
  if(!sources.includes(ref)||!stories.includes(pieza)||!stages.includes(paso))return;
  return [ref,pieza,paso].join('-');
}
export async function conteo(request,env,now=Date.now()){
  const url=new URL(request.url);
  const post=request.method==='POST';
  if(!post&&request.method!=='GET')return reply({error:'method'},405,{Allow:'GET, POST'});
  const isPublic=url.hostname==='moki.jorgesuarez.com.mx';
  const group=isPublic?'public':'preview';
  const today=localDay(now);
  const days=url.searchParams.get('dias')??'7';
  if(post?url.search!=='':!['1','7','28'].includes(days)||[...url.searchParams.keys()].some(k=>k!=='dias')||url.searchParams.getAll('dias').length>1)return reply({error:'period'},400);
  let name;
  if(post){
    if(request.headers.get('Origin')!==url.origin||(request.headers.get('Sec-Fetch-Site')||'same-origin')!=='same-origin')return reply({error:'origin'},403);
    if(request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json')return reply({error:'type'},415);
    try{name=await readEvent(request)}catch{}
    if(!name)return reply({error:'labels'},400);
  }
  // Count calendar days in Mexico City, including today.
  const since=new Date(Date.parse(today+'T00:00:00Z')-(Number(days)-1)*86400000).toISOString().slice(0,10);
  try{
    const id=env.FAVORITOS.idFromName('moki-dyad-encuentros-v1-'+group);
    const box=env.FAVORITOS.get(id);
    if(post){
      await box.votar(today,name);
      return reply(null,204);
    }
    const {ideas}=await box.votos(since,today);
    const totals=[];
    for(const ref of sources)for(const pieza of stories){
      const row={ref,pieza};
      for(const paso of stages){
        const entry=ideas[[ref,pieza,paso].join('-')];
        const count=Number((days==='1'?entry?.hoy:entry?.periodo)||0);
        row[paso]=Number.isSafeInteger(count)&&count>=minCount?count:null;
      }
      if(stages.some(k=>row[k]!==null))totals.push(row);
    }
    return reply({desde:since,hasta:today,zona:'America/Mexico_City',entorno:group,muestra:'voluntaria',minimo:minCount,totales:totals});
  }catch{
    return reply({error:'unavailable'},503,{'Retry-After':'30'});
  }
}
