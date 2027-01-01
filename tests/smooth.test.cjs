const test = require('node:test');
const assert = require('node:assert/strict');
const clean = require('../smooth.js');
const cases = [
 ["I imagine that I invented it","I imagine that I invented it."],
 ["I, um, think we can go.","I think we can go."],
 ["I-I-I need to, to, um, uh, go to the, the pharmacy before it closes.","I need to go to the pharmacy before it closes."],
 ["c-c-could you, could you help me?","Could you help me?"],
 ["I I I have a a question","I have a question."],
 ["Um, erm, uhhh...",""],
 ["Will you will you come along?","Will you come along?"],
 ["I think we should I think we should go now","I think we should go now."],
 ["It's very very cold. We had had enough.","It's very very cold. We had had enough."],
 ["We can. We can do this!","We can. We can do this!"],
 ["Please call 11 11 at 3.45.","Please call 11 11 at 3.45."],
 ["th-th-thanks for your help","Thanks for your help."],
 ["I'm going to the park.\nuh, I'm home","I'm going to the park.\nI'm home."],
 ["umm I I love it","Umm I love it.",{fillers:false}],
 ["I I um like that","I I like that.",{repeats:false}],
 ["um, you you","um, you you",{fillers:false,repeats:false}],
 ["",""]
];
for (const [input,expected,opts] of cases) test(input || 'empty',()=>assert.equal(clean(input,opts),expected));
test('Long transcripts',()=>assert.equal(clean('hello '.repeat(3000)),'Hello.'));
