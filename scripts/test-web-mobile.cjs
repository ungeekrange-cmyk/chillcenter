// Real built web UI with an intercepted same-origin fixture API. No live Pi,
// NAS or video decoder is used; fullscreen/orientation policy is mocked only
// in the explicitly labelled presentation test at the end.
const {chromium}=require(process.env.CHILL_PREVIEW_NODE_MODULES ? process.env.CHILL_PREVIEW_NODE_MODULES+'/playwright' : 'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path');
const Query=require('../web/src/catalog-query.js');
const themes=require('../themes/default/manifest.json');
const origin='https://chillcenter.test',profile='11111111-1111-4111-8111-111111111111';
const entries=Array.from({length:180},(_,i)=>({media:{
 id:`22222222-2222-4222-8222-${String(i).padStart(12,'0')}`,title:`Movie ${String(i).padStart(3,'0')}`,
 category:i===179?'documentaire':i===178?'spectacle':'film',year:2020+i%7,genres:[i%2?'Drama':'Comedy'],
 directors:[],cast:[],path:`fixture/movie-${i}.mp4`,series:null,season:null,episode:null,series_metadata:null,
 overview:'Synthetic mobile layout synopsis.',watched:false,rating:null,available:true,poster:null,
},revision:1}));
const media=entries[0].media.id;
for(const [index,episode] of [[176,1],[177,2]])Object.assign(entries[index].media,{category:'serie',title:'Episode '+episode,series:'Fixture series',tmdb_id:123,season:1,episode,series_metadata:{name:'Fixture series',overview:'Series synopsis',genres:['Drama'],cast:[],directors:[],year:2026}});
const saga={id:'fixture-saga',name:'Fixture saga',revision:1,media_ids:entries.slice(0,3).map(e=>e.media.id),poster:null};
const playlist={id:'77777777-7777-4777-8777-777777777777',name:'Fixture playlist',revision:1,media_ids:entries.slice(0,3).map(e=>e.media.id),poster:null};

