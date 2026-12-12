"use strict";
var uiText=globalThis.chillI18n?.t||((text)=>text);
if(typeof window!=="undefined"&&typeof document!=="undefined")(()=>{
 const panel=node("section"),form=node("form"),kind=node("select"),credential=node("input"),automatic=node("input"),save=node("button",uiText("Enregistrer sur le serveur")),clear=node("button",uiText("Effacer la clé enregistrée"),"secondary"),status=node("p"),progress=node("p",undefined,"tmdb-progress"),cancel=node("button",uiText("Annuler l’enrichissement"),"secondary"),retry=node("button",uiText("Réessayer"),"secondary");
 panel.id="tmdb-admin";status.setAttribute("role","status");progress.setAttribute("role","status");
 for(const [value,label]of[["api_key",uiText("Clé API v3")],["bearer",uiText("Jeton de lecture API (Bearer)")]]){const option=node("option",label);option.value=value;kind.append(option);}
 credential.type="password";credential.maxLength=4096;credential.autocomplete="off";credential.required=true;credential.placeholder=uiText("Clé ou jeton, jamais affiché après enregistrement");
 automatic.type="checkbox";automatic.checked=true;const label=(text,input)=>{const wrapper=node("label",text);wrapper.append(input);return wrapper;};
 form.append(label(uiText("Type de clé"),kind),label(uiText("Clé ou jeton TMDB"),credential),label(uiText("Compléter automatiquement après un scan"),automatic),save);
 panel.append(node("h2",uiText("Fiches et affiches TMDB")),node("p",uiText("Le premier résultat TMDB est associé automatiquement. La clé est conservée côté serveur, exclue de l’IA, des logs et des archives."),"muted"),form,clear,status,progress,cancel,retry);$("admin-panel").querySelector(".admin-grid").append(panel);
 let context=null,generation=0,timer=null,id=null,loading=false;
 const identity=()=>state.server_id+":"+state.profile_id;
 async function command(value){const epoch=generation;for(let attempt=0;attempt<20;attempt++){if(epoch!==generation)return null;try{return await invoke(value);}catch(error){if(epoch!==generation)return null;if(error.code==="CLIENT_BUSY"){await new Promise(resolve=>setTimeout(resolve,100));continue;}if(error.code==="TMDB_JOB_NOT_FOUND"){id=null;clearTimeout(timer);cancel.hidden=retry.hidden=true;status.textContent=uiText("Ce travail a expiré. Lancez explicitement un nouvel enrichissement.");}else if(error.code==="TMDB_JOB_BUSY")status.textContent=uiText("Deux enrichissements sont déjà en cours ou en attente. Réessayez après leur fin.");else if(error.code==="TMDB_JOB_TOO_LARGE")status.textContent=uiText("Un enrichissement est limité à 3 000 vidéos. Utilisez des lots via l’API ou complétez les fiches individuellement.");else status.textContent=error.status===404?uiText("Ce serveur doit être mis à jour pour configurer TMDB depuis le client."):error.message||uiText("TMDB indisponible.");if(typeof message==="function")message(status.textContent);return null;}}status.textContent=uiText("Client occupé. Réessayez explicitement.");return null;}
 async function refresh(){if(loading||state.stage!=="connected")return;loading=true;const epoch=generation;try{const result=await command({action:"tmdb_status"});if(epoch!==generation||!result)return;status.textContent=result.configured?uiText("TMDB configuré")+(result.source==="environment"?uiText(" depuis la configuration Linux."):uiText(" sur le serveur.")):uiText("Aucune clé TMDB configurée.");if(result.credential_type)kind.value=result.credential_type;automatic.checked=Boolean(result.auto_enrich);clear.disabled=result.source!=="stored";}finally{loading=false;}}
 window.tmdbContextChanged=()=>{if(context!==identity()){context=identity();generation++;clearTimeout(timer);id=null;credential.value="";progress.textContent="";}save.disabled=!state.profile_id;cancel.hidden=retry.hidden=!id;};
 function draw(job){id=job.job_id||id;progress.textContent=[job.status,uiText("Traités : ")+(job.processed||0)+" / "+(job.total||0),uiText("Complétés : ")+(job.matched||0),uiText("Sans association : ")+(job.ambiguous||0),uiText("Erreurs : ")+(job.failed||0)].join(" · ");if(typeof message==="function")message(progress.textContent);const active=["queued","running","paused_playback"].includes(job.status);cancel.hidden=!active;retry.hidden=active||!job.retryable;if(active)timer=setTimeout(poll,1500);else if(job.status==="completed"&&state.profile_id)loadPage();}
 async function poll(){clearTimeout(timer);if(!id||state.stage!=="connected")return;const epoch=generation,current=id,job=await command({action:"tmdb_job_status",id});if(epoch===generation&&current===id){if(job)draw(job);else if(id)timer=setTimeout(poll,2000);}}
 form.onsubmit=async event=>{event.preventDefault();const epoch=generation;save.disabled=true;const secret=credential.value.trim();credential.value="";try{const result=await command({action:"tmdb_configure",credential_type:kind.value,credential:secret,auto_enrich:automatic.checked});if(epoch===generation&&result)await refresh();}finally{save.disabled=!state.profile_id;}};
 clear.onclick=async()=>{if(!confirm(uiText("Effacer la clé TMDB enregistrée sur le serveur ? Les fiches et affiches existantes seront conservées.")))return;const result=await command({action:"tmdb_clear"});if(result)await refresh();};
 $("tmdb-enrich").onclick=async()=>{if(!state.profile_id)return;const trigger=$("tmdb-enrich"),epoch=generation;trigger.disabled=true;status.textContent=uiText("Enrichissement demandé…");if(typeof message==="function")message(status.textContent);try{const job=await command({action:"tmdb_job_start"});if(epoch===generation&&job)draw(job);}finally{trigger.disabled=false;}};
 cancel.onclick=async()=>{const epoch=generation,job=await command({action:"tmdb_job_cancel",id});if(epoch===generation&&job)draw(job);};
 retry.onclick=async()=>{const epoch=generation,job=await command({action:"tmdb_job_retry",id});if(epoch===generation&&job)draw(job);};
 window.refreshTmdbStatus=()=>{window.tmdbContextChanged();return refresh();};window.tmdbContextChanged();
 const matching=node("section"),
  start=button(uiText("Forcer la reconnaissance"),()=>{}),
  stop=button(uiText("Arrêter les recherches"),()=>{}),
  matchingStatus=node("p"),rows=node("div");
 matching.id="matching-admin";
 matchingStatus.setAttribute("role","status");
 matching.append(node("h2",uiText("Reconnaissance TMDB")),
  node("p",uiText("Le premier résultat est appliqué aux titres sans référence TMDB. Tu peux modifier la correspondance depuis la fiche."),"muted"),
  start,stop,matchingStatus,rows);
 $("admin-panel").querySelector(".admin-grid").append(matching);
 stop.hidden=true;
 let matchingEpoch=0;

 stop.onclick=()=>{
  matchingEpoch++;
  stop.hidden=true;
  matchingStatus.textContent=uiText("Recherche arrêtée.");
 };
 start.onclick=async()=>{
  const epoch=++matchingEpoch,context=identity();
  const current=()=>epoch===matchingEpoch&&context===identity();
  const attempted=new Set();
  start.disabled=true;
  stop.hidden=false;
  rows.replaceChildren();
  matchingStatus.textContent=uiText("Lecture du catalogue local…");
  try{
   const items=[],seen=new Set();
   let offset=0;
   for(;;){
    const page=await libraryRead({action:"catalog",offset,grouped:true},current);
    if(!current())return;
    if(!page)throw new Error(uiText("Catalogue indisponible."));
    for(const media of page.items||[]){
     if(media.tmdb_id)continue;
     const group=page.series_counters?.[media.id]?.series_key||media.id;
     if(!seen.has(group)){
      seen.add(group);
      items.push(media);
     }
    }
    if(!page.has_more)break;
    offset+=(page.items||[]).length;
    if(!page.items?.length||offset>30000)throw new Error(uiText("Catalogue trop volumineux."));
   }
   let processed=0;
   for(const media of items){
    if(!current())return;
    const row=node("div",undefined,"matching-row"),name=node("span",media.series||media.title),
     feedback=node("span",uiText("Recherche…"),"muted");
    name.title=media.path||uiText("Emplacement inconnu");
    row.append(name,feedback);
    rows.append(row);
    const response=await libraryRead({action:"tmdb_candidates",media_id:media.id,query:""},current);
    if(!current())return;
    const candidate=response?.candidates?.[0];
    if(!response)feedback.textContent=uiText("Recherche TMDB indisponible.");
    else if(!candidate)feedback.textContent=uiText("Aucune proposition — recherche manuelle possible dans la fiche.");
    else{
     const fresh=await libraryRead({action:"media_detail",media_id:media.id},current);
     if(!current())return;
     if(fresh?.media?.tmdb_id)feedback.textContent=uiText("Déjà associé.");
     else if(fresh?.media){
      feedback.textContent=uiText("Association en cours avec ")+candidate.title+"…";
      // Refresh even if matching is stopped while the server is committing.
      attempted.add(media.id);
      const result=await libraryRead({action:"tmdb_select",media_id:media.id,expected_revision:fresh.revision,
       tmdb_id:candidate.id,kind:candidate.kind,scope:media.category==="serie"?"series":"media"},current);
      if(!current())return;
      feedback.textContent=result&&!result.discarded
       ?uiText("✓ Référence associée : ")+candidate.title
       :uiText("Association non confirmée avec ")+candidate.title;
     }else feedback.textContent=uiText("Association non confirmée avec ")+candidate.title;
    }
    processed++;
    matchingStatus.textContent=processed+" / "+items.length+uiText(" titres analysés");
   }
   matchingStatus.textContent=items.length?uiText("Reconnaissance terminée."):uiText("Tous les titres sont déjà identifiés.");
  }catch(error){
   if(current())matchingStatus.textContent=error.message||uiText("Reconnaissance indisponible.");
  }finally{
   try{
    if(attempted.size&&context===identity()){
     invalidateFacetBase();
     await syncAfterMutation();
     if(context===identity()&&attempted.has(detailId)&&$("media-dialog").open)await openMedia(detailId);
    }
   }finally{
    start.disabled=false;
    stop.hidden=true;
   }
  }
 };
})();
