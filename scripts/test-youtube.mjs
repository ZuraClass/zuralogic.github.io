// No API calls or repository writes. Only a temporary fixture can be updated.
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
const cwd=mkdtempSync(join(tmpdir(),'zl-feed-'));
mkdirSync(join(cwd,'data'));
const file=join(cwd,'data/youtube.json');
const previous={playlist:{id:'test',items:[{id:'cached'}]}};
writeFileSync(file,JSON.stringify(previous));
const fixture=join(cwd,'offline.mjs');
writeFileSync(fixture,`
 globalThis.fetch=async url=>{
   const name=url.pathname.split('/').pop();
   const items={
     channels:[{contentDetails:{relatedPlaylists:{uploads:'sample'}},statistics:{},snippet:{title:'Test',thumbnails:{default:{url:'about:blank'}}}}],
     playlistItems:[{contentDetails:{videoId:'sample'}}],
     videos:process.env.EMPTY?[]:[{id:'sample',snippet:{title:'Local fixture'}}],
     playlists:[]
   }[name];
   return {ok:true,json:async()=>({items})};
 };`);
for(const empty of ['1','']){
 const child=spawnSync(process.execPath,['--import',fixture,resolve('scripts/update-youtube.mjs')],{cwd,env:{YOUTUBE_API_KEY:'test-only',YT_PLAYLIST:'test',EMPTY:empty}});
 const data=JSON.parse(readFileSync(file));
 assert.equal(child.status,empty?1:0);
 assert.deepEqual(data.playlist,previous.playlist);
 if(empty)assert.deepEqual(data,previous);
 else assert.equal(data.latest[0].id,'sample');
}
console.log('PASS empty uploads preserve snapshot and partial refresh retains playlist');
