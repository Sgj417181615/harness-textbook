/* 春芽课堂 · offline decision diagrams. The models are fictional teaching scenarios. */
(function () {
  'use strict';

  const stages = {
    melon: [['draft', 'Draft', '备课产物'], ['check', 'Stage', '自动检查'], ['gate', 'Gate', '人审关卡'], ['receipt', 'Receipt', '发布凭据']],
    multica: [['issue', 'Issue', '登记工单'], ['run', 'Run', '领取任务'], ['runtime', 'Runtime', '执行草稿'], ['review', 'Review', '人工验收']],
    practice: [['fail', '定位', '核实现场'], ['hold', '止损', '阻止发布'], ['verify', '复验', '提交新证据'], ['release', '恢复', '签字后发布']]
  };

  function state(step, tone, title, evidence, explanation, actions) {
    return { step, tone, title, evidence, explanation, actions };
  }

  const models = {
    layers: {
      title: '按职责选择 Harness',
      intro: '四种形态可以覆盖同一工作。选择眼下的约束，查看职责重叠和一个可行起点。',
      fallback: '只需模型调用、有限工具和检查时，可先用最小 Harness。需要交互式工作台时考察 DSH。固定步骤和关卡可由 Melon 式循环编排。多人认领、运行位置和审核可由 Multica 式协作层协调。几类工具都可能参与执行和验收，可组合、可单独使用。',
      start: 'minimal',
      nodes: {
        minimal: state('minimal', 'ready', '起点 · 最小 Harness', [['草稿', 'lesson-v1.md'], ['核对方式', '模型调用 → 限定工具 → 单元检查'], ['发布凭据', '教师签字记录待补']], '单人单课先明确输入、工具和验收。把检查产物留到人工签字时使用。'),
        dsh: state('dsh', 'ready', '起点 · DeepSeek Harness', [['草稿', 'lesson-v1.md'], ['操作环境', '交互会话 + 文件与命令工具'], ['发布凭据', '操作人确认 + 会话内检查记录']], '教师可在同一会话调整草稿、调工具检查，再由人判断是否发布。把版本和签字另行归档。'),
        melon: state('melon', 'ready', '起点 · Melon 式循环编排', [['草稿', 'lesson-v2.md'], ['流程证据', '检查结果 + 关卡决定'], ['发布凭据', '本次尝试的版本、签字和回执']], '当步骤和交付物可预先约定时，把草稿、检查、人审做成可重复的流程。执行段仍可使用助手。'),
        multica: state('multica', 'ready', '起点 · Multica 式协作', [['工单', 'CY-24 · lesson-v2.md'], ['执行证据', '工单 → Run → Runtime'], ['发布凭据', '审核员验收记录']], '多人、多机器协作时，优先保留任务归属、执行位置和验收结果。执行者还可使用自己的 Harness。')
      },
      choices: [['minimal', '一位教师做一节课'], ['dsh', '边对话边改稿'], ['melon', '按统一工序重复制课'], ['multica', '多位教师协同上线']],
      // Examples of responsibility coverage in this exercise, not a feature checklist.
      columns: ['草稿', '工具运行', '检查／人审', '编排／协作'],
      lanes: [
        ['minimal', '最小 Harness', 0, 3, '轻量执行与检查'],
        ['dsh', 'DSH', 0, 3, '交互会话与工具'],
        ['melon', 'Melon', 1, 4, '循环、关卡与回执'],
        ['multica', 'Multica', 1, 4, '任务、运行与审核']
      ]
    },
    melon: {
      title: '从草稿到发布回执',
      intro: '同一课程要通过检查和人审。试试让一次检查失败，或让教师在关卡退回草稿。',
      fallback: '先生成草稿并跑检查。字幕缺失时停在检查阶段，补齐后重检。检查通过后由教师签字，退回时不生成发布回执。发布回执应对应签字时的草稿版本。',
      start: 'draft',
      nodes: {
        draft: state('draft', 'ready', '草稿已就绪', [['草稿', 'lesson-v1.md'], ['回执', '待生成']], '本图用 stage、gate、receipt 表示一条教学流程。一次检查的结果会决定能否进入人审。', [['fail', '模拟字幕检查失败'], ['gate', '模拟检查全部通过']]),
        fail: state('check', 'blocked', '检查失败 · 暂停发布', [['检查清单', '链接通过 / 字幕缺失'], ['回执', '无']], '自动检查发现缺项。先修正对应产物，再检查新版本。', [['fixed', '补字幕并重跑检查']]),
        gate: state('gate', 'waiting', '检查通过 · 等待人审', [['草稿', 'lesson-v1.md'], ['检查清单', '链接与字幕通过'], ['回执', '无']], '教师需要核对课程内容和发布时间。自动检查未覆盖这些判断。', [['approved', '教师签字并发布 v1'], ['returned', '教师退回修改']]),
        fixed: state('gate', 'waiting', '复检通过 · 等待人审', [['草稿', 'lesson-v2.md'], ['检查清单', '字幕已补 / 链接通过'], ['回执', '无']], '关卡关联复检的 v2 草稿。原草稿的检查记录仍可追溯。', [['approvedV2', '教师签字并发布 v2'], ['returnedV2', '教师退回修改']]),
        returned: state('gate', 'blocked', '教师退回 · 未发布', [['关卡决定', '退回 v1，课堂练习缺少说明'], ['回执', '无']], '把退回意见落实到新版本，再重跑检查并请教师核对。', [['revised', '修订到 v2 并重新检查']]),
        returnedV2: state('gate', 'blocked', '教师退回 · 未发布', [['关卡决定', '退回 v2，课堂练习缺少说明'], ['回执', '无']], '保留字幕修复和退回意见。教师签字需要关联下一次复检的新版本。', [['revisedV3', '修订到 v3 并重新检查']]),
        revised: state('gate', 'waiting', '改稿已复检 · 等待人审', [['草稿', 'lesson-v2.md'], ['检查清单', '练习说明已补 / 链接与字幕通过'], ['回执', '无']], '教师可以核对修订稿是否解决退回意见。', [['approvedV2', '教师签字并发布 v2']]),
        revisedV3: state('gate', 'waiting', '改稿已复检 · 等待人审', [['草稿', 'lesson-v3.md'], ['检查清单', '练习说明已补 / 链接与字幕通过'], ['回执', '无']], '教师可以核对修订稿和两次修改记录。', [['approvedV3', '教师签字并发布 v3']]),
        approved: state('receipt', 'done', '已发布 · 已生成回执', [['发布回执', 'CY-R01 / lesson-v1.md'], ['检查', '链接与字幕通过'], ['签字', '教师通过 · v1']], '用回执关联发布动作、检查结果和人审决定，便于后来查明这一版为何获准上线。'),
        approvedV3: state('receipt', 'done', '已发布 · 已生成回执', [['发布回执', 'CY-R03 / lesson-v3.md'], ['检查', '重检通过'], ['签字', '教师通过 · v3']], '回执对应最终修订稿，v1 和 v2 的检查与退回记录仍可追溯。'),
        approvedV2: state('receipt', 'done', '已发布 · 已生成回执', [['发布回执', 'CY-R02 / lesson-v2.md'], ['检查', '重检通过'], ['签字', '教师通过 · v2']], '回执留存新版本的签字。复核人员可以找到实际发布时使用的产物。')
      }
    },
    multica: {
      title: '一张工单怎样走到验收',
      intro: '完成一次草稿交付。试试两位执行者同时领取，或模拟工作节点离线。',
      fallback: '工单关联执行、运行环境和审核记录。两位执行者同时领取时，先确认哪一次运行负责提交。工作节点离线时先核对状态和提交记录，确认原尝试已停止再转交。交稿后由教师审核。',
      start: 'issue',
      nodes: {
        issue: state('issue', 'ready', '待领取 · 春芽课堂上线', [['工单', 'CY-24 · 草稿、检查报告、教师签字'], ['归属', '待分派']], '分别记录课程工单、每次运行和实际执行环境，审核时才能追溯。', [['run', '分派给工作节点 A'], ['overlap', '模拟 A 和 B 同时领取']]),
        overlap: state('run', 'blocked', '领取重叠 · 等待协调', [['工单', 'CY-24'], ['领取记录', 'A、B 同时尝试领取'], ['唯一提交者', '待确认']], '这里模拟的是协作冲突。先确认负责交付的运行并停止多余尝试，减少冲突写入和重复发布。', [['run', '保留 A 并撤回 B']]),
        run: state('run', 'ready', '运行已登记 · A 负责', [['运行', 'RUN-A · CY-24'], ['提交权', '唯一执行者 A']], '运行需要在线环境才能生成并检查草稿。', [['runtime', '在在线节点 A 启动'], ['offline', '模拟工作节点 A 离线']]),
        offline: state('runtime', 'blocked', '节点离线 · 结果待核对', [['运行', 'RUN-A 心跳缺失'], ['已提交产物', '未见提交记录'], ['审核', '未开始']], '先核对原运行是否仍可写入，以及是否已提交部分产物。确认停止后，才分派接手的运行。', [['handoff', '确认 A 停止并转交 B']]),
        handoff: state('runtime', 'ready', '运行已转交 · B 接手', [['运行', 'RUN-B · CY-24'], ['前次运行', 'RUN-A 停止确认'], ['执行环境', '节点 B 在线']], '把前次运行和转交原因保留在工单里，便于核对尝试次数。', [['reviewB', '交付草稿与检查报告']]),
        runtime: state('runtime', 'ready', '节点 A 正在执行', [['运行', 'RUN-A · CY-24'], ['执行环境', '节点 A 在线']], '工单描述提供验收标准，运行产生草稿和可复核的检查记录。', [['review', '交付草稿与检查报告'], ['offline', '模拟执行中离线']]),
        review: state('review', 'waiting', '已交稿 · 等待教师审核', [['提交', 'RUN-A / lesson-v1.md'], ['检查', '链接与字幕通过']], '审核员可以核对工单、执行者与对应草稿。', [['done', '教师签字验收 A 的提交']]),
        reviewB: state('review', 'waiting', '转交产物 · 等待教师审核', [['提交', 'RUN-B / lesson-v1.md'], ['检查', '链接与字幕通过'], ['前次运行', 'RUN-A 已停止']], '审核员检查实际接手者的产物，同时可追溯转交原因。', [['doneB', '教师签字验收 B 的提交']]),
        done: state('review', 'done', '课程交付已验收', [['审核', '教师签字 · CY-24 / RUN-A']], '工单有了可追溯的审核记录，可据此办理课程发布。'),
        doneB: state('review', 'done', '接手交付已验收', [['审核', '教师签字 · CY-24 / RUN-B'], ['转交链', 'RUN-A → RUN-B']], '审核记录能对应最终产物，也能说明为什么工单有两次运行。')
      }
    },
    pilot: {
      title: '选择第一项试点',
      intro: '四周发布 12 节课。选择试点范围，比较节省工时与投入，再决定扩大、继续观测还是回退。',
      fallback: '简化决策采用四周窗口。先按同一套验收标准测量人工基线，净节省等于节省工时减接入、维护与复核开销。春芽课堂保留教师签字。只有达到工时门槛、验收全部通过且无越权发布才考虑扩大。',
      start: 'checks',
      choices: [['checks', '仅辅助检查'], ['workflow', '编排草稿与人审'], ['team', '接入多人协作']],
      scenarios: {
        checks: { hours: 10, cost: 5, defects: 0, title: '可以小范围扩大', explanation: '课程题材接近，链接和字幕检查可复用。先扩到另一组课程，再验证同样的质量门槛。' },
        workflow: { hours: 12, cost: 10, defects: 0, title: '继续观察当前试点', explanation: '流程能节省时间，首月配置和返工仍较多。先采集第二轮数据，核对固定投入是否下降。' },
        team: { hours: 14, cost: 16, defects: 1, title: '回退到教师现有流程', explanation: '接入开销超过节省，试点验收也有一节未通过。缩小试点范围，先解决分工和审批记录的问题。' }
      }
    },
    practice: {
      title: '练习：恢复一次失败的发布',
      intro: '发布任务超时，学生页面版本未知。决定先核实什么，再恢复课程。',
      fallback: '遇到超时先确认发布系统和学生页面的实际版本，暂停自动重跑。定位到字幕缺失后，在隔离环境修复、复检并由教师签字。恢复时检查版本与回执，确认只有一次有效发布。',
      start: 'timeout',
      nodes: {
        timeout: state('fail', 'blocked', '发布超时 · 线上版本未知', [['学生页面', '未知'], ['发布请求', 'CY-P03 · 超时'], ['签字记录', 'v2 签字缺失']], '超时后先确认发布是否生效，才能评估重试风险。', [['investigate', '暂停重跑并核对线上版本'], ['duplicate', '立即重发，不查线上记录']]),
        duplicate: state('fail', 'blocked', '演练拦截 · 存在重复发布风险', [['原请求', '结果仍未知'], ['重发请求', '演练已拦截']], '盲重试可能重复推送课程通知。查明当前线上版本和原请求记录后再决定。', [['investigate', '核对线上版本和原请求']]),
        investigate: state('hold', 'ready', '已冻结发布 · 学生仍看到 v1', [['学生页面', 'lesson-v1.md'], ['原请求记录', 'v2 未发布'], ['草稿检查', 'v2 字幕缺失']], '旧版本稳定可读。修复草稿后在隔离环境复验，避免修复过程暴露给学生。', [['verify', '在隔离环境修字幕并复验'], ['unsigned', '跳过复验与签字']]),
        unsigned: state('hold', 'blocked', '关卡拦截 · 无有效签字', [['学生页面', 'lesson-v1.md'], ['新版本签字', '缺失']], '教师只能验收具备完整核对记录的新版本。保持旧版本在线，补齐检查和签字。', [['verify', '补字幕与检查记录']]),
        verify: state('verify', 'waiting', '复验通过 · 等待教师签字', [['新草稿', 'lesson-v3.md'], ['复验记录', '字幕、链接和预览均通过'], ['学生页面', 'lesson-v1.md']], '确认版本和检查记录一致，请教师签字后再恢复发布。', [['release', '教师签字并核验上线结果'], ['hold', '保持旧版在线，继续核对']]),
        hold: state('verify', 'waiting', '延期上线 · 旧课继续可用', [['学生页面', 'lesson-v1.md'], ['复验记录', 'lesson-v3.md · 已通过'], ['恢复动作', '等待签字']], '保留新旧版本及复验记录，签字后再执行一次受控发布。', [['release', '教师签字并核验上线结果']]),
        release: state('release', 'done', '已恢复 · 只发布一次', [['线上版本', 'lesson-v3.md'], ['有效回执', 'CY-P04 · 一次发布'], ['签字', '教师通过 · v3']], '对照线上版本、签字与回执，为失败尝试保留日志，并记录这次恢复的验收结果。')
      }
    }
  };

  function getModel(mode) {
    return Object.hasOwn(models, mode) ? models[mode] : null;
  }

  function pilotResult(scenario) {
    return { net: scenario.hours - scenario.cost, eligible: scenario.hours - scenario.cost >= 4 && scenario.defects === 0 };
  }

  function getView(mode, key) {
    const model = getModel(mode);
    if (!model) return null;
    if (mode === 'pilot') {
      if (!Object.hasOwn(model.scenarios, key)) return null;
      const scenario = model.scenarios[key];
      const { net, eligible } = pilotResult(scenario);
      return {
        tone: eligible ? 'done' : scenario.defects ? 'blocked' : 'waiting',
        title: scenario.title,
        explanation: scenario.explanation,
        evidence: [['净节省', `${net > 0 ? '+' : ''}${net} 小时`], ['验收通过', `${12 - scenario.defects} / 12 节课`], ['越权发布', '0 次']],
        scenario,
        actions: model.choices
      };
    }
    if (!Object.hasOwn(model.nodes, key)) return null;
    return { ...model.nodes[key], actions: model.choices || model.nodes[key].actions || [] };
  }

  function escapeText(text) {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function renderFallback(mode) {
    const model = getModel(mode);
    return model ? `<div class="dl-fallback"><strong>${escapeText(model.title)}（静态版）</strong><p>${escapeText(model.fallback)}</p></div>` : '';
  }

  function element(doc, tag, className, text) {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function diagram(doc, mode, model, key, view) {
    if (mode === 'layers') {
      const matrix = element(doc, 'div', 'dl-matrix');
      const header = element(doc, 'div', 'dl-matrix-head');
      model.columns.forEach(label => header.append(element(doc, 'span', '', label)));
      matrix.append(header);
      model.lanes.forEach(([id, label, from, to, detail]) => {
        const row = element(doc, 'div', 'dl-lane');
        const bar = element(doc, 'div', 'dl-band');
        bar.style.gridColumn = `${from + 1} / ${to + 1}`;
        if (key === id) bar.dataset.selected = '';
        bar.append(element(doc, 'strong', '', label), element(doc, 'span', '', detail), element(doc, 'span', 'dl-sr', `本例覆盖：${model.columns.slice(from, to).join('、')}`));
        row.append(bar);
        matrix.append(row);
      });
      matrix.append(element(doc, 'p', 'dl-note', '横向范围表示本案例中的职责覆盖，几条带可在同一列重叠。'));
      return matrix;
    }
    if (mode === 'pilot') {
      const chart = element(doc, 'div', 'dl-chart');
      for (const [label, value, style] of [['节省工时', view.scenario.hours, 'saved'], ['接入、维护、复核', view.scenario.cost, 'cost']]) {
        const row = element(doc, 'div', 'dl-chart-row');
        const track = element(doc, 'span', 'dl-chart-track');
        const bar = element(doc, 'span', 'dl-chart-bar');
        bar.dataset.bar = style;
        bar.style.width = `${value / 16 * 100}%`;
        track.setAttribute('aria-hidden', 'true');
        track.append(bar);
        row.append(element(doc, 'span', '', label), track, element(doc, 'strong', '', `${value} 小时`));
        chart.append(row);
      }
      chart.append(element(doc, 'p', 'dl-note', '本图用 12 节课做预算演算，不替代正式试点的成对验收。示例门槛：净节省至少 4 小时，全部通过验收，越权发布 0 次。条形满格为 16 小时。'));
      return chart;
    }
    const flow = element(doc, 'ol', 'dl-flow');
    flow.setAttribute('aria-label', '流程阶段');
    const current = stages[mode].findIndex(([id]) => id === view.step);
    stages[mode].forEach(([, label, detail], index) => {
      const item = element(doc, 'li', 'dl-step');
      const phase = index < current ? '经过' : index === current ? '当前' : '后续';
      item.dataset.phase = phase;
      if (index === current) item.setAttribute('aria-current', 'step');
      item.append(element(doc, 'span', 'dl-phase', phase), element(doc, 'strong', '', label), element(doc, 'span', 'dl-step-detail', detail));
      flow.append(item);
    });
    return flow;
  }

  const tones = { ready: '可操作', waiting: '待确认', blocked: '受阻', done: '通过' };

  function mount(root, mode) {
    const model = getModel(mode);
    if (!model || root.hasAttribute('data-dl-ready')) return;
    const doc = root.ownerDocument;
    const figure = element(doc, 'figure', 'dl');
    figure.dataset.mode = mode;
    const caption = element(doc, 'figcaption', 'dl-caption');
    caption.append(element(doc, 'span', 'dl-case', '春芽课堂 · 模拟发布'), element(doc, 'strong', 'dl-title', model.title), element(doc, 'span', 'dl-intro', model.intro));

    const graphic = element(doc, 'div', 'dl-graphic');
    const controls = element(doc, 'div', 'dl-controls');
    const result = element(doc, 'div', 'dl-result');
    const announcement = element(doc, 'div', 'dl-sr');
    announcement.setAttribute('role', 'status');
    announcement.setAttribute('aria-atomic', 'true');
    const reset = element(doc, 'button', 'dl-reset', '重置演练');
    reset.type = 'button';
    reset.addEventListener('click', () => show(model.start, true));
    const footer = element(doc, 'div', 'dl-footer');
    footer.append(reset);
    figure.append(caption, graphic, controls, result, footer, announcement);

    function show(key, announce) {
      const view = getView(mode, key);
      figure.dataset.tone = view.tone;
      graphic.replaceChildren(diagram(doc, mode, model, key, view));
      controls.replaceChildren();
      const group = element(doc, 'div', 'dl-options');
      if (view.actions.length) {
        const label = model.choices ? '选择情境' : '选择下一步';
        controls.append(element(doc, 'strong', 'dl-label', label));
        group.setAttribute('role', 'group');
        group.setAttribute('aria-label', label);
        view.actions.forEach(([target, text]) => {
          const button = element(doc, 'button', 'dl-choice', text);
          button.type = 'button';
          button.dataset.action = target;
          if (model.choices) button.setAttribute('aria-pressed', String(target === key));
          button.addEventListener('click', () => {
            show(target, true);
            const next = model.choices ? controls.querySelector('[aria-pressed="true"]') : controls.querySelector('button');
            (next || reset).focus({ preventScroll: true });
          });
          group.append(button);
        });
        controls.append(group);
      }
      const summary = element(doc, 'div', 'dl-summary');
      summary.append(element(doc, 'span', 'dl-status', tones[view.tone]), element(doc, 'strong', 'dl-result-title', view.title));
      const ledger = element(doc, 'dl', 'dl-evidence');
      view.evidence.forEach(([label, text]) => {
        const row = element(doc, 'div', 'dl-record');
        row.append(element(doc, 'dt', '', label), element(doc, 'dd', '', text));
        ledger.append(row);
      });
      result.replaceChildren(summary, ledger, element(doc, 'p', 'dl-explanation', view.explanation));
      if (announce) announcement.textContent = `${tones[view.tone]}。${view.title}。${view.evidence.map(([label, value]) => `${label} ${value}`).join('，')}。${view.explanation}`;
    }

    const start = () => show(model.start, false);
    start();
    root.replaceChildren(figure);
    root.setAttribute('data-dl-ready', '');
  }

  function init(doc) {
    doc.querySelectorAll('[data-decision-lab]').forEach(root => mount(root, root.getAttribute('data-decision-lab')));
  }

  if (typeof module === 'object' && module.exports) {
    module.exports = { getModel, getView, renderFallback, init };
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => init(document), { once: true });
    else init(document);
  }
}());
