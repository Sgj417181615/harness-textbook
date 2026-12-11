/* Offline course case models: paths illustrate decisions, not runtime call graphs. */
globalThis.DSH_MECHANISMS = Object.assign(globalThis.DSH_MECHANISMS || {}, {
  ch09: {
    title: '下次回来，该从哪里接手？', question: '下课前留下三句话：要验完三份课包、已查完第一份、讲义今后统一写版号。它们能填同一张清单吗？', analogy: '目标像验收单，Todo 像工位白板，长期约定像教研手册。白板打勾不能代替验收。',
    nodes: ['辨别用途','设定目标','更新待办','留存约定','复核证据'], edges: [[0,1],[0,2],[0,3],[1,4],[2,4],[3,4]], choices: [
      {label:'跨轮验完三份课包',path:[0,1,4],stop:false,result:'设 Goal：三份指定版本的课包各有一份复核记录。',why:'需要留下的是跨轮目标和结束条件。目标可持久化；只有目标服务并不会自动发起下一轮。',evidence:'目标仍可读，三份复核记录的版本都能对上；没有记录不能宣告完成。'},
      {label:'更新今天的核查步骤',path:[0,2,4],stop:false,result:'改 Todo：第一份已查、第二份在查、第三份待查。',why:'Todo 每次整表替换；写入记录留在日志，当前清单投影在下一轮开始时清空。勾选步骤不代表课包已经通过。',evidence:'最新清单保留全部三项；完成项能指向实际报告。'},
      {label:'保存以后都用的版号约定',path:[0,3,4],stop:false,result:'把通用约定交给负责人评审，放进项目规则；本次发现留在记录中。',why:'下次还要应用的是长期规则，不是催促本次工作的 Goal，也不是一项永远不结束的 Todo。',evidence:'规则有适用范围、版本和维护人；本次观察可追溯到原始材料。'}],
    source:'DSH Desktop CLI 0.2.2-rc.5：@deepseek-ai/dsh-goal/README.md 的 Summary；dsh-tool-todo/src/index.ts:118–135（todos 投影实际折叠逻辑）；项目规则分类参见教学源码快照 4b399c3，packages/context/agent-instructions/README.zh.md。图为教学分类。'
  },
  ch10: {
    title:'两位助教如何不改坏同一份目录？',question:'核对附件与延续上轮评审，分别要不要带历史？如果两人都要改总目录呢？',analogy:'给新助教一张自足的任务卡，或把已结束的会议纪要复印给他；两份纪要不等于两份待改文件。',
    nodes:['拆分任务','新建委派','继承历史','核对写域','停止并行','验收交件'],edges:[[0,1],[0,2],[1,3],[2,3],[3,4],[3,5]],choices:[
      {label:'独立清点附件',path:[0,1,3,5],stop:false,result:'新建子任务，提供自足说明和只读附件清单。',why:'核对附件不需要既往对话。明确输入版本、交件格式和写入位置，减少无关上下文。',evidence:'独立报告列出缺失项及其目录位置，由负责人验收。'},
      {label:'沿用上轮的版式裁决',path:[0,2,3,5],stop:false,result:'fork 已完成的轮次，把本轮新增的验收条件写入委派消息。',why:'历史只在分叉时复制一次，不含进行中的父轮次；共享决策背景并不自动隔离工作文件。',evidence:'报告能引用上轮裁决和本轮新增要求，产物写进约定的单独位置。'},
      {label:'两人并行改同一目录文件',path:[0,2,3,4],stop:true,result:'暂停冲突写入。先分开输出草稿，或改为一人写、另一人审。',why:'分叉的是对话，不是磁盘；写域声明也不是强制文件锁。并行前须重新划分责任。',evidence:'双方记录同一个目标路径；接班单明确唯一合并者和当前版本。'}],
    source:'DSH Desktop CLI 0.2.2-rc.5：@deepseek-ai/dsh-subagent-fork-in-process/README.md，Summary、Seed boundary；写域冲突为本章 10.7 的教学推演。'
  },
  ch11:{
    title:'回执丢了，通知到底发没发？',question:'课程通知发送到一半断电。恢复后没有看到成功消息，应当再发一遍吗？',analogy:'收银机断电不等于顾客没付款。要区分还没刷卡、刷过但回执丢了、已查到账。',nodes:['读取日志','查调用起点','判定未启动','标记未知','外部对账','接续交接'],edges:[[0,1],[1,2],[1,3],[2,5],[3,4],[4,5]],choices:[
      {label:'只有请求，没有调用起点',path:[0,1,2,5],stop:false,result:'崩溃修复记录 TOOL_NOT_STARTED；仍需该动作且授权有效时才重新安排。',why:'这里讨论原会话中断恢复，不是 fork。该请求没有到达已记录的调用起点。',evidence:'同一调用 ID 有模型请求，无 tool/call；修复后的错误码区分未启动和未知。'},
      {label:'调用已开始，未查到可核实回执',path:[0,1,3,4],stop:true,result:'保持结果未知，交人核实；不要重复发送。',why:'缺失 tool/result 不是执行失败的证据；业务系统也可能延迟入账。',evidence:'TOOL_OUTCOME_UNKNOWN 加业务编号；记录已查的系统和仍未知的范围。'},
      {label:'调用已开始，外部已有同号回执',path:[0,1,3,4,5],stop:false,result:'登记查到的回执并交接，不再执行发送。',why:'本地日志仍如实保留中断；外部回执把“该不该重试”变成可验证的业务判断。',evidence:'回执业务编号、发送对象和课程版本均与原请求匹配。'}],
    source:'DSH Desktop CLI 0.2.2-rc.5：@deepseek-ai/dsh-session/src/repair.ts:14–48（TOOL_NOT_STARTED、TOOL_OUTCOME_UNKNOWN 与 interrupted 分支）。外部对账是教学处理建议。'
  },
  ch12:{
    title:'不弹窗，是被允许还是被拒绝？',question:'同样设为 never，读取合成课件和申请扩大写权限，结果一定相同吗？',analogy:'刷门禁卡能进阅览室，不代表能进档案库；禁止呼叫管理员也不会打开档案库的门。',nodes:['提出动作','判断权限','需要审批','询问一次','拒绝停止','受限执行'],edges:[[0,1],[1,2],[1,4],[1,5],[2,3],[2,4],[3,4],[3,5]],choices:[
      {label:'域内允许的读取 + never',path:[0,1,5],stop:false,result:'若其余守卫均允许，按原权限读取，不发起审批。',why:'never 决定如何处理“需要审批”的请求，不会拒绝所有已允许的动作。',evidence:'工具结果对应合成课件；执行范围没有扩大。'},
      {label:'显式申请扩大范围 + never',path:[0,1,2,4],stop:true,result:'这次需要批准的请求被拒绝；既不弹窗也不执行。',why:'取消询问不是默认同意。审批服务在分派应答者之前处理 never。',evidence:'该调用有拒绝结果，没有成功写入凭据。'},
      {label:'可申请的一次操作 + ask，获准',path:[0,1,2,3,5],stop:false,result:'仅此次明确请求可继续，仍需满足适用的执行约束。',why:'allowed-once 不是改默认权限，也不是对下一次相似动作的授权。',evidence:'调用 ID 对应唯一审批决定和实际工具结果；第二次需重新判断。'},
      {label:'硬性禁止 + ask',path:[0,1,4],stop:true,result:'直接停止，不把明确拒绝改成一次询问。',why:'ask 只处理允许进入审批的请求。审批不是解除所有守卫和沙箱限制的通行证。',evidence:'拒绝来源为策略或沙箱边界；没有获准执行的结果。'}],
    source:'DSH Desktop CLI 0.2.2-rc.5：@deepseek-ai/dsh-user-approval/README.md，Summary、Setting the policy；本章 12.4 单调守卫。图忽略与本次选择无关的检查。'
  },
  ch13:{
    title:'写操作手册，还是接入一项能力？',question:'统一审核步骤、查已有外部课表、阻止未签版本发布，分别应该改哪一层？',analogy:'手册告诉助教怎么查；接口让他查到教务系统；门禁决定某个动作是否有资格执行。',nodes:['识别需求','加载 Skill','连接 MCP','挂载插件','核验效果'],edges:[[0,1],[0,2],[0,3],[1,4],[2,4],[3,4]],choices:[
      {label:'统一三步审稿顺序',path:[0,1,4],stop:false,result:'写成 Skill：核对版本、查附件、记录签字。',why:'要复用的是说明。加载指令不执行命令，也不授予工具权限。',evidence:'按需加载正文；对合成课件用原有工具完成三个步骤。'},
      {label:'查已有服务器的课表',path:[0,2,4],stop:false,result:'配置 MCP 客户端桥接已审核的外部服务，选择最小只读工具。',why:'需要的是外部工具和数据，不是多写一段提示。DSH 一侧仍按工具调用检查。',evidence:'返回值能对上模拟课表；服务不可用时记录错误，不能编造课表。'},
      {label:'在执行前强制核验签字',path:[0,3,4],stop:false,result:'在合适的执行边界挂载守卫插件，用已签与未签样本各测一次。',why:'强制约束要在动作之前生效。把“必须签字”写在 Skill 中只是指引，不是执行门禁。',evidence:'未签样本在执行前被阻止；已签样本仍受其他权限约束。'}],
    source:'DSH Desktop CLI 0.2.2-rc.5：@deepseek-ai/dsh-skill/README.md 与 dsh-mcp-client/README.md，Summary、Use this package；守卫设计参见本章 13.2 与第 12 章。三条路线按需求分类，MCP 桥本身也可由插件提供。'
  }
});
