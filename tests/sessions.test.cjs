const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('index.html','utf8');
const js = fs.readFileSync('studio.js','utf8');
const smoothSpeech = require('../smooth.js');
function setup(disabled=false, pack=null) {
  const nodes = {};
  class Element {
    constructor() { Object.assign(this, {value:'',textContent:'',hidden:true,options:[],maxLength:20000,attrs:{},parts:{}}); }
    querySelector(selector) {return this.parts[selector] ||= new Element();}
    add(option) {this.options.push(option);}
    replaceChildren(...options) {this.options=options;}
    setAttribute(key,value) {this.attrs[key]=value;}
    focus(){}
  }
  for (const id of html.matchAll(/id="([^"]+)"/g)) nodes[id[1]]=new Element();
  for(const k of ['auto','fillers','repeats']) nodes[k].checked=true;
  nodes.speed.value='1';
  nodes.language.value='en-IN';
  nodes.language.selectedOptions=[{textContent:'English (India)'}];
  nodes.settings.showModal=()=>{nodes.settings.open=true;};
  const tasks=new Map();
  function later(fn,delay) {tasks.set(fn,delay);return fn;}
  const clear=t=>tasks.delete(t);
  const resume=()=>{for (const [f,delay] of [...tasks.entries()]) if(delay<600) {clear(f); f();}};
  const mics=[], played=[];
  let recording=false;
  class FakeMic {
    start(){assert.equal(recording,false);mics.push(this);recording=true;this.onstart();}
    result(text,isFinal=true) {this.onresult({results:[Object.assign([{transcript:text}], {isFinal})]});}
    stop(){recording=false;this.onend();}
    abort(){recording=false;}
  }
  if(pack) {
    FakeMic.prototype.processLocally=false;
    FakeMic.available=async options=>{assert.equal(options.processLocally,true);return pack.state;};
    FakeMic.install=async options=>{pack.downloads++;pack.state='available';return true;};
  }
  const win={
    addEventListener(){},
    webkitSpeechRecognition:disabled?null:FakeMic,
    SpeechSynthesisUtterance:class Voice {constructor(text){this.text=text;}},
    speechSynthesis:{speak(u){assert.equal(recording,false); played.push(u);},cancel(){},getVoices(){return [];}}
  };
  vm.runInNewContext(js,{window:win,document:{body:{dataset:{}},getElementById:id=>nodes[id],querySelectorAll:()=>[]},navigator:{language:'en-US'},smoothSpeech,
    Option:class {},SpeechSynthesisUtterance:win.SpeechSynthesisUtterance,setTimeout:later,clearTimeout:clear,setInterval(){},clearInterval(){}});
  return {nodes,mics,played,resume,recording:()=>recording};
}
test('interim captions, final phrase, mic paused during speech, resume and stop',()=>{
 const {nodes:n,mics,played,resume,recording}=setup();
 n.power.onclick();assert.equal(n.status.textContent,'Listening');assert.equal(mics[0].lang,'en-IN');
 mics[0].result('I I need',false);assert.equal(n.smoothed.textContent,'I need.');assert.equal(played.length,0);
 mics[0].result('I I need a, um, minute');assert.equal(played[0].text,'I need a minute.');assert.equal(recording(),false);
 played[0].onend();resume();assert.equal(mics.length,2);
 mics[1].result('Please wait');assert.equal(played[1].text,'Please wait.');
 n.power.onclick();played[1].onend();resume();assert.equal(mics.length,2);assert.equal(recording(),false);
 assert.equal(n.status.textContent,'Ready');
});
test('continuous recognition without playback, then stop',()=>{
 const {nodes:n,mics,played,recording}=setup();
 n.auto.checked=false;n.power.onclick();assert.equal(mics[0].continuous,true);
 mics[0].result('I need a minute');assert.equal(recording(),true);assert.equal(played.length,0);
 n.power.onclick();assert.equal(recording(),false);assert.equal(n.original.readOnly,false);
});
test('sample plays original then cleaned text and preserves manual text',()=>{
 const {nodes:n,mics,played}=setup();
 n.original.value='hi hi there';n.original.oninput();n.sample.onclick();assert.equal(played.length,1);
 played[0].onend();assert.equal(played[1].text,'I need to go to the pharmacy before it closes.');
 played[1].onend();n.sample.onclick();assert.equal(n.original.value,'hi hi there');assert.equal(mics.length,0);
 n.clear.onclick();assert.equal(n.smoothed.textContent,'');
});
test('mic permission denied, no automatic retry, typed fallback',()=>{
 const {nodes:n,mics,resume}=setup();
 n.power.onclick();mics[0].onerror({error:'not-allowed'});mics[0].onend();resume();
 assert.equal(mics.length,1);assert.equal(n.original.readOnly,false);assert.match(n.noticeText.textContent,/Allow the microphone/);
 n.original.value='uh can we we meet?';n.original.oninput();assert.equal(n.smoothed.textContent,'Can we meet?');
});
test('unsupported mic does not disable playback',()=>{
 const {nodes:n,played}=setup(true);n.power.onclick();assert.equal(n.notice.hidden,false);
 n.original.value='hello';n.original.oninput();n.playClean.onclick();assert.equal(played[0].text,'Hello.');
});
test('clear cancels playback and late callbacks',()=>{
 const {nodes:n,played}=setup();n.original.value='please wait';n.original.oninput();n.playClean.onclick();n.clear.onclick();
 played[0].onend();assert.equal(n.status.textContent,'Ready');assert.equal(n.original.value,'');
});
test('network failure offers a local pack without downloading until requested',async()=>{
 const pack={state:'downloadable',downloads:0};
 const {nodes:n,mics}=setup(false,pack);
 n.power.onclick();mics[0].onerror({error:'network'});
 assert.equal(n.localHelp.hidden,false);n.localHelp.onclick();
 await new Promise(setImmediate);
 assert.equal(pack.downloads,0);assert.equal(n.useLocal.hidden,false);
 await n.useLocal.onclick();assert.equal(pack.downloads,1);
 assert.equal(mics.length,1);
 n.power.onclick();assert.equal(mics[1].processLocally,true);
 mics[1].onerror({error:'service-not-allowed'});assert.match(n.noticeText.textContent,/On-device/);
 assert.equal(mics.length,2);
});
