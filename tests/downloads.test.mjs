import test from 'node:test';
import assert from 'node:assert/strict';
import { releaseFromApi, latestRelease } from '../src/data/nadare-release.mjs';
const url='https://github.com/frostlinuxdev/nadare/releases/download/v0.1.0b99/Nadare-0.1.0b99-x86_64.AppImage';
const api={tag_name:'v0.1.0b99',assets:[{name:'SHA256SUMS',browser_download_url:'https://example.org/sum'},{name:'Nadare-0.1.0b99-x86_64.AppImage',browser_download_url:url}]};
test('selects the actual AppImage, not checksum/signature assets',()=>assert.deepEqual(releaseFromApi(api),{version:'0.1.0b99',url}));
test('rejects unrelated repositories and credential-bearing URLs',()=>{
 for(const bad of ['https://evil.invalid/a.AppImage','https://github.com/other/repo/releases/download/a.AppImage','https://user:secret@github.com/frostlinuxdev/nadare/releases/download/a.AppImage']){
  assert.equal(releaseFromApi({...api,assets:[{name:'Nadare-0.1.0b99-x86_64.AppImage',browser_download_url:bad}]}),null);
 }
});
test('rejects malformed, draft and missing releases',()=>{
 for(const bad of [null,{}, {...api,draft:true}, {...api,assets:[]}, {...api,tag_name:'nonsense'}])assert.equal(releaseFromApi(bad),null);
});
test('uses cached direct link if API is unavailable',async()=>{
 const cached={version:'0.1.0b24',url:'https://github.com/frostlinuxdev/nadare/releases/download/v0.1.0b24/Nadare-0.1.0b24-x86_64.AppImage'};
 for(const fetcher of [async()=>{throw Error('offline')},async()=>({ok:false})])assert.deepEqual(await latestRelease(cached,fetcher),cached);
});
test('uses latest metadata without downloading an asset',async()=>{
 const urls=[];const result=await latestRelease({},async u=>{urls.push(u);return {ok:true,json:async()=>api}});
 assert.equal(result.url,url);assert.deepEqual(urls,['https://api.github.com/repos/frostlinuxdev/nadare/releases/latest']);
});
