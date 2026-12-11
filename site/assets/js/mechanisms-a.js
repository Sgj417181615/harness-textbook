/* Teaching diagrams, not DSH commands or configuration. */
globalThis.DSH_MECHANISMS = Object.assign(globalThis.DSH_MECHANISMS || {}, {
  ch05: {
    title: '装了插件，为什么这一步还没有校对工具？',
    question: '先猜：缺注册表，和注册成功但本步条件不满足，该查同一个地方吗？',
    analogy: '把工具想成选修课：教务处要先开门，老师才能登记；登记过的课也不一定在今天的选课单上。',
    nodes: ['加载插件', '等注册表', '注册校对工具', '本步选工具', '列入工具单'],
    edges: [[0,1],[1,2],[0,2],[2,3],[3,4]],
    choices: [
      {label:'注册表已就绪',path:[0,2,3,4],stop:false,result:'模型这一步可以看到校对工具。',why:'设定本步准入条件为真，用原生工具执行器且没有额外限制。插件取得 ctx.tools 注册校对工具；本步解析工具集时选中它。可见不等于模型一定会调用。',evidence:'查两份清单：注册表有它，本步选中的工具集也有它。'},
      {label:'注册表尚未提供',path:[0,1],stop:true,result:'插件等候依赖，尚未注册校对工具。',why:'示例插件声明 inject: [\'tools\']。Cordis 等待服务就绪，而不是先运行 apply、让模型在调用时才发现注册表缺失。若随后服务出现，沿“等注册表 → 注册校对工具”继续。',evidence:'查依赖 tools 是否已提供，不要先改工具名称或提示词。'},
      {label:'这一步条件为假',path:[0,2,3],stop:true,result:'校对工具已注册，却不在本步可调用的工具里。',why:'注册时可以设置 when 条件。这里它正常返回 false，不是抛出异常，也不是整个模型步骤被禁止。下一步会重新判断。',evidence:'在注册定义中能找到它；对照该步的 resolved tool set，只有本步清单缺它。'}
    ],
    source:'教学示意，非实时装配图。本机 DSH CLI 0.2.2-rc.5：docs/user/develop/basic/tool.zh.md（7–36 行）；@deepseek-ai/dsh-tools/README.md（67–77 行，Conditional tools / Select an executor）。'
  },
  ch06: {
    title:'一张校对单，会跑零步、一步还是两步？',
    question:'先数模型请求，再点选：读完文件就能关掉这一轮吗？',
    analogy:'Turn 像一张校对单，Step 像一次向编辑提问；一次提问可以附带取材料的动作，取回材料后还要再请编辑作答。',
    nodes:['打开轮次','审查本步','模型请求','取回材料','结束本步','关闭轮次'],
    edges:[[0,1],[1,2],[2,3],[3,4],[2,4],[4,1],[4,5],[1,5]],
    choices:[
      {label:'首步提案被拒',path:[0,1,5],stop:true,result:'一轮、零步；关闭原因是 blocked。',why:'turn/start 先于 pre-step；首步被拒发生在 step/start 之前。不发送模型请求，也不会生成一次假的 step/end。',evidence:'查 turn/start 和 turn/end，中间没有 step/start；这与先开了一步再报错不同。'},
      {label:'直接给出校对意见',path:[0,1,2,4,5],stop:false,result:'一轮、一步；本例没有工具或新的输入。',why:'凭已有内容就能作答。不欠工具结果，且收尾检查后仍无待办，才关闭轮次。跳过取材料不是错误。',evidence:'一个 turn 内只有一对 step/start 与 step/end，没有 tool/call。'},
      {label:'先读草稿，再作答',path:[0,1,2,3,4,1,2,4,5],stop:false,result:'一轮、两步；没有为第二次模型请求另开一轮。',why:'第一步包括读工具及其结果；第二步重新准入、发起模型请求并利用结果答复。设定第二次不再调工具、没有新输入。图聚焦次数，省略收尾钩子的单独节点。',evidence:'同一 turn 编号下有两对 step 边界；读工具的结果在第一步结束前，而答复来自第二步。'}
    ],
    source:'教学示意。本机 DSH CLI 0.2.2-rc.5：@deepseek-ai/dsh-agent-loop/src/agent.ts（342–407 行：preStep、step/start 与 step/end、agent/turn-stopping；step() 的工具批次分支）。'
  },
  ch07: {
    title:'同一张结果卡，工具究竟有没有运行？',
    question:'工具读取的是合成班级名册。先预测：返回人数摘要，等于程序调用方也只能拿到人数吗？',
    analogy:'原始点名表、发给编辑的简报和“未获准读取”的回条是三样东西；一张卡片的字数不能证明谁接触过底稿。',
    nodes:['检查调用','读合成名册','形成结果','调整展示','记入会话'],
    edges:[[0,1],[1,2],[0,2],[2,3],[2,4],[3,4]],
    choices:[
      {label:'按原样给编辑',path:[0,1,2,4],stop:false,result:'执行成功，模型收到工具正常渲染的名册。',why:'前置策略放行；工具返回规范值，默认渲染为消息内容。后置不修改内容，因而图中略过“调整展示”；并非跳过后置检查。',evidence:'对照程序调用方拿到的 value 和日志中 tool/result 的 content：前者是规范值，后者是渲染内容。'},
      {label:'简报只显示人数',path:[0,1,2,3,4],stop:false,result:'工具运行了，模型只收到“本班 12 人”；原规范值并未因此改变。',why:'这里后置策略只替换 content，不替换 value。展示层脱敏不等于阻止读取，也不能保证程序调用方看不到原值；12 是合成样本数。',evidence:'教学预期：调用方的 value 仍有 12 条；对应 tool/result 的 content 是人数摘要。日志不等于原始规范值备份。'},
      {label:'读取前拒绝',path:[0,2,4],stop:true,result:'工具体没有运行，但会话仍收到一条错误结果。',why:'前置拒绝生成带理由的 isError 结果，后置与定稿沿用通常流程（本例不作替换）。受阻的是本次读取，不是整轮会话。',evidence:'在日志核对本调用的 tool/result 与错误标记；在测试工具边界核对读取次数为零。不能只凭“有结果卡”断言执行过。'}
    ],
    source:'教学示意，假设使用共享工具流水线。本机 DSH CLI 0.2.2-rc.5：@deepseek-ai/dsh-tools/README.md（28–36、90–94 行）；src/pipeline.ts（191–230 行前置拒绝，494–532 行后置 value/content）。'
  },
  ch08: {
    title:'审计员看见的旧校样，模型下一步也能看见吗？',
    question:'同一条旧校样，一次查完整事件，一次查派生历史。先猜压缩后哪一处还保存原文。',
    analogy:'档案柜留着旧校样，编辑桌只放本次要看的材料；把十页换成一张摘要卡，不等于把档案柜里的十页销毁。',
    nodes:['追加事件','定位旧记录','折叠消息表层','采用替换摘要','派生模型历史'],
    edges:[[0,1],[0,2],[2,3],[2,4],[3,4]],
    choices:[
      {label:'审计员查旧校样',path:[0,1],stop:false,result:'即使已经压缩，原有事件仍在当前会话日志中。',why:'查原始记录与准备模型请求是不同的读取目的。压缩通过追加替换来改变可见表层，不是删除旧日志；跨重启能否查到，还取决于持久化配置。',evidence:'按原事件序号核对旧校样；不能把模型复述不出来作为日志已删除的证据。'},
      {label:'未压缩，模型接班',path:[0,2,4],stop:false,result:'未被替换的旧校样消息仍属于派生历史。',why:'本例旧校样本来就是一条模型可见消息，并且没有后来的替换；并非把全部日志逐行发给模型。仅作记录的轮次边界不会变成消息。',evidence:'在派生消息中查校样文本，而非按日志事件条数推算请求消息数。'},
      {label:'已压缩，模型接班',path:[0,2,3,4],stop:false,result:'被覆盖的旧校样以摘要出现；不在覆盖区的近期消息继续保留。',why:'假设摘要成功提交且覆盖了旧校样，后续折叠按 replace 的区间取摘要。这里变的是可见历史，不是原记录；摘要不保证保留每个细节。',evidence:'对照三件材料：原事件、带 replace 区间的摘要消息、deriveMessages() 得到的历史；三者回答不同问题。'}
    ],
    source:'教学示意，展示会话派生历史，不模拟完整提供商请求。本机 DSH CLI 0.2.2-rc.5：@deepseek-ai/dsh-session/README.md（10–12、42–56 行）；@deepseek-ai/dsh-compaction-basic/README.md（Summary、Understand the implementation）。'
  }
});
