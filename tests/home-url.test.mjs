import test from 'node:test';
import assert from 'node:assert/strict';
import {canonicalHomeURL,cleanHomeLocation} from '../src/shared/home-url.ts';
test('home drops only empty root fragments and preserves query and Pages base',()=>{
 for(const suffix of ['#/','#','']) assert.equal(canonicalHomeURL('https://youpoisk.github.io/web/?source=x'+suffix),'https://youpoisk.github.io/web/?source=x');
 for(const hash of ['#/profile','#/video/abc#','#/video/abc','#/login','#/callback?code=secret&state=x','#/?filter=x']) assert.equal(canonicalHomeURL('https://youpoisk.github.io/web/'+hash),'https://youpoisk.github.io/web/'+hash);
 assert.equal(canonicalHomeURL('http://127.0.0.1:5173/#/'),'http://127.0.0.1:5173/');
});
test('canonical cleanup preserves history state without pushing a new entry',()=>{
 const state={entry:3}; const calls=[];
 const browser={location:{href:'https://youpoisk.github.io/web/#/'},history:{state,replaceState(...args){calls.push(args)}}};
 cleanHomeLocation(browser);assert.deepEqual(calls,[[state,'','https://youpoisk.github.io/web/']]);
 browser.location.href='https://youpoisk.github.io/web/#/profile';cleanHomeLocation(browser);assert.equal(calls.length,1);
});
