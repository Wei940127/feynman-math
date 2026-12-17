import assert from 'node:assert/strict'
import {wordGrid} from '../wordgrid.js'
import {vocabularyIndex} from '../vocab.js'
const item=(str,x,y,hasEOL=false)=>({str,transform:[1,0,0,1,x,y],hasEOL})
const page=[item('Vocabulary list',180,800)]
for(const [i,w] of ['PAPER','PEN','PLASTIC','PURPLE'].entries())page.push(item(w,200,700-22*i))
page.push(item('ELECTROMAGNETI',70,700,true),item('C',70,685))
for(const [i,w] of ['ELM','GAS','MAP'].entries())page.push(item(w,70,663-22*i))
const words=wordGrid(page).map(x=>x.word)
assert.deepEqual(words,['ELECTROMAGNETIC','ELM','GAS','MAP','PAPER','PEN','PLASTIC','PURPLE'])
assert.equal(vocabularyIndex([words.join('\n')],'b').nodes.length,8)
const list=vocabularyIndex(['Unit 1 School\napple /ˈæpl/ n. 苹果\nbook n. 书\nlook after 照顾','book v. 预订'],'a','单词.txt')
assert.equal(list.nodes.length,3)
assert.deepEqual(list.nodes[1].pages,[1,2])
assert.equal(list.nodes[1].entries[1].meaning,'预订')
assert.equal(list.nodes[0].entries[0].sound,'/ˈæpl/')
assert.equal(list.nodes[2].name,'look after')
assert.equal(vocabularyIndex(['Unit 1 Travel\nWe went to the park. I liked the trees.'],'x'),undefined)
console.log('Vocabulary checks passed')