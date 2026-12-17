export const fields={
 数学:'有理数 三角形 一次函数 二次函数 数轴 方程 平行四边形 正比例函数',
 物理:'欧姆定律 电流 电阻 电压 电功率 浮力 牛顿第一定律 摩擦力 光的反射 动能 势能 机械能',
 生物:'光合作用 呼吸作用 细胞膜 叶绿体 细胞核 生态系统 食物链 遗传物质 染色体 自然选择',
 化学:'质量守恒定律 化学方程式 化合价 氧化反应 原子结构 元素周期表 二氧化碳 氧气 催化剂',
 历史:'工业革命 蒸汽机 珍妮纺纱机 新航路开辟 文艺复兴 鸦片战争 辛亥革命 秦始皇 丝绸之路',
 地理:'经纬度 海拔 纬度 经度 海陆分布 季风 气候类型 降水量 水循环 洋流 地形 地势',
 语文:'中心思想 叙述视角 比喻 拟人 排比 议论文 论点 论据 论证 古诗词 描写 修辞',
 英语:'一般过去时 过去完成时 现在完成时 现在进行时 定语从句 被动语态 虚拟语气 Grammar Vocabulary',
 编程:'Python JavaScript 循环语句 条件语句 数据类型 递归 列表推导式 算法复杂度 二分查找',
 经济学:'需求曲线 供给曲线 供需关系 机会成本 通货膨胀 边际效用 市场均衡 需求弹性',
 哲学:'唯物主义 唯心主义 认识论 形而上学 思想实验 伦理学',
 心理学:'认知偏差 确认偏误 工作记忆 经典条件反射 操作性条件反射',
 通用:''
}
export const vocabulary=[...new Set(Object.values(fields).flatMap(x=>x.split(' ')).filter(Boolean))]
export function subjectOf(title='',body=''){
 const alias={数学:'math',物理:'physics',生物:'biology',化学:'chemistry',历史:'history',地理:'geography',英语:'english',编程:'python|javascript|编程',经济学:'经济',心理学:'心理'}
 const direct=Object.keys(fields).find(k=>title.includes(k)||alias[k]&&new RegExp(alias[k],'i').test(title))
 if(direct)return direct
 const sample=body.slice(0,80000)
 const top=Object.entries(fields).map(([k,v])=>[k,v.split(' ').filter(x=>x&&sample.includes(x)).length]).sort((a,b)=>b[1]-a[1])
 return top[0][1]&&top[0][1]>top[1][1]?top[0][0]:'通用'
}
export const bridges=[
 ['正比例函数','欧姆定律','应用','电阻固定时，电流与电压成正比。'],
 ['反比例函数','欧姆定律','应用','电压固定且非零时，电流与电阻成反比。'],
 ['光合作用','呼吸作用','对比','比较两种过程中的物质变化与能量转化。'],
 ['二氧化碳','光合作用','应用','植物利用二氧化碳和水合成有机物。'],
 ['工业革命','蒸汽机','应用','蒸汽动力如何改变工厂选址？请对照两处材料。'],
 ['纬度','气候类型','因果','纬度影响太阳辐射分布，气候还受海陆和地形等因素影响。'],
 ['一次函数','需求曲线','类比','在简化的线性需求模型中，斜率表示价格与需求量的变化关系。'],
 ['论据','论证','应用','找出作者如何用材料支持论点。']
]
