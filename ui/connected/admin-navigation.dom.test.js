const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
test('admin navigation starts nonblocking sync independently of sequential admin reads',async()=>{
 const source=fs.readFileSync(__dirname+'/app.js','utf8'),calls=[],panel={hidden:true};
 const toggle={},get=id=>id==='admin-toggle'?toggle:panel;
 let busy=false;
 const read=async command=>{if(busy){calls.push('SKIPPED:'+command.action);return null;}busy=true;calls.push(command.action);await new Promise(resolve=>setImmediate(resolve));busy=false;return {stage:'connected'};};
 const sandbox={$:get,state:{server_id:'s',profile_id:'p'},shellSection:'catalog',syncCatalog:()=>{calls.push('background_sync');return new Promise(()=>{});},stopPlayerForNavigation:async()=>true,run:read,pollScan:()=>read({action:'scan_status'}),window:{openMissingVideos:()=>{calls.push('missing_videos_ready');},refreshTmdbStatus:()=>read({action:'tmdb_status'})}};
 sandbox.shellShow=section=>{sandbox.shellSection=section;};
 vm.createContext(sandbox);vm.runInContext(source.match(/\$\("admin-toggle"\)\.onclick=[^\n]*/)[0],sandbox);
 await toggle.onclick();
 assert.equal(panel.hidden,false,'Administration never opened');assert.deepEqual(calls,['missing_videos_ready','background_sync','scan_status','tmdb_status']);
});
