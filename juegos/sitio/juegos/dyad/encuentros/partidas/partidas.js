// Read only. This page never calls the play counter with a POST.
(() => {
  const byId=id=>document.getElementById(id);
  const p=new URLSearchParams(location.search);
  const en=p.get('lang')==='en';
  const tr=(es,enText)=>en?enText:es;
  const field=(id,value)=>byId(id).textContent=value;
  const root='/juegos/dyad/encuentros/';
  if(en){
    document.documentElement.lang='en-US';
    document.title='Dyad playthroughs · Moki Studio';
    byId('studio').href='/juegos/portal/en/?lang=en';
    byId('read').href='/juegos/portal/diario/en/#taza';
    byId('play').href='../?lang=en';
    Object.assign(byId('language'),{lang:'es',hreflang:'es',textContent:'ES'});
    field('read','Dev diary');field('play','Play');field('stamp','Dyad　 /　 Three Knocks');
    const em=document.createElement('em');em.textContent='by link';
    byId('headline').replaceChildren('Recorded playthroughs ',em);
    field('intro','This sample is voluntary. Only opted-in plays count. One person can play more than once.');
    field('caption','Inés in the museum · Game capture');
    field('measure','Stages of play');
    field('zone','Mexico City');field('data','View aggregate data');
    field('reload','Try again');
    field('limit','A dash means fewer than five records. Rows with fewer than five records in every column stay hidden. Results are partial.');
    field('explain','How to read this');
    field('why','The label stays with a link even when someone forwards it. One playthrough can contribute to several columns. Each column counts a different stage.');
    const guide=['Starts and resumes','Entering from the title screen with a new or a saved story. Reloading can count again if you opt back in.','Encounters and endings','Finishing a conversation and reaching the end of the chapter. A saved story might take you to the ending without a new conversation.','Another encounter','Someone chose another encounter at the end of the chapter. We cannot tell if they came back on a different day.','Privacy','Each stage counts once per participating playthrough. We store daily totals by channel and post. The counter never records identity, voice, dialogue or choices.'];
    [...byId('guide').children].forEach((el,i)=>el.textContent=guide[i]);
    field('goal','In Dyad you choose who to meet. Your goal is to reach the end of your life in a loving, committed relationship. At Moki we call this an infinite game because you win when you connect, and there’s always more to discover.');
    field('credit','Dyad, based on Mihai Pohontu’s game design document, in collaboration with Moki Studio.');
    byId('mex').hidden=true;
  }
  const sources={x:'X',instagram:'Instagram',facebook:'Facebook',linkedin:'LinkedIn',bluesky:'Bluesky',youtube:'YouTube',tiktok:'TikTok',threads:'Threads',diario:tr('Diario','Diary'),portal:tr('Catálogo','Catalog'),amigo:tr('Liga compartida','Shared link'),directo:tr('Sin etiqueta','Unlabeled')};
  const topics={taza:tr('La taza','The cup'),tresgolpes:tr('Tres golpes','Three Knocks'),foto:tr('La foto','The photo'),general:tr('General','General')};
  const labels=en?['Link','Starts','Resumes','Encounters','Endings','Chose another encounter']:['Liga','Inicios','Continuaciones','Encuentros','Cierres','Eligió otro encuentro'];
  const keys=['inicio','continuar','encuentro','cierre','volver'];
  const area=byId('area');
  const buttons=[...document.querySelectorAll('[data-days]')];
  if(en)buttons.forEach((b,i)=>b.textContent=['Today','7 days','28 days'][i]);
  const add=(node,type,str='')=>{const el=document.createElement(type);el.textContent=str;node.append(el);return el};
  function show(data){
    if(!Array.isArray(data.totales)||data.minimo!==5||data.muestra!=='voluntaria'||!data.hasta)throw Error('data');
    const fmt=new Intl.DateTimeFormat(en?'en-US':'es-MX',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
    field('dates',fmt.formatRange(new Date(data.desde+'T12:00Z'),new Date(data.hasta+'T12:00Z'))+(data.entorno==='preview'?tr(' · Prueba',' · Preview'):''));
    area.replaceChildren();
    if(!data.totales.length){
      add(area,'p',tr('Aún no hay suficientes registros para mostrar una cifra en este periodo.','There aren’t enough records to show figures for this period yet.'));
      return;
    }
    const table=add(area,'table');
    table.setAttribute('aria-labelledby','measure');
    const heading=add(add(table,'thead'),'tr');
    for(const label of labels)add(heading,'th',label).scope='col';
    const body=add(table,'tbody');
    const nf=new Intl.NumberFormat(en?'en-US':'es-MX');
    for(const row of data.totales){
      if(!Object.hasOwn(sources,row.ref)||!Object.hasOwn(topics,row.pieza))throw Error('name');
      const tr=add(body,'tr');
      const head=add(tr,'th',sources[row.ref]);head.scope='row';add(head,'small',topics[row.pieza]);
      keys.forEach((key,i)=>{
        const value=row[key];
        const td=add(tr,'td',Number.isSafeInteger(value)&&value>=5?nf.format(value):'–');
        td.dataset.name=labels[i+1];
      });
    }
  }
  let active=0,current;
  async function update(days){
    const turn=++active;
    const lang=en?'en':'es';
    const query='?lang='+lang+'&dias='+days;
    try{history.replaceState(null,'',query)}catch{}
    current=days;
    byId('language').href='?lang='+(en?'es':'en')+'&dias='+days;
    const address=root+'conteo?dias='+days;
    byId('data').href=address;
    buttons.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.days===days)));
    byId('reload').hidden=true;
    area.replaceChildren();field('dates','');
    add(area,'p',tr('Consultando los totales…','Loading totals…'));
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),12000);
    try{
      const result=await fetch(address,{mode:'same-origin',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error',signal:controller.signal});
      if(!result.ok)throw Error('offline');
      const data=await result.json();
      if(turn===active)show(data);
    }catch{
      if(turn===active){
        area.replaceChildren();field('dates','');
        add(area,'p',tr('No pudimos leer el conteo. Puedes seguir jugando.','We couldn’t load the counts. You can still play.'));
        byId('reload').hidden=false;
      }
    }finally{clearTimeout(timer)}
  }
  buttons.forEach(el=>{el.onclick=()=>update(el.dataset.days)});
  byId('reload').onclick=()=>update(current);
  update(buttons.some(b=>b.dataset.days===p.get('dias'))?p.get('dias'):'7');
})();
