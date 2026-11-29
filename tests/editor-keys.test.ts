import './editor-model.test';
import {test} from 'node:test';import assert from 'node:assert/strict';import {editorKeyEdit as edit} from '../lib/platform/editor-keys';
test('brackets pair and closing characters are skipped',()=>{assert.deepEqual(edit('for',3,3,'('),{source:'for()',start:4,end:4});assert.deepEqual(edit('for()',4,4,')'),{source:'for()',start:5,end:5});assert.equal(edit('',0,0,'{')?.source,'{}')});
test('selection wraps and paired deletion preserves surrounding code',()=>{assert.deepEqual(edit('hello',0,5,'['),{source:'[hello]',start:1,end:6});assert.deepEqual(edit('a()b',2,2,'Backspace'),{source:'ab',start:1,end:1})});
test('Enter creates an indented block with the caret inside',()=>{assert.deepEqual(edit('  {}',3,3,'Enter'),{source:'  {\n    \n  }',start:8,end:8});assert.equal(edit('if True:',8,8,'Enter','python')?.source,'if True:\n    ')});
test('for Tab inserts a usable loop body',()=>{const next=edit('for',3,3,'Tab');assert.equal(next?.source,'for (let i = 0; i < 10; i++) {\n  \n}');assert.equal(next?.source.slice(next.start,next.start+2),'\n}')});
test('quotes avoid escaped and word-internal insertion',()=>{assert.equal(edit('don',3,3,"'"),null);assert.equal(edit('\\',1,1,'"'),null);assert.equal(edit('',0,0,'"')?.source,'""')});

const enter=(source:string)=>edit(source,source.length,source.length,'Enter','python')!;
test('Python Enter indents nested suites and headers with comments by four spaces',()=>{
 for(const header of ['if ready:','for item in items:','async def main():','with open(path) as f:','match value:','case 1:','except ValueError:'])assert.equal(enter('    '+header+' # note').source,'    '+header+' # note\n        ');
 assert.equal(enter('if (\n    ready\n):').source,'if (\n    ready\n):\n    ');
 assert.equal(enter('\tif ready:').source,'\tif ready:\n\t    ');
});
test('Python indentation ignores colons and brackets in comments and strings',()=>{
 for(const line of ['# if ready:','print("if ready:")','text = "["','name: str','url = "https://sukoaa.com:"'])assert.equal(enter(line).source,line+'\n');
 assert.equal(enter('    text = """\nif ready:').source,'    text = """\nif ready:\n');
 assert.equal(enter('    print("hello") # (').source,'    print("hello") # (\n    ');
});
test('Python continuation keeps the opening indentation and pairs closing brackets',()=>{
 assert.equal(enter('values = [\n    1,').source,'values = [\n    1,\n    ');
 assert.equal(enter('    result = call(\n        arg,').source,'    result = call(\n        arg,\n        ');
 assert.deepEqual(edit('values = []',10,10,'Enter','python'),{source:'values = [\n    \n]',start:15,end:15});
});
test('Python Enter steps back after terminal statements and preserves ordinary body indentation',()=>{
 for(const line of ['return result','raise ValueError("bad")','break','continue','pass'])assert.equal(enter('        '+line+' # done').source,'        '+line+' # done\n    ');
 assert.equal(enter('        print("return")').source,'        print("return")\n        ');
 assert.equal(enter('        yield value').source,'        yield value\n        ');
});
test('Python Tab and Backspace use four-space stops without affecting other languages',()=>{
 assert.equal(edit('  ',2,2,'Tab','python')?.source,'    ');
 assert.equal(edit('        ',8,8,'Backspace','python')?.source,'    ');
 assert.equal(edit('      ',6,6,'Backspace','python')?.source,'    ');
 assert.equal(edit('    text',4,4,'Tab','python',true)?.source,'text');
 assert.equal(edit('for',3,3,'Tab','python')?.source,'for i in range(10):\n    ');
 assert.equal(edit('',0,0,'Tab','javascript')?.source,'  ');
});