async function routeFixture(page,root){
 await page.addInitScript(()=>{
  if(!localStorage.getItem('chill.settings')){
   localStorage.setItem('chillcenter-interface-language','fr');
   localStorage.setItem('chill.settings',JSON.stringify({language:'fr',theme:'dark',appearance:{mode:'off',manual:'autumn'},last_profile:{fixture:'11111111-1111-4111-8111-111111111111'}}));
  }
 });
 await page.route('**/*',async route=>{
  const req=route.request(),url=new URL(req.url());if(url.origin!==origin)return route.abort();
  const json=(body,status=200)=>route.fulfill({status,contentType:'application/json',body:JSON.stringify(body)});
  if(url.pathname.startsWith('/api/2026-10-14')){
   const p=url.pathname.slice('/api/2026-10-14'.length);
   if(p==='/server')return json({server_id:'fixture',capabilities:['catalog_pages','playback_leases','media_range'],tls:{}});
   if(p==='/profiles')return json([{id:profile,name:'Camille',revision:1}]);
   if(p==='/admin/library')return json({video_root:'/fixture/library',additional_video_roots:[],revision:1});
   if(p.endsWith('/preferences'))return json({audio_language:'en',subtitle_language:'en',autoplay_seconds:20});
   if(p==='/admin/scan')return json({running:false,count:null,last_error:null});
   if(p==='/admin/tmdb')return json({configured:true,auto_enrich:false});
   if(p.endsWith('/unavailable'))return json({items:[{id:'missing-fixture',title:'Film manquant',relative_path:'Films/Manquant.mkv'}],has_more:false,epoch:1});
   if(p.endsWith('/catalog/revision'))return json({revision:'r1'});
   if(p.endsWith('/catalog/changes'))return json(req.postDataJSON().known_revision==='r1'?{revision:'r1',unchanged:true}:{revision:'r1',unchanged:false,reset:true,snapshot_id:'55555555-5555-4555-8555-555555555555',total:entries.length,items:entries.slice(0,100),deleted_ids:[],sagas:[saga],playlists:[playlist],series_revisions:{'tmdb:tv:123':1},season_metadata:{},has_more:true,next_offset:100});
   if(p.includes('/catalog/changes/'))return json({revision:'r1',items:entries.slice(Number(url.searchParams.get('offset'))),has_more:false,next_offset:null});
   if(p.endsWith('/home'))return json({continue_watching:[{media:entries[0].media,series_key:null,season:null,progress:null,matches:[]}],recently_added:[],recommendations:[]});
   if(p.endsWith('/catalog')){const query=Object.fromEntries(url.searchParams);return json(Query.browse(Query.prepare(entries),{offset:Number(query.offset||0),limit:48,grouped:true,category:query.category||null,q:query.q||null,genre:query.genre||null,year:query.year==null?null:Number(query.year),watched:query.watched==null?null:query.watched==='true',available:query.available==null?null:query.available==='true',sort:query.sort||null}));}
   if(p.includes('/series/'))return json(Query.series(Query.prepare(entries),decodeURIComponent(p.split('/series/')[1]),1,url.searchParams.get('selector')||'title'));
   if(p.endsWith('/related'))return json({items:[]});
   if(p.endsWith('/sagas'))return json({items:[saga]});
   if(p.endsWith('/playlists'))return json({items:[playlist]});
   if(p.endsWith('/sagas/'+saga.id))return json({saga});
   if(p.endsWith('/playlists/'+playlist.id))return json({playlist});
   if(p.endsWith('/artwork'))return json({code:'NOT_FOUND'},404);
   if(p.includes('/media/')){const entry=entries.find(e=>e.media.id===p.split('/').at(-1));return json(entry||{code:'NOT_FOUND'},entry?200:404);}
   return json({code:'ROUTE_NOT_FOUND'},404);
  }
  const file=path.resolve(root,url.pathname==='/'?'index.html':decodeURIComponent(url.pathname.slice(1)));
  if(!file.startsWith(root+path.sep))return route.abort();
  try{return route.fulfill({body:await fs.readFile(file),contentType:({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.wasm':'application/wasm','.webmanifest':'application/manifest+json'})[path.extname(file)]||'application/octet-stream'});}catch{return route.fulfill({status:404,body:''});}
 });
}
async function checkLibraryButtons(page,language){
 const card=page.locator('#unavailable-admin');
 const check=card.locator('.missing-video-list input');
 await check.check();
 for(const width of [320,390,430]){
  await page.setViewportSize({width,height:844});
  await noOverflow(page,`settings ${language} ${width}px`);
  for(const selector of ['#library-settings .actions','.missing-video-actions']){
   const buttons=await page.locator(selector+' button').evaluateAll(elements=>elements.map(button=>{
    const text=document.createRange();
    text.selectNodeContents(button);
    const style=getComputedStyle(button);
    const width=button.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
    return {top:button.getBoundingClientRect().top,label:button.textContent,lines:text.getClientRects().length,
      fits:text.getBoundingClientRect().width<=width+1};
   }));
   assert.equal(buttons.length,2);
   assert.ok(buttons.every(button=>button.lines===1&&button.fits),JSON.stringify({width,language,buttons}));
   assert.ok(Math.abs(buttons[0].top-buttons[1].top)<1,JSON.stringify({width,language,buttons}));
  }
 }
 await page.setViewportSize({width:390,height:844});
}
async function noOverflow(page,label){
 const size=await page.evaluate(()=>({body:document.documentElement.scrollWidth,viewport:innerWidth}));
 assert(size.body<=size.viewport+1,`${label}: horizontal overflow ${JSON.stringify(size)}`);
}

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHILL_CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--disable-background-networking','--no-first-run']});
 const errors=[];
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const page=await context.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(e.stack||e.message));
  await routeFixture(page,path.resolve(__dirname,'../web/dist'));
  await page.goto(origin);await page.evaluate(()=>window.chillReady);
  await page.waitForSelector('#home-rails .recommendation-card');
  assert.equal(await page.locator('#home-rails .home-badge').count(),0,'legacy resume has no invented percentage');
  const nav = page.locator('#mobile-nav');
  assert.deepEqual(await nav.locator('button:visible').evaluateAll(rows=>rows.map(b=>b.getAttribute('aria-label'))),
   ['Accueil','Films','Séries','Plus']);
  assert.equal(await nav.locator('[data-mobile-home]').getAttribute('aria-current'),'page');
  const downloadsInitial = await page.evaluate(async media=>{
   const original=window.__TAURI__.core.invoke;
   window.fixtureDownloadItems=[{media,local_bytes:1500}];
   window.__TAURI__.core.invoke=(name,args)=>name==='downloads_command'&&args.command.action==='list'
    ? Promise.resolve({items:window.fixtureDownloadItems,supported:true,total:1500}) : original(name,args);
   await window.refreshDownloads?.();
   return {refresh:typeof window.refreshDownloads,profile:Boolean(state.profile_id),sharedHidden:document.getElementById('show-downloads')?.hidden??null};
  },entries[0].media);
  assert.deepEqual(downloadsInitial,{refresh:'function',profile:true,sharedHidden:false},JSON.stringify(errors));
  const downloads=nav.locator('[data-mobile-downloads]');
  await downloads.waitFor({state:'visible'});
  assert.deepEqual(await nav.locator('button:visible').evaluateAll(rows=>rows.map(b=>b.getAttribute('aria-label'))),
   ['Accueil','Films','Séries','Téléchargements','Plus']);
  await downloads.click();
  await page.waitForSelector('#downloads-panel .download-row');
  assert.equal(await downloads.getAttribute('aria-current'),'page');
  await page.evaluate(()=>{window.fixtureDownloadItems=[];window.dispatchEvent(new Event('chill:downloads'));});
  await downloads.waitFor({state:'hidden'});
  await nav.locator('[data-mobile-home]').click();
  await page.waitForSelector('#home-rails .recommendation-card');
  assert.equal(await nav.locator('[data-mobile-home]').getAttribute('aria-current'),'page');
  for (const category of ['documentaire','spectacle']) {
   assert.equal(await nav.locator(`[data-mobile-category="${category}"]`).count(),0);
   await nav.locator('[data-mobile-more]').click();
   await page.locator(`#mobile-more-sheet [data-mobile-category="${category}"]`).click();
   await page.waitForFunction(value=>document.getElementById('category').value===value&&!document.getElementById('catalog-panel').hidden,category);
   assert.equal(await nav.locator('[data-mobile-more]').getAttribute('aria-current'),'page');
  }
  await page.locator('[data-mobile-category=film]').click();
  await page.waitForSelector('.media-card');await page.waitForFunction(()=>!document.getElementById('mobile-nav').hidden);
  assert((await page.locator('meta[name=viewport]').getAttribute('content')).includes('viewport-fit=cover'));
  assert.equal(await nav.locator('button:visible').count(),4);
  assert.equal(await page.locator('.sidebar').isVisible(),false);
  assert.equal(await page.locator('#profile-name').isVisible(),true);
  assert.equal(await page.locator('.global-search').isVisible(),false);
  assert.equal(await page.locator('#filter-form').isVisible(),false);
  assert((await page.locator('#media').boundingBox()).y<300,'catalogue is visible above the fold without search');
  for(const width of [320,390,430,736,844]){
   await page.setViewportSize({width,height:width>=736?390:844});
   await page.waitForFunction(()=>getComputedStyle(document.getElementById('mobile-nav')).position==='fixed');
   await page.evaluate(()=>window.restoreCatalogLayout?.());
   try{await page.waitForFunction(w=>{const grid=document.querySelector('#media .virtual-window');return grid&&getComputedStyle(grid).gridTemplateColumns.split(' ').length===(w<=360?2:3);},width);}
   catch(error){error.message+=JSON.stringify(await page.evaluate(()=>{const grid=document.querySelector('#media .virtual-window');return {width:innerWidth,height:innerHeight,mediaWidth:document.getElementById('media').getBoundingClientRect().width,grid:grid?.style.cssText,computed:grid&&getComputedStyle(grid).gridTemplateColumns};}));throw error;}
   await noOverflow(page,`catalogue ${width}`);
   // Query in the same JS turn: a Locator's earlier element handle may be an
   // intentionally retired virtual window after the resize RAF replaces it.
   const columns=await page.evaluate(()=>{const el=document.querySelector('#media .virtual-window');return {count:getComputedStyle(el).gridTemplateColumns.split(' ').length,inline:el.style.gridTemplateColumns,display:getComputedStyle(el).display,hidden:document.getElementById('catalog-panel').hidden,stage:state.stage};});
   assert.equal(columns.count,width<=360?2:3,`poster density at ${width}: ${JSON.stringify(columns)}`);
   const nav=await page.locator('#mobile-nav').boundingBox();
   assert.equal(nav.x,0);
   assert.equal(nav.width,width);
   assert(Math.abs(nav.y+nav.height-(width>=736?390:844))<=1,'navigation stays at the bottom');
  }
  await page.setViewportSize({width:390,height:844});
  assert.equal(await page.locator('#show-in-progress,[data-mobile-progress]').count(),0,'Continue watching is available from Home only');
  await page.waitForFunction(()=>typeof window.catalogOpenMedia==='function');
  await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(80);
  // Choose an already visible card: scrolling an offscreen virtual row would
  // deliberately replace that node before the click is delivered.
  const firstVisibleId=await page.evaluate(()=>[...document.querySelectorAll('#media .media-card.catalog-open')].find(el=>{const r=el.getBoundingClientRect();return !el.querySelector('.series-counts')&&r.top>80&&r.bottom<760;})?.dataset.mediaId);
  assert(firstVisibleId,'a catalogue card is visible for its ordinary detail click');
  await page.evaluate(()=>{window.playRequests=[];window.originalPlay=window.chillPlay;window.chillPlay=(...args)=>window.playRequests.push(args);});
  const card=page.locator(`#media [data-media-id="${firstVisibleId}"]`);
  const play=card.locator('.play-video');
  assert.equal(await play.evaluate(el=>getComputedStyle(el.parentElement).opacity),'1');
  await play.click();
  assert.deepEqual(await page.evaluate(()=>{window.chillPlay=window.originalPlay;return window.playRequests;}),[[firstVisibleId,null]]);
  assert.equal(await page.locator('#media-dialog[open]').count(),0);
  await card.locator('h2').click();
  await page.waitForSelector('#media-dialog[open]');await page.locator('#media-dialog .dialog-close').click();
  const profileBox=await page.locator('#profile-menu').boundingBox();assert(profileBox&&profileBox.x+profileBox.width>=370,'profile stays in the upper right');
  await page.locator('#mobile-search-toggle').click();assert.equal(await page.locator('.global-search').isVisible(),true);
  // Select a category before the shared input debounce fires.  The category
  // request and the delayed search refresh must both retain this query.
  await page.locator('#search').fill('Movie 000');
  await page.locator('[data-mobile-category=film]').click();
  await page.waitForTimeout(320);
  for(const [selector,category,expected] of [['[data-mobile-category=film]','film',1],['[data-mobile-category=serie]','serie',0],['[data-mobile-category=documentaire]','documentaire',0]]){
   if(category==='documentaire')await nav.locator('[data-mobile-more]').click();
   await page.locator(selector).click();
   await page.waitForFunction(([category,count])=>document.getElementById('category').value===category&&document.getElementById('search').value==='Movie 000'&&document.querySelectorAll('#media .media-card').length===count,[category,expected]);
  }
  await page.locator('#mobile-brand').click();await page.waitForSelector('#home-panel:visible .recommendation-card');
  assert.equal(await page.locator('#catalog-panel').isVisible(),false,'the mobile logo opens Home');
  await page.locator('[data-mobile-category=film]').click();
  await page.locator('#mobile-search-toggle').click();await page.locator('#search').fill('');await page.waitForFunction(()=>document.getElementById('search').value===''&&document.querySelectorAll('#media .media-card').length>1);
  await page.locator('[data-mobile-category=film]').click();await page.waitForFunction(()=>document.getElementById('category').value==='film');
  await page.locator('#mobile-search-toggle').click();assert.equal(await page.locator('.global-search').isVisible(),true);
  await page.locator('#facet-genres').click();await noOverflow(page,'expanded genres');
  await page.locator('.facet-chip').filter({hasText:'Drama'}).click();
  await page.waitForFunction(()=>window.catalogFacets.values().genres.includes('Drama'));
  await page.locator('#facet-years').click();await noOverflow(page,'expanded years');
  const years=await page.locator('.facet-year').allTextContents();assert.equal(Number(years[0]),2026);
  await page.locator('.facet-year').filter({hasText:'2020'}).click();await page.locator('.facet-year').filter({hasText:'2024'}).click();
  assert.equal(await page.locator('.facet-year[aria-pressed=true]').count(),2);
  assert.deepEqual(await page.evaluate(()=>window.catalogFacets.values().years),[2020,2024]);
  await page.screenshot({path:'/private/tmp/chillcenter-mobile-web-built-dark.png'});
  // Return to the full film category before exercising virtual scroll.
  await page.locator('[data-mobile-category=film]').click();
  await page.evaluate(()=>{window.catalogFacets?.clear();document.getElementById('genre').value='';document.getElementById('year').value='';return loadPage();});
  await page.evaluate(()=>scrollTo(0,1800));await page.waitForTimeout(120);
  const before=await page.evaluate(()=>scrollY);
  // The virtual window deliberately retains overscan rows above the viewport.
  // Click a genuinely visible title, not the first offscreen overscan card
  // (Playwright would scroll to that card before opening the dialog).
  const visibleId=await page.evaluate(()=>[...document.querySelectorAll('#media .media-card')].find(el=>{const r=el.querySelector('h2').getBoundingClientRect();return r.top>200&&r.bottom<650;})?.dataset.mediaId);
  assert(visibleId,'a title is visible at the retained catalogue offset');
  await page.locator(`#media [data-media-id="${visibleId}"] h2`).click();await page.waitForSelector('#media-dialog[open]');
  await noOverflow(page,'detail');
  await page.locator('#media-dialog .dialog-close').click();
  await page.waitForFunction(y=>Math.abs(scrollY-y)<5,before);
  await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await page.waitForTimeout(150);
  const last=page.locator('#media .media-card').last();
  const lastBox=await last.boundingBox(),navBox=await page.locator('#mobile-nav').boundingBox();
  assert(lastBox&&lastBox.y+lastBox.height<=navBox.y+1,'last virtual row remains above navigation');
  await page.locator('[data-mobile-category=serie]').click();
  assert.equal(await page.locator('.global-search').isVisible(),false);
  await page.evaluate(()=>{window.catalogFacets.clear();return loadPage();});
  await page.locator('#media .media-card h2').first().click();await page.waitForSelector('.series-episodes .media-card');
  await page.waitForSelector('#series-playback button');
  assert.match(await page.locator('#series-playback-episode').textContent(), /1/);
  assert.equal(await page.locator('#series-tools').isVisible(),false);
  assert.equal(await page.locator('.series-season .season-provider').count(),0);
  await page.locator('#series-edit').click();
  assert.equal(await page.locator('#series-tools .season-provider').first().isVisible(),true);
  await page.setViewportSize({width:1280,height:950});
  assert.equal(await page.locator('#series-tools .season-provider').first().isVisible(),true);
  assert.equal(await page.locator('#mobile-search-toggle').isVisible(),false);
  await page.setViewportSize({width:390,height:844});
  await page.locator('#mobile-search-toggle').click();assert.equal(await page.locator('.global-search').isVisible(),true);
  await page.locator('[data-mobile-more]').click();await page.locator('[data-mobile-sagas]').click();
  assert.equal(await page.locator('.global-search').isVisible(),false);
  try{await page.waitForFunction(()=>!document.getElementById('collections-panel').hidden);}catch(error){console.error('sagas diagnostics',await page.evaluate(()=>({section:shellSection,message:document.getElementById('message').textContent,disabled:document.getElementById('show-sagas').disabled,handler:String(document.getElementById('show-sagas').onclick),sheet:document.getElementById('mobile-more-sheet').open})),errors);throw error;}await noOverflow(page,'sagas');
  await page.locator('[data-collection-id="fixture-saga"]').click();await page.waitForSelector('#collection-members .media-card');
  await noOverflow(page,'saga members');
  const collectionActions=await page.locator('#collection-members .actions').first().evaluate(el=>({opacity:getComputedStyle(el).opacity,buttons:[...el.querySelectorAll('button')].map(b=>({width:b.getBoundingClientRect().width,height:b.getBoundingClientRect().height}))}));
  assert.equal(collectionActions.opacity,'1');assert(collectionActions.buttons.every(b=>b.width>=44&&b.height>=44),'collection controls remain touch-sized without hover');
  await page.locator('[data-mobile-more]').click();await page.locator('[data-mobile-playlists]').click();
  await page.waitForFunction(()=>!document.getElementById('collections-panel').hidden);await noOverflow(page,'playlists');
  await page.locator('[data-mobile-more]').click();
  assert.equal(await page.locator('[data-mobile-config] svg use').getAttribute('href'),
   await page.locator('#admin-toggle svg use').getAttribute('href'),'mobile and sidebar share the settings icon');
  await page.locator('[data-mobile-config]').click();
  await page.waitForFunction(()=>!document.getElementById('admin-panel').hidden);await noOverflow(page,'configuration');
  assert.equal(await page.locator('#ai-settings').isVisible(),false);
  await checkLibraryButtons(page,"fr");
  await page.locator('#configuration-categories [data-category=appearance]').click();
  await page.locator('#interface-language').selectOption('en');await page.waitForFunction(()=>document.documentElement.lang==='en');
  assert.match(await page.locator('[data-mobile-category=serie]').textContent(),/TV shows|Series/);
  assert.match(await page.locator('[data-mobile-more]').textContent(),/More/);
  await page.locator('#configuration-categories [data-category=library]').click();
  await checkLibraryButtons(page,"en");
  await page.locator('#configuration-categories [data-category=appearance]').click();
  for(const theme of ['light','dark']){
   await page.evaluate(value=>document.documentElement.dataset.theme=value,theme);await noOverflow(page,`${theme} settings`);
  }
  const paletteCheck=await page.evaluate(async pack=>{
   const pixel=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
   function rgba(value) {
    pixel.clearRect(0,0,1,1);
    pixel.fillStyle=value;
    pixel.fillRect(0,0,1,1);
    return Array.from(pixel.getImageData(0,0,1,1).data);
   }
   function composite([r,g,b,a],below) {
    return [r,g,b].map((component,i)=>component*a/255+below[i]*(1-a/255));
   }
   function light(rgb) {
    return rgb.slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
      .reduce((l,v,i)=>l+v*[.2126,.7152,.0722][i],0);
   }
   const root=document.documentElement;
   const {theme:originalTheme,tone:originalTone}=root.dataset;
   const buttons=[...document.querySelectorAll('.sidebar .nav-item,.mobile-nav button,.mobile-sheet-actions button')]
     .filter(button=>button.querySelector('.nav-icon'));
   let minimum={ratio:Infinity};
   const colors=new Set();
   for(const theme of [{id:'off'},...pack.themes]) for(const tone of ['light','dark']) {
    root.dataset.theme=root.dataset.tone=tone;
    ChillThemePack.apply(theme.id==='off'?null:{id:theme.id,variant:theme[tone]},{defaultLogo:pack.default_logo});
    for(const button of buttons) {
     const icon=button.querySelector('.nav-icon');
     const surface=button.closest('.sidebar,.mobile-nav,.mobile-more-sheet');
     const back=composite(rgba(getComputedStyle(surface).backgroundColor),rgba(getComputedStyle(document.body).backgroundColor));
     const wasActive=button.classList.contains('active');
     for(const active of [false,true]) {
      button.classList.toggle('active',active);
      const foreground=rgba(getComputedStyle(icon).color);
      const background=composite(rgba(getComputedStyle(button).backgroundColor),back);
      const pair=[light(foreground),light(background)].sort((a,b)=>a-b);
      const ratio=(pair[1]+.05)/(pair[0]+.05);
      if(ratio<minimum.ratio) minimum={ratio,theme:theme.id,tone,name:button.textContent.trim()};
      if(active&&button.hasAttribute('data-mobile-home')) colors.add(foreground.join(','));
     }
     button.classList.toggle('active',wasActive);
    }
   }
   root.dataset.theme=originalTheme;
   root.dataset.tone=originalTone;
   await refreshAppearance();
   return {minimum,colors:colors.size};
  },themes);
  assert(paletteCheck.minimum.ratio>=3,JSON.stringify(paletteCheck.minimum));
  assert(paletteCheck.colors>=8,'navigation glyph colors follow the active palette');
  const visibleIcons=await page.locator('#mobile-nav button:visible .nav-icon').evaluateAll(icons=>icons.map(icon=>icon.getBBox().width));
  assert(visibleIcons.length>=4&&visibleIcons.every(width=>width>10),'inline symbols actually render in the mobile navigation');
  await page.setViewportSize({width:1280,height:950});await page.waitForTimeout(100);
  assert.equal(await page.locator('.sidebar').isVisible(),true);assert.equal(await page.locator('#mobile-nav').isVisible(),false);assert.equal(await page.locator('#mobile-brand').isVisible(),false);
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>{
   const panel=document.getElementById('player-panel');panel.hidden=false;document.body.classList.add('player-open');
   document.documentElement.dataset.ambiance='halloween';
   const button=document.createElement('button');button.id='test-mobile-fullscreen';button.textContent='Fullscreen presentation test';
   button.style.cssText='position:fixed;left:60px;top:180px;z-index:2000;max-width:250px';
   button.onclick=()=>ChillMobilePlayback.requestFromGesture();panel.append(button);
  });
  await page.locator('#test-mobile-fullscreen').click();
  await page.waitForFunction(()=>document.fullscreenElement===document.getElementById('player-panel'));
  assert.equal(await page.locator('#mobile-nav').isVisible(),false);
  assert.equal(await page.locator('.app-topbar').isVisible(),false);
  assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('.workspace'),'::before').content),'none');
  await page.setViewportSize({width:844,height:390});
  await page.waitForFunction(()=>document.getElementById('mobile-nav').hidden);
  // Inject OS-inset values, not a fake claim of physical cutout testing.
  for(const [left,right] of [[44,0],[0,44]]){
   await page.evaluate(([left,right])=>{document.documentElement.style.setProperty('--mobile-safe-left',`${left}px`);document.documentElement.style.setProperty('--mobile-safe-right',`${right}px`);document.documentElement.style.setProperty('--mobile-safe-bottom','21px');},[left,right]);
   const safe=await page.evaluate(()=>{const r=document.getElementById('native-video').getBoundingClientRect(),h=getComputedStyle(document.querySelector('.player-heading')),o=getComputedStyle(document.getElementById('player-overlay'));return {x:r.x,right:r.right,bottom:r.bottom,headingLeft:parseFloat(h.paddingLeft),headingRight:parseFloat(h.paddingRight),overlayLeft:parseFloat(o.paddingLeft),overlayRight:parseFloat(o.paddingRight)};});
   assert(safe.x>=left&&safe.right<=844-right&&safe.bottom<=369,`video avoids synthetic camera/home insets ${JSON.stringify(safe)}`);
   assert(safe.headingLeft>=left&&safe.headingRight>=right&&safe.overlayLeft>=left&&safe.overlayRight>=right,'player controls avoid left and right camera cutouts');
  }
  await page.evaluate(()=>{for(const edge of ['left','right','bottom'])document.documentElement.style.removeProperty(`--mobile-safe-${edge}`);});
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(async()=>{if(document.fullscreenElement)await document.exitFullscreen();document.getElementById('test-mobile-fullscreen').remove();document.getElementById('player-panel').hidden=true;document.body.classList.remove('player-open');});
  await page.waitForFunction(()=>!document.getElementById('mobile-nav').hidden);
  for(const event of ['halloween','christmas']){
   await page.evaluate(value=>document.documentElement.dataset.ambiance=value,event);
   assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('.workspace'),'::before').left),'0px');
  }
  // Mock only the browser policy to prove synchronous gesture ordering,
  // real-state reporting and fallback cleanup without fetching any video.
  const presentation=await page.evaluate(async()=>{
   const panel=document.getElementById('player-panel'),trace=[];
   panel.hidden=false;document.body.classList.add('player-open');
   const hint=document.getElementById('mobile-orientation-hint');
   let actual=false;const presented={hidden:false,requestFullscreen(){trace.push('request');actual=true;return Promise.resolve();}};
   const ctl=ChillMobilePlaybackCore.createController({window:{matchMedia:()=>({matches:true}),screen:{orientation:{lock:async mode=>trace.push(mode),unlock:()=>trace.push('unlock')}}},document:{get fullscreenElement(){return actual?presented:null;},exitFullscreen:async()=>{actual=false;trace.push('exit');}},panel:()=>presented,hint:()=>hint});
   const promise=ctl.requestFromGesture();trace.push('after-call');await promise;
   const immediate=trace.slice(0,2);ctl.stop();
   const denied=ChillMobilePlaybackCore.createController({window:{matchMedia:()=>({matches:true}),screen:{}},document:{},panel:()=>({requestFullscreen:()=>Promise.reject(new Error('denied'))}),hint:()=>hint});
   await denied.requestFromGesture();const fallback=!hint.hidden;
   await new Promise(resolve=>setTimeout(resolve,ChillMobilePlaybackCore.HINT_MS+50));
   denied.refreshMedia();denied.refreshViewport();denied.refreshLanguage();
   const expired=hint.hidden;denied.stop();
   panel.hidden=true;document.body.classList.remove('player-open');return {immediate,fallback,expired,cleaned:hint.hidden};
  });
  assert.deepEqual(presentation.immediate,['request','after-call']);assert(presentation.fallback&&presentation.expired&&presentation.cleaned);
  assert.deepEqual(errors,[]);
  console.log('PASS built mobile web: 320/390/430/736/844 layouts, 1280 desktop restore, bottom navigation in both orientations, conditional Downloads, secondary categories in Plus, profile/touch targets, virtual rows and preserved detail scroll, live genre/year filters, nonempty collections/configuration, EN/FR, theme-aware navigation contrast, AI excluded; real Chromium fullscreen entry/exit, orientation denial mocked, no physical-device or live video claim.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
