"use strict";
var uiText=globalThis.chillI18n?.t||((text)=>text);
const configurationCategories=[
 ["library",uiText("Bibliothèque")],["playback",uiText("Lecture")],["appearance",uiText("Apparence")],
 ["downloads",uiText("Téléchargements")],["profiles",uiText("Profils")],["server",uiText("Serveur")]
];
function configurationText(value){return String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();}
function configurationMatches(category,query,cardCategory,text){return (category==="all"||category===cardCategory)&&configurationText(query).split(" ").every(term=>configurationText(text).includes(term));}
function buildLibraryConfigurationCommand(primary,additional,previous){
 const roots=additional.map(path=>path.trim()).filter(Boolean),first=primary.trim()||null;
 if(roots.length+(first?1:0)>16)throw Error(uiText("La bibliothèque est limitée à 16 emplacements."));
 if(new Set([first,...roots].filter(Boolean)).size!==roots.length+(first?1:0))throw Error(uiText("Chaque emplacement doit être unique."));
 const command={action:"save_library",video_root:first,expected_revision:previous.revision};
 // An old server still accepts the historical one-root request. Never silently
 // drop extra locations when the user is explicitly adding/removing them.
 if(roots.length||Array.isArray(previous.additional_video_roots))command.additional_video_roots=roots;
 return command;
}
if(typeof module!=="undefined")module.exports={configurationCategories,configurationText,configurationMatches,configurationLibraryCommand:buildLibraryConfigurationCommand};
if(typeof window!=="undefined"&&typeof document!=="undefined")(()=>{
 const panel=$("admin-panel"),grid=panel.querySelector(".admin-grid"),navigation=$("configuration-categories"),search=$("configuration-search");
 const groups={"archive-admin":"server","playback-cache-settings":"playback","player-presentation-settings":"playback"};
 const titles=new Map(configurationCategories);
 const searchDisclosures=new Map();
 let selected="library",locationsSignature=null;
 if(sessionStorage.getItem("chillcenter-language-return")==="settings")selected="appearance";

 const tools=$("catalog-tool-settings");
 for(const id of ["tmdb-admin","matching-admin","identity-settings","ai-settings"]){
  const card=$(id);
  if(!card)continue;
  if(id==="ai-settings"&&window.ChillBridge)card.hidden=true;
  tools.append(card);
 }
 $("tmdb-admin")?.append($("tmdb-enrich"));
 $("ai-settings")?.append($("organize-ai"));

 const archives=$("archive-admin");
 if(archives){
  const details=node("details",undefined,"settings-disclosure");
  const heading=archives.querySelector("h2");
  const summary=node("summary",heading.textContent);
  heading.remove();
  details.append(summary,...archives.childNodes);
  archives.append(details);
 }

 function select(category){
  selected=titles.has(category)?category:"library";
  search.value="";
  refresh();
 }
 for(const [key,label]of configurationCategories){
  const option=node("button",label,"configuration-category");
  option.type="button";option.dataset.category=key;
  option.onclick=()=>{select(key);if(panel.getBoundingClientRect().top<0)panel.scrollIntoView({block:"start"});};
  navigation.append(option);
 }

 function terms(container){
  // Search labels and actions. Values of inputs (including secrets) stay out.
  return [...container.querySelectorAll("h2,h3,label,button,summary,option")]
   .filter(element=>!element.closest("#ai-settings[hidden], #library-audit[hidden], .missing-video-list, .audit-issues"))
   .map(element=>element.getAttribute("aria-label")||element.textContent).join(" ");
 }
 function refresh(){
  const missingVideos=$("unavailable-admin");
  if(missingVideos)window.mountLibraryAudit?.(missingVideos);
  const query=configurationText(search.value),offline=Boolean(state.downloads_only);
  const categoryFilter=query?"all":offline?"downloads":selected;
  let count=0;
  for(const card of grid.children){
   if(card.tagName!=="SECTION")continue;
   const category=card.dataset.settingsCategory||groups[card.id];
   if(!category)continue;
   const label=titles.get(category);
   const matches=query
    ? configurationMatches("all",query,category,`${label} ${terms(card)}`)
    : category===categoryFilter;
   card.hidden=!matches||(offline&&category!=="downloads")||(card.id==="personal-settings"&&!state.profile_id);
   if(!card.hidden)count++;
  }
  for(const option of navigation.children){
   option.hidden=offline&&option.dataset.category!=="downloads";
   const active=option.dataset.category===categoryFilter;
   if(active)option.setAttribute("aria-current","page");
   else option.removeAttribute("aria-current");
   option.classList.toggle("active",active);
  }
  $("configuration-empty").hidden=count!==0;
  for(const details of grid.querySelectorAll("details.settings-disclosure")){
   const card=details.closest(".admin-grid > section");
   if(query&&!card.hidden&&!details.hidden){
    if(!searchDisclosures.has(details))searchDisclosures.set(details,details.open);
    const text=terms(details),label=titles.get(card.dataset.settingsCategory||groups[card.id]);
    details.open=query.split(" ").some(term=>configurationText(text).includes(term))
     &&configurationMatches("all",query,"",`${label} ${text}`);
   }else if(searchDisclosures.has(details)){
    details.open=searchDisclosures.get(details);
    searchDisclosures.delete(details);
   }
  }
  window.refreshMissingVideos?.();
 }
 search.oninput=refresh;
 // Watch newly mounted cards, without reacting to changes in their content.
 new MutationObserver(refresh).observe(grid,{childList:true});
 function addLocation(path=""){
  const row=node("div",undefined,"library-location-row"),label=node("label",uiText("Localisation supplémentaire")),input=node("input"),remove=node("button",uiText("Retirer"),"secondary");
  input.value=path;input.autocomplete="off";input.maxLength=4096;input.placeholder="/autre/bibliotheque";label.append(input);remove.type="button";
  remove.onclick=()=>{row.remove();updateAddButton();};row.append(label,remove);$("additional-library-locations").append(row);updateAddButton();return input;
 }
 function updateAddButton(){$("library-add-location").disabled=$("additional-library-locations").children.length>=15;}
 $("library-add-location").onclick=()=>{if($("additional-library-locations").children.length<15)addLocation().focus();};
 window.refreshLibraryLocations=settings=>{
  const signature=JSON.stringify([settings.video_root,settings.additional_video_roots||[]]);if(signature===locationsSignature)return;locationsSignature=signature;
  $("video-root").value=settings.video_root||"";$("additional-library-locations").replaceChildren();for(const path of settings.additional_video_roots||[])addLocation(path);updateAddButton();
 };
 window.configurationLibraryCommand=()=>buildLibraryConfigurationCommand($("video-root").value,[...$("additional-library-locations").querySelectorAll("input")].map(input=>input.value),state.library);
 window.captureLibraryDraft=()=>({primary:$("video-root").value,additional:[...$("additional-library-locations").querySelectorAll("input")].map(input=>input.value)});
 window.restoreLibraryDraft=draft=>{if(!draft)return;$("video-root").value=draft.primary;$("additional-library-locations").replaceChildren();for(const path of draft.additional)addLocation(path);updateAddButton();locationsSignature=JSON.stringify([state.library.video_root,state.library.additional_video_roots||[]]);};
 window.refreshConfiguration=refresh;
 window.configurationShow=select;
 window.configurationShowLocations=()=>{select("library");$("library-locations").open=true;$("video-root").focus();};
 if(state.library)window.refreshLibraryLocations(state.library);refresh();
})();
