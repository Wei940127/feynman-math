const waits=[1,3,7,14,30]
export function schedule(old,pass,now=Date.now()){
 if(!pass)return {stage:0,due:now+600000,at:now}
 if(old?.due>now)return old
 const stage=Math.min((old?.stage||0)+1,waits.length)
 const next=new Date(now);next.setDate(next.getDate()+waits[stage-1])
 return {stage,due:+next,at:now}
}
export function state(x,now=Date.now()){
 return !x?'未练':x.due<=now?'到期':!x.stage?'待重练':x.stage>=3?'已巩固':'学习中'
}
const tips={
 abate:'词族 · abatement 减轻、减少',
 abbreviate:'brev 表示短，联系 brief 和 abbreviation。',
 aborigine:'注意语境 · 指人时可能过时或冒犯，宜尊重当地自称。',
 accentuate:'accent 重音、强调 + -uate 动词后缀。',
 acorn:'联想 · oak 橡树的果实是 acorn。',
 bilingual:'bi- 双 + lingu 语言 + -al 形容词后缀。',
 autobiography:'auto- 自己 + bio 生命 + graph 写。',
 electromagnetic:'electro- 电 + magnetic 磁的。',
 gastrointestinal:'gastro- 胃 + intestinal 肠的。',
 cardiovascular:'cardio- 心脏 + vascular 血管的。',
 decode:'de- 解开 + code 编码。',
 microscope:'micro- 微小 + scope 观察工具。',
 endoscope:'endo- 内部 + scope 观察工具。',
 astronomy:'astro- 星体 + -nomy 学科。',
 astronaut:'astro- 星体 + naut 航行者。',
 multilateral:'multi- 多 + lateral 侧面的。',
 photocopy:'photo- 光 + copy 复制。',
 transnational:'trans- 跨越 + national 国家的。',
 systemic:'system 体系 + -ic 形容词后缀。',
 negro:'历史用语 · 在现代英语中通常被视为冒犯性称呼。'
}
const families=[
 ['mis- 表示错误','misplace misrepresent misconception misunderstand misread mislead misuse'],
 ['re- 再次、重新','redesign recapture reshape rebuild reread rewrite restart replay reuse'],
 ['dis- 否定或逆转','discomfort discontinue disinfect dislocate disorientate disagree dislike disconnect'],
 ['pre- 在…之前','prehistoric prelude predispose precursor preview preheat preschool'],
 ['under- 在下面、低于','undercover undercut underground underwater underestimate'],
 ['co- 共同','coexist cooperate coauthor'],
 ['sub- 在下方、在…之下','subconscious submarine subway'],
 ['super- 超越','supernatural superhuman'],
 ['multi- 多个','multilateral multicultural multilingual'],
 ['poly- 多种','polytechnic polygon polynomial'],
 ['inter- 在…之间','international interpersonal interconnect'],
 ['anti- 反对、抵抗','antagonist antibacterial antisocial'],
 ['contra- 相反、对抗','contraception contraceptive contradict'],
 ['dys- 异常或困难','dysfunction dyslexia'],
 ['de- 消除、逆转','deconstruct deflate destabilize defrost'],
 ['-ist 从事者、主张者','atheist populist artist scientist pianist novelist'],
 ['-ity 性质或状态','anonymity atrocity divinity parity simplicity activity'],
 ['-ic 与…有关的','systemic seismic pessimistic simplistic artistic historic'],
 ['-al 与…相关的','paternal renal choral contractual pictorial astronomical viral natural cultural'],
 ['-ion / -tion 动作或结果','cohesion compulsion demolition dissolution dissertation education invention'],
 ['-ive 与行为或性质有关','cohesive repetitive creative active'],
 ['-ful 充满、具有','fruitful wistful helpful careful beautiful'],
 ['-ment 形成名词','pronouncement movement development agreement'],
 ['-ise / -ize 使…化','customise mechanise personalise harmonise modernize organize'],
 ['-ly 表示方式或程度','gravely soundly slowly quickly carefully'],
 ['astr- 星体','astronomical astronomy asteroid'],
 ['psych- 心理、精神','psyche psychoanalyse psychotic psychology'],
 ['cosm- 世界、宇宙','cosmology cosmopolitan cosmos'],
 ['gen- 出生、族类','genocide genital generation'],
 ['sept- 七','septet septuple'],
 ['therm- 热','thermal thermometer thermostat'],
 ['dict- 说','dictate predict verdict'],
 ['tract- 拉','retract protracted attract extract'],
 ['port- 搬运','transport export import portable porter'],
 ['scrib / script 写','conscript describe manuscript'],
 ['cred- 相信','creed credible credit'],
 ['vid / vis 看','visible vision video'],
 ['phon- 声音','telephone phonetic microphone'],
 ['bio- 生命','biology biography biotechnology'],
 ['photo- 光','photon photography photosynthesis'],
 ['milli- 千分之一','millimetre milligram millisecond'],
 ['micro- 微小','microbe microscope microbiology'],
 ['geo- 地球、土地','geology geography geometry'],
 ['hydro- 水','hydrogen hydroelectric'],
 ['trans- 跨越、转移','transfuse transfer translate'],
 ['ex- 向外','exodus expend export'],
 ['-logy 学科、研究','cosmology biology geology psychology physiology'],
 ['-less 缺少','careless homeless helpless'],
 ['-ness 性质或状态','kindness darkness happiness'],
 ['-able 能够…的','readable washable predictable']
]
const hints=new Map()
for(const [hint,group] of families)for(const word of group.split(' ')){
 if(!hints.has(word))hints.set(word,[])
 hints.get(word).push(hint)
}
export function parts(word){
 if(Object.hasOwn(tips,word))return tips[word]
 return hints.has(word)?'构词线索 · '+hints.get(word).join('；'):''
}
