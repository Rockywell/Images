import test from 'node:test';
import assert from 'node:assert/strict';
import {fitPools} from '../ui/pool-fit.mjs';

const fit=overrides=>fitPools({available:340,art:112,title:86,picker:116,iconRow:32,namedRow:75,rowWidth:340,touch:true,...overrides});
test('a single pool fits beside the sprite on a phone even when the picker must move above',()=>{
 assert.deepEqual(fit({}),{inline:true,pickerInline:false,names:false});
 assert.deepEqual(fit({available:480}),{inline:true,pickerInline:true,names:false});
});
test('names are shown on touch only when every name fits in the separate row',()=>{
 assert.deepEqual(fit({iconRow:200,namedRow:335}),{inline:false,pickerInline:false,names:true});
 assert.deepEqual(fit({iconRow:200,namedRow:341}),{inline:false,pickerInline:false,names:false});
 assert.deepEqual(fit({iconRow:200,namedRow:335,touch:false}),{inline:false,pickerInline:false,names:false});
});
test('an icon row never needs to wrap in the header',()=>{
 assert.equal(fit({iconRow:118}).inline,true);
 assert.equal(fit({iconRow:119}).inline,false);
 assert.equal(fit({available:0,iconRow:32,namedRow:75}).names,true);
});
