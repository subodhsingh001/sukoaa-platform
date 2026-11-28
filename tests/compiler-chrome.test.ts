import test from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToString,renderToStaticMarkup} from 'react-dom/server';
import {CompilerMenu,CompilerFontControl} from '../components/workspace/CompilerChrome';

const changeFont=()=>{};
function options(fontSize=18){return createElement(CompilerMenu,{fontSize,onFontChange:changeFont,children:createElement('button',{type:'button','data-compiler-menu-close':true},'Open files')});}

test('compiler options SSR starts closed with stable ARIA ids and no native open state',()=>{
 const first=renderToString(options()),second=renderToString(options());
 assert.equal(first,second,'The same initial tree must produce the same server markup');
 assert.match(first,/^<div class="compiler-menu">/);
 assert.doesNotMatch(first,/<details\b|<summary\b|\sopen(?:=|\s|>)/);
 assert.match(first,/class="compiler-menu-trigger"[^>]*aria-expanded="false"/);
 const controls=first.match(/aria-controls="([^"]+)"/)?.[1];assert.ok(controls);
 assert.ok(first.includes('id="'+controls+'" class="compiler-menu-panel"'));
 assert.match(first,/class="compiler-menu-panel"[^>]*hidden=""/);
});

test('mobile font controls lead the options content while desktop controls render separately',()=>{
 const html=renderToStaticMarkup(options());
 assert.ok(html.indexOf('class="compiler-font-mobile"')<html.indexOf('Open files'));
 assert.match(html,/aria-label="Editor text size"/);
 assert.match(html,/18px/);
 assert.doesNotMatch(html,/compiler-font-desktop/);
 const desktop=renderToStaticMarkup(createElement(CompilerFontControl,{fontSize:20,onFontChange:changeFont}));
 assert.match(desktop,/^<div class="compiler-font-desktop">/);
 assert.match(desktop,/20px/);
 assert.doesNotMatch(desktop,/compiler-menu-panel|compiler-font-mobile/);
});
