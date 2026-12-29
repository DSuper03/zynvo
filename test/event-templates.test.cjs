const test = require('node:test');
const assert = require('node:assert/strict');
const ts = require('typescript');
const fs = require('node:fs');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const source = fs.readFileSync(require.resolve('../src/app/events/components/EventTemplates.tsx'),'utf8');
const {outputText} = ts.transpileModule(source, {compilerOptions:{
  module:ts.ModuleKind.CommonJS, jsx:ts.JsxEmit.ReactJSX, target:ts.ScriptTarget.ES2020
}});
const components = {};
new Function('exports','require',outputText)(components,require);
const { templates,TemplatePicker,TemplateFields,TemplateSummary }=components;
const render=(component,props)=>renderToStaticMarkup(React.createElement(component,props));
test('competition covers quizzes and seminar is individual',()=>{
  assert.match(render(TemplatePicker,{value:'competition'}),/Quizzes, rounds/);
  assert.ok(templates.competition.questions.includes('Quiz category'));
  assert.ok(!templates.seminar.teams && !templates.seminar.prizes);
});
test('each template renders its fields and fits the API limits',()=>{
  for(const [kind,t] of Object.entries(templates)){
    const html=render(TemplateFields,{kind,details:{}});
    assert.equal((html.match(/<input/g)||[]).length,t.fields.length);
    assert.ok(t.fields.length<=8 && t.questions.length<=10);
    for(const label of t.fields) assert.match(label,/^[A-Z][A-Za-z &/-]{0,49}$/);
  }
});
test('old events have no blank panel and organizer text is escaped',()=>{
  assert.equal(render(TemplateSummary,{}),'');
  assert.equal(render(TemplateSummary,{details:{Speaker:' '}}),'');
  assert.match(render(TemplateSummary,{details:{Speaker:'<script>'}}),/&lt;script&gt;/);
});
