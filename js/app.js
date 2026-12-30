(function () {
  var CARDS = window.CARDS || [];
  var CASES = window.CASES || [];
  var QUIZ = window.QUIZ || [];
  var KEY = 'audit-trainer-v2';
  var MODULES = [
    { id: 'M1', name: '内控与风控基础', desc: '五要素 · 关键控制 · 控制测试 · 年度计划' },
    { id: 'M2', name: '采购与供应链', desc: '五道闸 · 围标回扣 · 委外料耗' },
    { id: 'M3', name: '销售、信用与渠道', desc: '信用额度 · 返利特价 · 压货退货' },
    { id: 'M4', name: '存货、生产与成本', desc: '仓储盘点 · 成本差异 · 废料 · 模具' },
    { id: 'M5', name: '资金·关联方·安环·调查', desc: '印章票据 · 关联方 · 技改 · 危废 · 舞弊' },
    { id: 'M6', name: '缺陷·整改·报告', desc: '缺陷定级 · 五段式发现 · 整改验收 · 汇报' }
  ];
  var WKTHEME = ['内控五要素与关键控制', '风险地图与年度计划', '控制测试', '采购五道闸', '围标与关联供应商', '委外加工料耗',
    '客户信用', '返利与特价', '压货与退货', '仓储与盘点', '成本差异', '废料回收', '模具与备件',
    '资金支付与印章', '关联方与举报调查', '技改与转固', '安环与危废', '缺陷定级与发现', '整改闭环', '汇报与冲突'];
  var TOTAL_W = 20;

  var S = load();
  function load() {
    try { var r = JSON.parse(localStorage.getItem(KEY) || '{}'); return { cards: r.cards || {}, cases: r.cases || {}, quiz: r.quiz || {} }; }
    catch (e) { return { cards: {}, cases: {}, quiz: {} }; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function byId(arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  var app = document.getElementById('app');

  /* ============ progress helpers ============ */
  function cardDone(id) { return !!(S.cards[id] && S.cards[id].read); }
  function caseDone(id) { return !!(S.cases[id] && S.cases[id].done); }
  function quizDone(id) { return !!(S.quiz[id] && typeof S.quiz[id].picked === 'number'); }
  function quizOk(id) { return !!(S.quiz[id] && S.quiz[id].ok); }
  function counts() {
    var c = 0, k = 0, q = 0, qo = 0;
    CARDS.forEach(function (x) { if (cardDone(x.id)) k++; });
    CASES.forEach(function (x) { if (caseDone(x.id)) c++; });
    QUIZ.forEach(function (x) { if (quizDone(x.id)) { q++; if (quizOk(x.id)) qo++; } });
    return { cards: k, cases: c, quiz: q, quizOk: qo, total: CARDS.length + CASES.length + QUIZ.length, done: k + c + q };
  }
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }

  /* ============ router ============ */
  function render() {
    var h = (location.hash || '#/').replace(/^#\/?/, '');
    var parts = h.split('/').filter(Boolean);
    var view = parts[0] || 'home';
    var arg = parts[1] || '';
    window.scrollTo(0, 0);
    if (view === 'train') renderTrain();
    else if (view === 'case') renderCase(arg);
    else if (view === 'know') { arg ? renderKnowDetail(arg) : renderKnow(); }
    else if (view === 'quiz') { arg ? renderQuizOne(arg) : renderQuiz(); }
    else if (view === 'review') renderReview();
    else { view = 'home'; renderHome(); }
    var navKey = view === 'case' ? 'train' : view;
    $$('#nav a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-r') === navKey); });
  }
  window.addEventListener('hashchange', render);

  /* ============ HOME ============ */
  function renderHome() {
    var c = counts();
    var next = findNext();
    var html = '';
    html += '<div class="hero">' +
      '<div class="eyebrow">制造业内控 · 风控实训</div>' +
      '<h1>把内控练成手上的活</h1>' +
      '<p>一家营收 38 亿的压铸集团，20 周里你会碰到它所有的窟窿：采购围标、委外料耗、信用敞口、压货退货、成本超耗、废料私卖、资金电诈、关联方、危废与技改。每周 45 分钟：1 张知识卡 + 1 个案例 + 小测。</p>' +
      '</div>';
    html += '<div class="stats">' +
      stat(c.cases, CASES.length, '案例完成') +
      stat(c.cards, CARDS.length, '知识卡已读') +
      stat(c.quizOk, QUIZ.length, '小测答对') +
      '</div>';

    if (!isInstalled()) {
      html += '<div class="install-strip" id="installStrip">' +
        '<div class="is-t"><b>装到桌面，像 App 一样打开</b><span>独立窗口、可离线、进度不丢；点一下就能装</span></div>' +
        '<button class="btn sm" type="button" data-install>安装到桌面</button></div>';
    }

    if (next) {
      html += '<div class="nextbox">' +
        '<div class="k">接着练 · 第 ' + next.week + ' 周</div>' +
        '<div class="t">' + esc(WKTHEME[next.week - 1]) + '</div>' +
        '<div class="d">' + next.desc + '</div>' +
        '<div class="nextrow">' + next.buttons + '</div>' +
        '</div>';
    } else {
      html += '<div class="nextbox"><div class="k">全部完成</div><div class="t">20 周走完了</div>' +
        '<div class="d">去复盘看一遍你攒下的 20 条规则；想重来可以在复盘页清空进度。</div>' +
        '<div class="nextrow"><a class="btn" href="#/review">去复盘</a></div></div>';
    }

    html += '<div class="sec"><div class="sec-h"><span>01</span><h2>六个模块</h2><em>按制造业内控的真实工作顺序排</em></div><div class="mods">';
    MODULES.forEach(function (m) {
      var cs = CASES.filter(function (x) { return x.m === m.id; });
      var ks = CARDS.filter(function (x) { return x.m === m.id; });
      var qs = QUIZ.filter(function (x) { return x.m === m.id; });
      var cd = cs.filter(function (x) { return caseDone(x.id); }).length;
      var kd = ks.filter(function (x) { return cardDone(x.id); }).length;
      var qd = qs.filter(function (x) { return quizOk(x.id); }).length;
      html += '<div class="mod"><div class="mid">' + m.id + '</div><h3>' + m.name + '</h3><div class="md">' + m.desc + '</div>' +
        '<div class="mp">案例 ' + cd + '/' + cs.length + ' · 知识卡 ' + kd + '/' + ks.length + ' · 小测 ' + qd + '/' + qs.length + '</div>' +
        '<div class="barline"><i style="width:' + pct(cd + kd + qd, cs.length + ks.length + qs.length) + '%"></i></div></div>';
    });
    html += '</div></div>';

    html += '<div class="sec"><div class="sec-h"><span>02</span><h2>怎么用</h2></div>' +
      '<div class="mods">' +
      '<div class="mod"><h3>每周三件事</h3><div class="md">读一张卡（10 分钟）→ 做一个案例，先写答案再看参考答案（25 分钟）→ 答两题小测（5 分钟）。</div></div>' +
      '<div class="mod"><h3>案例怎么算完成</h3><div class="md">写完答案 → 对照参考要点逐条自评 → 勾上的条数换算成得分。案例的价值不在分数，在“我漏了哪条”。</div></div>' +
      '<div class="mod"><h3>别跳着做</h3><div class="md">后面的案例默认你已经会前面的概念（比如没做过控制测试，就看不懂缺陷定级）。</div></div>' +
      '<div class="mod"><h3>数据在自己手机里</h3><div class="md">进度存在浏览器本地。换设备在“复盘”页导出、再导入。</div></div>' +
      '</div></div>';

    app.innerHTML = html;
  }
  function stat(a, b, label) {
    return '<div class="stat"><b>' + a + '<i>/' + b + '</i></b><span>' + label + '</span>' +
      '<div class="barline"><i style="width:' + pct(a, b) + '%"></i></div></div>';
  }
  function findNext() {
    for (var w = 1; w <= TOTAL_W; w++) {
      var cs = CARDS.filter(function (x) { return x.w === w; });
      var ca = CASES.filter(function (x) { return x.w === w; });
      var qs = QUIZ.filter(function (x) { return x.w === w; });
      var un = [];
      cs.forEach(function (x) { if (!cardDone(x.id)) un.push({ t: 'card', x: x }); });
      ca.forEach(function (x) { if (!caseDone(x.id)) un.push({ t: 'case', x: x }); });
      qs.forEach(function (x) { if (!quizDone(x.id)) un.push({ t: 'quiz', x: x }); });
      if (!un.length) continue;
      var desc = [], buttons = [];
      if (un[0].t === 'card') { desc.push('先读知识卡《' + un[0].x.title + '》'); buttons.push('<a class="btn" href="#/know/' + un[0].x.id + '">去读卡</a>'); }
      ca.forEach(function (x) { if (!caseDone(x.id)) { desc.push('再做案例「' + x.title + '」'); buttons.push('<a class="btn ' + (un[0].t === 'card' ? 'ghost' : '') + '" href="#/case/' + x.id + '">做案例</a>'); } });
      qs.forEach(function (x) { if (!quizDone(x.id)) { buttons.push('<a class="btn ghost" href="#/quiz/' + x.id + '">小测 ' + x.id.toUpperCase() + '</a>'); } });
      return { week: w, desc: esc(desc.join('，')) + '。', buttons: buttons.join('') };
    }
    return null;
  }

  /* ============ TRAIN ============ */
  function renderTrain() {
    var cur = findNext();
    var curW = cur ? cur.week : 0;
    var html = '<div class="eyebrow">训练计划</div><h1 style="font-size:26px;margin-bottom:6px">20 周 · 一周一个主题</h1>' +
      '<p class="muted small" style="margin-bottom:18px">绿色＝已完成，琥珀＝本周待做。点“卡”读知识卡，点“案”做案例，点“测”答小测。</p>';
    html += '<div class="weeks">';
    for (var w = 1; w <= TOTAL_W; w++) {
      var cs = CARDS.filter(function (x) { return x.w === w; });
      var ca = CASES.filter(function (x) { return x.w === w; })[0];
      var qs = QUIZ.filter(function (x) { return x.w === w; });
      var pills = '';
      cs.forEach(function (x) {
        pills += '<a class="pill ' + (cardDone(x.id) ? 'ok' : (w === curW ? 'due' : '')) + '" title="' + esc(x.title) + '" href="#/know/' + x.id + '">读卡</a>';
      });
      if (ca) pills += '<a class="pill ' + (caseDone(ca.id) ? 'ok' : (w === curW ? 'due' : '')) + '" title="' + esc(ca.title) + '" href="#/case/' + ca.id + '">案例</a>';
      qs.forEach(function (x) {
        pills += '<a class="pill ' + (quizOk(x.id) ? 'ok' : (w === curW ? 'due' : '')) + '" title="小测 ' + x.id.toUpperCase() + '" href="#/quiz/' + x.id + '">小测</a>';
      });
      html += '<div class="wk' + (w === curW ? ' on' : '') + '">' +
        '<div class="wkn">W' + (w < 10 ? '0' + w : w) + '</div>' +
        '<div><div class="wkt">' + WKTHEME[w - 1] + '</div><div class="wks">' + moduleName(w) + '</div></div>' +
        '<div class="wkitems">' + pills + '</div></div>';
    }
    html += '</div>';
    app.innerHTML = html;
  }
  function moduleName(w) {
    var m = w <= 3 ? 'M1' : w <= 6 ? 'M2' : w <= 9 ? 'M3' : w <= 12 ? 'M4' : w <= 16 ? 'M5' : 'M6';
    return byId(MODULES, m).name;
  }

  /* ============ KNOWLEDGE ============ */
  function renderKnow() {
    var html = '<div class="eyebrow">知识卡</div><h1 style="font-size:26px;margin-bottom:6px">21 张卡，一张只讲一个判断</h1>' +
      '<p class="muted small" style="margin-bottom:18px">读完点“标记已读”。不用背，做案例时回来查。</p>';
    MODULES.forEach(function (m) {
      var ks = CARDS.filter(function (x) { return x.m === m.id; });
      html += '<div class="sec"><div class="sec-h"><span>' + m.id + '</span><h2>' + m.name + '</h2><em>' + m.desc + '</em></div><div class="list">';
      ks.forEach(function (x) {
        html += '<a class="item" href="#/know/' + x.id + '">' +
          '<div class="ino">' + x.id + '</div>' +
          '<div class="ibody"><div class="it">' + esc(x.title) + '</div><div class="is">W' + x.w + ' · 约 ' + x.min + ' 分钟</div></div>' +
          '<div class="ist ' + (cardDone(x.id) ? 'done' : '') + '">' + (cardDone(x.id) ? '已读' : '未读') + '</div></a>';
      });
      html += '</div></div>';
    });
    app.innerHTML = html;
  }
  function renderKnowDetail(id) {
    var k = byId(CARDS, id);
    if (!k) { location.hash = '#/know'; return; }
    var pts = k.points.map(function (p) { return '<div class="kp"><h4>' + esc(p[0]) + '</h4><p>' + esc(p[1]) + '</p></div>'; }).join('');
    var html = '<a class="back" href="#/know">← 全部知识卡</a>' +
      '<div class="kcard">' +
      '<div class="eyebrow">知识卡 ' + k.id + ' · W' + k.w + ' · 约 ' + k.min + ' 分钟</div>' +
      '<h1>' + esc(k.title) + '</h1>' +
      '<div class="lead">' + esc(k.lead) + '</div>' + pts +
      '<div class="kbox"><b>易错点</b>' + esc(k.pitfall) + '</div>' +
      '<div class="kbox hook"><b>一句话带走</b>' + esc(k.hook) + '</div>' +
      '<div class="kactions">' +
      '<button class="btn ' + (cardDone(k.id) ? 'ghost' : 'amber') + '" id="markRead">' + (cardDone(k.id) ? '已读 ✓（点击取消）' : '标记已读') + '</button>' +
      nextCardLink(k) +
      '</div></div>';
    app.innerHTML = html;
    $('#markRead').onclick = function () {
      if (cardDone(k.id)) delete S.cards[k.id]; else S.cards[k.id] = { read: true, ts: Date.now() };
      save(); renderKnowDetail(k.id);
    };
  }
  function nextCardLink(k) {
    var i = CARDS.indexOf(k);
    var n = CARDS[i + 1];
    if (!n) return '';
    return '<a class="btn ghost" href="#/know/' + n.id + '">下一张：' + esc(n.title) + ' →</a>';
  }

  /* ============ CASE ============ */
  function renderCase(id) {
    var c = byId(CASES, id);
    if (!c) { location.hash = '#/train'; return; }
    var st = S.cases[c.id] || { ans: '', checked: [], done: false, revealed: false };
    var html = '<a class="back" href="#/train">← 训练计划</a>';
    html += '<div class="casehead">' +
      '<div class="eyebrow">案例 ' + c.id.toUpperCase() + ' · W' + c.w + ' · ' + esc(moduleName(c.w)) + '</div>' +
      '<h1>' + esc(c.title) + '</h1>' +
      '<div class="casemeta"><span>类型 <b>' + esc(c.tag) + '</b></span><span>建议 <b>' + c.min + ' 分钟</b></span><span>难度 <b>' + esc(c.level) + '</b></span>' +
      (caseDone(c.id) ? '<span>得分 <b>' + st.score + ' / 100</b></span>' : '') + '</div></div>';

    html += '<div class="scene">' + c.scene.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>';

    if (c.data && c.data.length) {
      c.data.forEach(function (d) {
        html += '<div class="dtable"><div class="cap">' + esc(d.cap) + '</div><table><thead><tr>' +
          d.head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          d.rows.map(function (r) { return '<tr>' + r.map(function (cell) { return '<td>' + esc(cell) + '</td>'; }).join('') + '</tr>'; }).join('') +
          '</tbody></table></div>';
      });
    }

    html += '<div class="task"><div class="k">你的任务</div><ol>' + c.task.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol></div>';

    html += '<div class="answer-area"><label>你的答案（先自己写，写完再看参考答案）</label>' +
      '<textarea id="ans" placeholder="按任务编号逐条写。写“方向、依据、金额、建议”就够了，不用长。">' + esc(st.ans || '') + '</textarea>' +
      '<div class="actions">' +
      '<button class="btn ghost sm" id="hintBtn">给点提示</button>' +
      '<button class="btn" id="revealBtn">' + (st.revealed ? '已看参考答案' : '对照参考答案') + '</button>' +
      (caseDone(c.id) ? '<button class="btn ghost sm" id="redoBtn">重做</button>' : '') +
      '</div><div id="hintbox"></div></div>';

    if (st.revealed) {
      html += '<div class="ansbox"><div class="hd">参考答案</div><h3>参考答案与采分点</h3>' +
        c.ans.map(function (a) { return '<div class="anspt"><h4>' + esc(a[0]) + '</h4><p>' + esc(a[1]) + '</p></div>'; }).join('') +
        '<div class="rub"><div class="k">对照自评 · 你做到了哪几条？</div>' +
        c.rub.map(function (r, i) {
          var on = (st.checked || []).indexOf(i) > -1 ? ' checked' : '';
          return '<label><input type="checkbox" data-i="' + i + '"' + on + '><span>' + esc(r) + '</span></label>';
        }).join('') +
        '<div class="scoreline" id="scoreline"></div></div>' +
        '<div class="rulebox"><b>带走一条规则：</b>' + esc(c.rule) + '</div>' +
        '<div class="actions"><button class="btn amber" id="saveBtn">' + (caseDone(c.id) ? '已保存 · 更新得分' : '保存并完成') + '</button></div>' +
        '</div>';
    }
    app.innerHTML = html;

    var ta = $('#ans');
    ta.addEventListener('input', function () {
      if (!S.cases[c.id]) S.cases[c.id] = { ans: '', checked: [], done: false, revealed: false };
      S.cases[c.id].ans = ta.value; save();
    });
    $('#hintBtn').onclick = function () {
      var hb = $('#hintbox');
      hb.innerHTML = '<div class="hintlist">' + c.hints.map(function (h) { return '<div>· ' + esc(h) + '</div>'; }).join('') + '</div>';
      this.disabled = true;
    };
    $('#revealBtn').onclick = function () {
      if (!S.cases[c.id]) S.cases[c.id] = { ans: '', checked: [], done: false, revealed: false };
      S.cases[c.id].ans = ta.value; S.cases[c.id].revealed = true; save(); renderCase(c.id);
    };
    if ($('#redoBtn')) $('#redoBtn').onclick = function () {
      S.cases[c.id] = { ans: (S.cases[c.id] || {}).ans || '', checked: [], done: false, revealed: false }; save(); renderCase(c.id);
    };
    if (st.revealed) {
      var rubEls = $$('.rub input');
      function upd() {
        var chk = []; rubEls.forEach(function (el) { if (el.checked) chk.push(+el.getAttribute('data-i')); });
        st.checked = chk;
        var sc = Math.round(chk.length / c.rub.length * 100);
        $('#scoreline').innerHTML = '自评 <b>' + sc + '</b> / 100 · 命中 ' + chk.length + ' / ' + c.rub.length + ' 条' + (sc >= 80 ? ' · 可以带人了' : sc >= 60 ? ' · 过关' : ' · 回去把没勾的那几条补上');
        if (S.cases[c.id]) { S.cases[c.id].checked = chk; save(); }
      }
      rubEls.forEach(function (el) { el.addEventListener('change', upd); });
      upd();
      $('#saveBtn').onclick = function () {
        var chk = st.checked || [];
        S.cases[c.id] = { ans: ta.value, checked: chk, done: true, revealed: true, score: Math.round(chk.length / c.rub.length * 100), ts: Date.now() };
        save(); renderCase(c.id);
      };
    }
  }

  /* ============ QUIZ ============ */
  function renderQuiz() {
    var c = counts();
    var html = '<div class="eyebrow">小测</div><h1 style="font-size:26px;margin-bottom:6px">36 题，每题做完立刻给解析</h1>' +
      '<p class="muted small" style="margin-bottom:6px">已做 ' + c.quiz + ' / ' + QUIZ.length + '，答对 ' + c.quizOk + ' 题。</p>';
    html += '<div class="sec"><div class="list">';
    MODULES.forEach(function (m) {
      QUIZ.filter(function (x) { return x.m === m.id; }).forEach(function (q) {
        var d = quizDone(q.id);
        var stt = d ? (quizOk(q.id) ? '<span class="ist done">答对</span>' : '<span class="ist todo">答错</span>') : '<span class="ist">未做</span>';
        html += '<a class="item" href="#/quiz/' + q.id + '">' +
          '<div class="ino">' + q.id + '</div>' +
          '<div class="ibody"><div class="it" style="font-weight:500;font-size:14px">' + esc(q.q) + '</div></div>' + stt + '</a>';
      });
    });
    html += '</div></div>';
    app.innerHTML = html;
  }
  function renderQuizOne(id) {
    var q = byId(QUIZ, id);
    if (!q) { location.hash = '#/quiz'; return; }
    var rec = S.quiz[q.id];
    var picked = rec ? rec.picked : -1;
    var html = '<a class="back" href="#/quiz">← 全部小测</a>' +
      '<div class="qcard"><div class="qno">' + q.id.toUpperCase() + ' · W' + q.w + ' · ' + esc(moduleName(q.w)) + '</div>' +
      '<div class="q">' + esc(q.q) + '</div><div id="opts">';
    q.o.forEach(function (o, i) {
      var cls = 'opt';
      if (picked > -1) {
        if (i === q.a) cls += ' ok';
        else if (i === picked) cls += ' bad';
        else cls += ' dim';
      }
      html += '<button class="' + cls + '" data-i="' + i + '">' + String.fromCharCode(65 + i) + '. ' + esc(o) + '</button>';
    });
    html += '</div>';
    if (picked > -1) {
      html += '<div class="expl"><b>' + (picked === q.a ? '答对了' : '正确答案：' + String.fromCharCode(65 + q.a)) + '</b>　' + esc(q.e) + '</div>';
      var i = QUIZ.indexOf(q), n = QUIZ[i + 1];
      html += '<div class="actions">' + (n ? '<a class="btn" href="#/quiz/' + n.id + '">下一题 →</a>' : '<a class="btn" href="#/quiz">回到列表</a>') + '</div>';
    }
    html += '</div>';
    app.innerHTML = html;
    $$('#opts .opt').forEach(function (b) {
      b.onclick = function () {
        if (S.quiz[q.id] && typeof S.quiz[q.id].picked === 'number') return;
        var i = +b.getAttribute('data-i');
        S.quiz[q.id] = { picked: i, ok: i === q.a, ts: Date.now() }; save(); renderQuizOne(q.id);
      };
    });
  }

  /* ============ REVIEW ============ */
  function renderReview() {
    var doneCases = CASES.filter(function (c) { return caseDone(c.id); });
    var wrong = QUIZ.filter(function (q) { return quizDone(q.id) && !quizOk(q.id); });
    var html = '<div class="eyebrow">复盘</div><h1 style="font-size:26px;margin-bottom:6px">我的答案 · 我的规则 · 我的错题</h1>';

    html += '<div class="sec"><div class="sec-h"><span>01</span><h2>我攒下的规则</h2><em>' + doneCases.length + ' / ' + CASES.length + ' 条</em></div>';
    if (!doneCases.length) html += '<p class="muted small">做完第一个案例，这里就会出现第一条规则。</p>';
    html += '<div class="rules-list">' + doneCases.map(function (c, i) {
      return '<div class="rr"><i>' + String(i + 1 < 10 ? '0' + (i + 1) : i + 1) + '</i><span>' + esc(c.rule) + '<span class="muted small">　— ' + esc(c.id.toUpperCase()) + ' ' + esc(c.title) + '</span></span></div>';
    }).join('') + '</div></div>';

    html += '<div class="sec"><div class="sec-h"><span>02</span><h2>我做过的案例</h2><em>点开看自己写了什么</em></div>';
    if (!doneCases.length) html += '<p class="muted small">还没有完成的案例。</p>';
    doneCases.forEach(function (c) {
      var st = S.cases[c.id];
      html += '<details class="rcard"><summary><span class="tag">' + c.id.toUpperCase() + '</span><span>' + esc(c.title) + '</span><span class="sc">' + st.score + ' 分</span></summary>' +
        '<div class="body">' + (st.ans ? esc(st.ans) : '（没写答案，直接看了参考答案）') + '</div></details>';
    });
    html += '</div>';

    html += '<div class="sec"><div class="sec-h"><span>03</span><h2>错题</h2><em>' + wrong.length + ' 题</em></div>';
    if (!wrong.length) html += '<p class="muted small">没有错题（或者还没做小测）。</p>';
    wrong.forEach(function (q) {
      html += '<div class="errq"><div>' + esc(q.q) + '</div><div class="e">正确答案：' + String.fromCharCode(65 + q.a) + '. ' + esc(q.o[q.a]) + '　— ' + esc(q.e) + '</div>' +
        '<a class="small" href="#/quiz/' + q.id + '">再做一次 →</a></div>';
    });
    html += '</div>';

    html += '<div class="sec"><div class="sec-h"><span>04</span><h2>数据</h2><em>只存在本机浏览器</em></div>' +
      '<div class="io"><button class="btn ghost sm" id="expBtn">导出进度</button>' +
      '<label class="btn ghost sm" style="cursor:pointer">导入进度<input type="file" id="impFile" accept="application/json" style="display:none"></label>' +
      '<button class="btn ghost sm" id="clrBtn">清空全部进度</button></div>' +
      '<p class="muted small" style="margin-top:12px">换手机/换浏览器：先在旧设备导出 JSON，再到新设备导入。</p></div>';

    app.innerHTML = html;

    $('#expBtn').onclick = function () {
      var blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = '审计实训台-进度-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
    };
    $('#impFile').onchange = function (e) {
      var f = e.target.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var d = JSON.parse(r.result);
          S = { cards: d.cards || {}, cases: d.cases || {}, quiz: d.quiz || {} };
          save(); renderReview(); alert('已导入。');
        } catch (err) { alert('文件格式不对。'); }
      };
      r.readAsText(f);
    };
    $('#clrBtn').onclick = function () {
      if (confirm('清空全部进度？导出的文件不受影响。')) { S = { cards: {}, cases: {}, quiz: {} }; save(); location.hash = '#/'; render(); }
    };
  }

  /* ============ PWA install ============ */
  var deferredPrompt = null;
  var wasInstalled = false;
  function isInstalled() {
    return wasInstalled ||
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      (navigator.standalone === true);
  }
  function updateInstallUI() {
    var done = isInstalled();
    $$('[data-install]').forEach(function (b) {
      if (done) {
        b.classList.add('done');
        b.classList.remove('ready');
        b.disabled = true;
        if (b.id === 'installTop') b.querySelector('span').textContent = '已安装';
        else b.textContent = '已安装';
      } else {
        b.classList.toggle('ready', !!deferredPrompt);
        if (b.id === 'installTop') b.querySelector('span').textContent = '安装';
        else b.textContent = deferredPrompt ? '安装到桌面' : '怎么装到桌面';
      }
    });
    var strip = document.getElementById('installStrip');
    if (strip && done) strip.parentNode.removeChild(strip);
  }
  function openInstallModal() {
    var m = document.getElementById('installModal');
    if (!m) return;
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    var android = /android/i.test(navigator.userAgent);
    document.getElementById('stepChrome').style.display = (ios || android) ? 'none' : '';
    document.getElementById('stepIOS').style.display = ios ? '' : 'none';
    document.getElementById('stepAndroid').style.display = android ? '' : 'none';
    m.hidden = false;
  }
  function doInstall() {
    if (isInstalled()) return;
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function (r) {
        if (r.outcome === 'accepted') wasInstalled = true;
        deferredPrompt = null;
        updateInstallUI();
      }).catch(function () {});
    } else {
      openInstallModal();
    }
  }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferredPrompt = e; updateInstallUI();
  });
  window.addEventListener('appinstalled', function () {
    wasInstalled = true; deferredPrompt = null; updateInstallUI();
  });
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest && t.closest('[data-install]')) { doInstall(); return; }
    if (t.closest && t.closest('[data-close]')) {
      var m = document.getElementById('installModal'); if (m) m.hidden = true;
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { var m = document.getElementById('installModal'); if (m) m.hidden = true; }
  });

  document.getElementById('ver').textContent = 'v2.1 · 可安装版';
  render();
  updateInstallUI();
})();
