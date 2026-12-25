/**
 * demo/mock-api.js — 只給 GitHub Pages 展示版使用
 *
 * GitHub Pages 只能放靜態檔案，沒有 Express 與 MySQL。
 * 這支檔案攔截前端所有 /api/* 請求，在瀏覽器裡模擬 server/controllers 的行為，
 * 資料存在訪客自己的 localStorage。正式版（npm start）不會載入它。
 */
(function () {
  const STORE_KEY = 'ctm-demo-db-v1';
  const DEMO_USER_ID = 1;
  const DEMO_ACCOUNT = 'demo';
  const DEMO_PASSWORD = 'demo1234';
  const REPO_URL = 'https://github.com/qianying-wu/DBMS-Final-Project';

  const ACTIVE = 'active', COMPLETED = 'completed', DISBANDED = 'disbanded';
  const ACCEPTED = '通過', PENDING = '申請中', OWNER = '建立人', MEMBER = '組員';

  // ---------- 種子資料（全部虛構） ----------
  function dayFromNow(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString();
  }

  function seed() {
    const types = [
      ['ai', 'AI / ML'], ['data', '資料分析'], ['web', '網頁開發'], ['app', 'App 開發'],
      ['uiux', 'UI/UX'], ['security', '資安'], ['fintech', '金融科技'], ['medical', '醫療科技'],
      ['sustainability', '永續議題'], ['startup', '創業提案'], ['case', '商業個案'], ['marketing', '行銷企劃 / 廣告設計']
    ].map(([comType_key, comType], i) => ({ comType_id: i + 1, comType_key, comType }));

    const contest = (com_id, com_name, date, ddl, com_location, com_reward, com_fee, typeKeys, com_intro) => ({
      com_id, com_name, com_date: dayFromNow(date), com_enroll_ddl: dayFromNow(ddl),
      com_location, com_reward, com_fee, typeKeys, com_intro, com_link: 'https://example.com/'
    });
    const resume = (resume_id, user_id, resume_name, user_pv_name, department_grade, user_intro, tags) => ({
      resume_id, user_id, resume_name, user_pv_name, user_school: '示範大學', department_grade, user_intro, tags,
      created_at: dayFromNow(-60 + resume_id), updated_at: dayFromNow(-30 + resume_id)
    });
    const team = (team_id, team_name, com_id, num_limit, demand, teamStatus = ACTIVE) =>
      ({ team_id, team_name, com_id, num_limit, demand, teamStatus });
    const member = (team_id, user_id, role, mem_status, resume_id) =>
      ({ team_id, user_id, role, mem_status, resume_id });

    return {
      types,
      users: [
        [1, DEMO_ACCOUNT, '示範同學'], [2, 'user02', '林小安'], [3, 'user03', '陳品妍'],
        [4, 'user04', '王柏宇'], [5, 'user05', '張若晴'], [6, 'user06', '李承恩']
      ].map(([user_id, account, userName]) => ({ user_id, account, userName, userEmail: `${account}@example.com` })),
      contests: [
        contest(1, '校園 AI 應用黑客松', 45, 25, '台北', '首獎 NT$50,000', '免費', ['ai', 'web'],
          '48 小時內以生成式 AI 解決一項校園生活問題，需完成可操作的原型並上台展示。'),
        contest(2, '開放資料分析挑戰賽', 60, 35, '線上', '首獎 NT$30,000', '免費', ['data', 'ai'],
          '運用政府開放資料提出洞察，評分項目包含資料清理、分析方法與視覺化呈現。'),
        contest(3, '大專永續創新提案賽', 75, 40, '台中', '首獎 NT$60,000', 'NT$300 / 隊', ['sustainability', 'startup'],
          '以 SDGs 為主題提出具可行性的商業模式，決賽採現場簡報與評審問答。'),
        contest(4, '行動介面設計競賽', 52, 30, '台北', '首獎 NT$20,000', '免費', ['uiux', 'app'],
          '為銀髮族重新設計一款日常使用的 App，須提交使用者研究、線框稿與互動原型。'),
        contest(5, '商業個案分析大賽', 68, 38, '新竹', '首獎 NT$40,000', 'NT$500 / 隊', ['case', 'marketing'],
          '初賽提交書面分析，決賽於 24 小時內完成指定個案並向企業評審報告。'),
        contest(6, '金融科技創意競賽', 90, 55, '高雄', '首獎 NT$50,000', '免費', ['fintech', 'security'],
          '聚焦支付安全與普惠金融，鼓勵跨領域組隊並提出可驗證的概念原型。'),
        contest(7, '智慧醫療專題競賽', 82, 48, '台南', '首獎 NT$35,000', '免費', ['medical', 'data'],
          '結合醫療場域需求與資料科學，提出改善就醫流程或健康管理的解決方案。'),
        contest(8, '校園網站製作大賽', -30, -60, '台北', '首獎 NT$15,000', '免費', ['web'],
          '已結束的比賽，用來展示「歷史隊伍」與「隊友評價」功能。')
      ],
      resumes: [
        resume(1, 1, '前端開發履歷', '示範同學', '資訊管理學系 三年級',
          '喜歡把想法做成能操作的畫面，熟悉 HTML、CSS 與 JavaScript，希望找到重視使用者體驗的隊友。', ['JavaScript', 'HTML/CSS', 'Figma']),
        resume(2, 1, '企劃提案履歷', '示範同學', '資訊管理學系 三年級',
          '有校內提案經驗，擅長整理資訊與製作簡報。', ['簡報設計', '專案管理']),
        resume(3, 2, '後端工程履歷', '林小安', '資訊工程學系 四年級', '熟悉 Node.js 與 MySQL，做過兩個課程專案。', ['Node.js', 'MySQL', 'Express']),
        resume(4, 3, 'UI/UX 設計履歷', '陳品妍', '設計學系 三年級', '習慣從訪談開始做設計，喜歡把複雜流程變簡單。', ['Figma', '使用者研究', '視覺設計']),
        resume(5, 4, '資料分析履歷', '王柏宇', '統計學系 三年級', '熟悉 Python 與資料視覺化，想挑戰真實資料集。', ['Python', 'Pandas', 'Tableau']),
        resume(6, 5, '商管企劃履歷', '張若晴', '企業管理學系 二年級', '擅長市場研究與財務試算，喜歡上台簡報。', ['市場研究', 'Excel', '簡報']),
        resume(7, 6, '機器學習履歷', '李承恩', '資訊科學系 碩一', '研究自然語言處理，想把模型做成產品。', ['Python', 'PyTorch', 'NLP'])
      ],
      teams: [
        team(1, '期末不睡覺', 1, 5, '想做一個幫新生快速認識校園的 AI 助理。\n需求：後端工程、UI 設計'),
        team(2, 'Prompt 研究社', 1, 4, '打算做課堂筆記整理工具，每週二晚上線上開會。\n需求：前端工程、簡報'),
        team(3, '數據偵探', 2, 4, '題目鎖定大眾運輸轉乘，已完成初步資料清理。\n需求：資料視覺化、統計分析'),
        team(4, '綠點行動', 3, 5, '循環餐具租借的商業模式，正在訪談校園店家。\n需求：財務試算、簡報設計'),
        team(5, '看得清楚', 4, 3, '重新設計藥袋提醒 App，重點是大字與語音。\n需求：前端工程、使用者研究'),
        team(6, '個案研究室', 5, 4, '成員都參加過個案比賽，想找一位擅長視覺呈現的夥伴。\n需求：簡報設計'),
        team(7, '像素工坊', 8, 4, '已完賽的隊伍，可在歷史紀錄中評價隊友。\n需求：前端工程、視覺設計', COMPLETED)
      ],
      memberships: [
        member(1, 1, OWNER, ACCEPTED, 1), member(1, 4, MEMBER, ACCEPTED, 5),
        member(1, 2, MEMBER, PENDING, 3), member(1, 3, MEMBER, PENDING, 4),
        member(2, 6, OWNER, ACCEPTED, 7), member(2, 2, MEMBER, ACCEPTED, 3),
        member(3, 4, OWNER, ACCEPTED, 5), member(3, 1, MEMBER, ACCEPTED, 1),
        member(4, 5, OWNER, ACCEPTED, 6),
        member(5, 3, OWNER, ACCEPTED, 4),
        member(6, 5, OWNER, ACCEPTED, 6), member(6, 6, MEMBER, ACCEPTED, 7),
        member(7, 3, OWNER, ACCEPTED, 4), member(7, 1, MEMBER, ACCEPTED, 1), member(7, 2, MEMBER, ACCEPTED, 3)
      ],
      reviews: [
        { rev_id: 1, com_id: 8, userWrite_id: 3, userRec_id: 1, star: 5, rev_content: '畫面切版很快，溝通也清楚，合作起來很安心。' },
        { rev_id: 2, com_id: 8, userWrite_id: 2, userRec_id: 1, star: 4, rev_content: '會主動回報進度，串接 API 時很有耐心。' },
        { rev_id: 3, com_id: 8, userWrite_id: 2, userRec_id: 3, star: 5, rev_content: '設計稿標註完整，省下很多來回確認的時間。' }
      ],
      favTeams: [{ user_id: 1, team_id: 5 }],
      favContests: [{ user_id: 1, com_id: 1 }, { user_id: 1, com_id: 4 }],
      preferences: { 1: ['ai', 'uiux'] }
    };
  }

  // ---------- 儲存 ----------
  let db;
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(db)); } catch (e) { /* 無痕模式等情況只保留在記憶體 */ } }
  function load() {
    try { db = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { db = null; }
    if (!db || !db.users) { db = seed(); save(); }
  }
  load();

  const same = (a, b) => String(a) === String(b);
  const nextId = (rows, key) => rows.reduce((max, r) => Math.max(max, r[key]), 0) + 1;
  const reply = (status, body) => ({ status, body });
  const includes = (text, q) => String(text ?? '').toLowerCase().includes(String(q).toLowerCase());

  const findUser = id => db.users.find(u => same(u.user_id, id));
  const findTeam = id => db.teams.find(t => same(t.team_id, id));
  const findContest = id => db.contests.find(c => same(c.com_id, id));
  const membersOf = id => db.memberships.filter(m => same(m.team_id, id));
  const isOwner = (teamId, userId) => membersOf(teamId).some(m => same(m.user_id, userId) && m.role === OWNER);
  const typeNames = c => c.typeKeys.map(k => db.types.find(t => t.comType_key === k).comType).join(',');

  function teamRow(t) {
    const c = findContest(t.com_id) || {};
    return {
      ...t, team_status: t.teamStatus, com_name: c.com_name, contestName: c.com_name,
      current_member_count: membersOf(t.team_id).filter(m => m.mem_status === ACCEPTED).length
    };
  }

  // ---------- 路由：對照 server/routes 與 server/controllers ----------
  const routes = [];
  const on = (method, path, handler, needsLogin = false) => {
    const keys = [];
    const pattern = new RegExp('^' + path.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '$');
    routes.push({ method, pattern, keys, handler, needsLogin });
  };

  // 帳號
  on('POST', '/api/auth/login', ({ body }) => {
    if (!body.account || !body.userPsw) return reply(400, { ok: false, error: '請完整輸入帳號、密碼' });
    const user = db.users.find(u => u.account === body.account);
    // 展示版不儲存任何密碼：示範帳號檢查固定密碼，自行註冊的帳號不檢查。
    if (!user || (!user.registered && body.userPsw !== DEMO_PASSWORD)) {
      return reply(401, { ok: false, error: `帳號或密碼錯誤（示範帳號：${DEMO_ACCOUNT} / ${DEMO_PASSWORD}）` });
    }
    return reply(200, { ok: true, message: '登入成功', userId: user.user_id, token: `JWT demo.${user.user_id}` });
  });
  on('POST', '/api/auth/register', ({ body }) => {
    if (!body.account || !body.userPsw || !body.userName || !body.userEmail) return reply(400, { ok: false, error: '資料填寫不完整' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.userEmail)) return reply(400, { ok: false, error: 'Email 格式錯誤' });
    if (db.users.some(u => u.account === body.account)) return reply(409, { ok: false, error: '使用者帳號已存在，請更換帳號' });
    if (db.users.some(u => u.userEmail === body.userEmail)) return reply(409, { ok: false, error: '此 Email 已被註冊，請使用其他 Email' });
    const user_id = nextId(db.users, 'user_id');
    db.users.push({ user_id, account: body.account, userName: body.userName, userEmail: body.userEmail, registered: true });
    return reply(200, { ok: true, userId: user_id, preferences: [], message: '註冊成功' });
  });
  on('GET', '/api/auth/preference-tags', () => reply(200, { ok: true, tags: db.types.map(t => ({ key: t.comType_key, label: t.comType })) }));
  on('GET', '/api/auth/account', ({ me }) => reply(200, { ok: true, account: me.account }), true);
  on('GET', '/api/auth/userName', ({ me }) => reply(200, { ok: true, userName: me.userName }), true);
  on('PUT', '/api/auth/password', () => reply(200, { success: true, message: '展示版不會儲存密碼' }), true);
  on('GET', '/api/auth/users/search', ({ query, me }) => {
    const q = (query.get('q') || '').trim();
    if (!q) return reply(400, { ok: false, error: '請輸入搜尋關鍵字' });
    const users = db.users
      .filter(u => !same(u.user_id, me.user_id) && (includes(u.userName, q) || includes(u.user_id, q)))
      .map(u => {
        const stars = db.reviews.filter(r => same(r.userRec_id, u.user_id)).map(r => r.star);
        return { userId: u.user_id, userName: u.userName, reviewCount: stars.length, averageStar: stars.length ? stars.reduce((a, b) => a + b, 0) / stars.length : 0 };
      })
      .sort((a, b) => b.reviewCount - a.reviewCount || b.averageStar - a.averageStar);
    return reply(200, { ok: true, users });
  }, true);
  on('GET', '/api/auth/users/:id/preferences', ({ params }) => reply(200, { ok: true, userId: Number(params.id), preferences: db.preferences[params.id] || [] }), true);

  // 偏好
  on('GET', '/api/pref/allPrefTags', () => reply(200, { success: true, data: db.types }));
  on('GET', '/api/pref/getpref', ({ me }) => reply(200, { success: true, data: db.preferences[me.user_id] || [] }), true);
  on('POST', '/api/pref/savepref', ({ me, body }) => {
    const known = new Set(db.types.map(t => t.comType_key));
    db.preferences[me.user_id] = (body.preferences || []).filter(k => known.has(k));
    return reply(200, { success: true, message: '個人化偏好設定同步成功！' });
  }, true);

  // 競賽
  on('GET', '/api/contests/competitions', () => reply(200, db.contests.map(({ typeKeys, ...c }) => ({ ...c, tags: typeNames({ typeKeys }) }))));
  on('GET', '/api/contests/getFavorites', ({ me }) => reply(200, {
    success: true,
    data: db.favContests.filter(f => same(f.user_id, me.user_id)).map(f => findContest(f.com_id)).filter(Boolean)
      .map(({ com_id, com_name, com_intro }) => ({ com_id, com_name, com_intro }))
  }), true);

  function toggle(listName, key) {
    return ({ body }) => {
      const id = body[key === 'com_id' ? 'comId' : 'teamId'];
      if (!body.userId || !id) return reply(400, { success: false, message: '缺少必要參數' });
      const at = db[listName].findIndex(f => same(f.user_id, body.userId) && same(f[key], id));
      if (at >= 0) { db[listName].splice(at, 1); return reply(200, { success: true, action: 'unfavorite', message: '已取消收藏' }); }
      db[listName].push({ user_id: Number(body.userId), [key]: Number(id) });
      return reply(201, { success: true, action: 'favorite', message: '已加入收藏' });
    };
  }
  on('POST', '/api/contests/toggle-favorite', toggle('favContests', 'com_id'));
  on('POST', '/api/teams/toggle-favorite', toggle('favTeams', 'team_id'));

  // 隊伍
  on('GET', '/api/teams/all', () => reply(200, {
    contests: db.contests.map(c => ({ id: c.com_id, name: c.com_name, date: c.com_date, info: c.com_intro, comType: typeNames(c) })),
    teams: db.teams.filter(t => t.teamStatus === ACTIVE).map(teamRow)
  }));
  on('GET', '/api/teams/contests/search', ({ query }) => {
    const q = query.get('q') || '';
    return reply(200, db.contests.filter(c => includes(c.com_name, q) || includes(c.com_intro, q))
      .map(({ com_id, com_name, com_date, com_intro }) => ({ com_id, com_name, com_date: com_date.split('T')[0], com_intro })));
  });
  on('GET', '/api/teams/my-joined', ({ query }) => reply(200, {
    success: true,
    data: db.memberships.filter(m => same(m.user_id, query.get('userId')) && m.mem_status === ACCEPTED).map(m => teamRow(findTeam(m.team_id)))
  }));
  on('GET', '/api/teams/my-owned', ({ query }) => reply(200, {
    success: true,
    data: db.memberships.filter(m => same(m.user_id, query.get('userId')) && m.role === OWNER).map(m => teamRow(findTeam(m.team_id)))
  }));
  on('GET', '/api/teams/my-favorites', ({ query }) => reply(200, {
    success: true,
    data: db.favTeams.filter(f => same(f.user_id, query.get('userId'))).map(f => findTeam(f.team_id))
      .filter(t => t && t.teamStatus === ACTIVE).map(({ team_id, team_name }) => ({ team_id, team_name }))
  }));
  on('GET', '/api/teams/detail', ({ query }) => {
    const team = findTeam(query.get('teamId'));
    if (!team) return reply(404, { message: '找不到該隊伍' });
    return reply(200, {
      team: teamRow(team),
      members: membersOf(team.team_id).map(m => ({
        ...m, userName: findUser(m.user_id)?.userName,
        resume_name: db.resumes.find(r => same(r.resume_id, m.resume_id))?.resume_name
      }))
    });
  });
  on('GET', '/api/teams/apply-status', ({ query }) => {
    const m = membersOf(query.get('teamId')).find(x => same(x.user_id, query.get('userId')));
    return reply(200, { success: true, status: m ? m.mem_status : 'none' });
  });
  on('POST', '/api/teams/create', ({ body }) => {
    const com_id = body.com_id || body.contestId;
    if (!body.team_name || !com_id || !body.user_id || !body.resume_id) return reply(400, { success: false, message: '缺少必要欄位' });
    if (!db.resumes.some(r => same(r.resume_id, body.resume_id) && same(r.user_id, body.user_id))) return reply(400, { success: false, message: '無效的建立者履歷資料' });
    const team_id = nextId(db.teams, 'team_id');
    db.teams.push({ team_id, team_name: body.team_name, com_id: Number(com_id), num_limit: Number(body.num_limit) || 4, demand: body.demand || '尚未填寫需求', teamStatus: ACTIVE });
    db.memberships.push({ team_id, user_id: Number(body.user_id), role: OWNER, mem_status: ACCEPTED, resume_id: Number(body.resume_id) });
    return reply(201, { success: true, message: '隊伍建立成功', team_id });
  });
  on('POST', '/api/teams/apply', ({ body }) => {
    const { user_id, team_id, resume_id } = body;
    if (!user_id || !team_id || !resume_id) return reply(400, { success: false, message: '缺少必要參數（使用者、隊伍或履歷識別碼）' });
    const existing = membersOf(team_id).find(m => same(m.user_id, user_id));
    if (existing) return reply(400, { success: false, message: existing.mem_status === PENDING ? '你已送出申請，請勿重複點擊' : '你已經是此隊伍成員' });
    if (!db.resumes.some(r => same(r.resume_id, resume_id) && same(r.user_id, user_id))) return reply(400, { success: false, message: '無效的履歷資料' });
    const team = findTeam(team_id);
    if (!team) return reply(404, { success: false, message: '找不到該隊伍' });
    if (team.teamStatus !== ACTIVE) return reply(400, { success: false, message: '此隊伍目前不開放申請' });
    if (teamRow(team).current_member_count >= team.num_limit) return reply(400, { success: false, message: '該隊伍人數已滿，無法申請' });
    db.memberships.push({ team_id: Number(team_id), user_id: Number(user_id), role: MEMBER, mem_status: PENDING, resume_id: Number(resume_id) });
    return reply(200, { success: true, message: '申請已成功送出' });
  });
  on('POST', '/api/teams/review', ({ body }) => {
    const m = membersOf(body.team_id).find(x => same(x.user_id, body.user_id) && x.mem_status === PENDING);
    if (!m) return reply(400, { message: '找不到待審核的申請' });
    if (body.action === 'pass') { m.mem_status = ACCEPTED; return reply(200, { message: '已成功核准加入隊伍' }); }
    if (body.action === 'reject') { db.memberships.splice(db.memberships.indexOf(m), 1); return reply(200, { message: '已成功拒絕並刪除申請紀錄' }); }
    return reply(400, { message: '未知的審核動作' });
  });
  on('POST', '/api/teams/update', ({ body }) => {
    const team = findTeam(body.team_id), limit = Number(body.num_limit);
    if (!team || !body.team_name) return reply(400, { success: false, message: '缺少必要欄位' });
    if (!Number.isInteger(limit) || limit < 1 || limit > 12) return reply(400, { success: false, message: '隊伍人數上限需介於 1 到 12 人之間' });
    if (!isOwner(body.team_id, body.user_id)) return reply(403, { success: false, message: '只有隊伍建立人可以編輯隊伍資料' });
    if (limit < teamRow(team).current_member_count) return reply(400, { success: false, message: '人數上限不能低於目前隊伍人數' });
    Object.assign(team, { team_name: body.team_name.trim(), demand: body.demand || '', num_limit: limit });
    return reply(200, { success: true, message: '隊伍資料已更新', data: teamRow(team) });
  });
  on('POST', '/api/teams/update-status', ({ body }) => {
    if (![ACTIVE, COMPLETED, DISBANDED].includes(body.status)) return reply(400, { success: false, message: '不支援的隊伍狀態' });
    if (!isOwner(body.team_id, body.user_id)) return reply(403, { success: false, message: '只有隊伍建立人可以變更隊伍狀態' });
    const team = findTeam(body.team_id);
    team.teamStatus = body.status;
    return reply(200, { success: true, message: '隊伍狀態已更新', data: teamRow(team) });
  });
  on('POST', '/api/teams/remove-member', ({ body }) => {
    const { team_id, target_user_id, requester_user_id } = body;
    const requester = membersOf(team_id).find(m => same(m.user_id, requester_user_id));
    if (!requester) return reply(403, { success: false, message: '您不是該隊伍成員，無權限操作' });
    const isSelf = same(target_user_id, requester_user_id);
    if (isSelf && requester.role === OWNER) return reply(400, { success: false, message: '建立人無法主動退隊，若要退出請使用解散隊伍功能' });
    if (!isSelf && requester.role !== OWNER) return reply(403, { success: false, message: '您沒有權限剔除該成員' });
    const at = db.memberships.findIndex(m => same(m.team_id, team_id) && same(m.user_id, target_user_id) && m.mem_status === ACCEPTED);
    if (at < 0) return reply(404, { success: false, message: '該成員不在隊伍中，或尚未通過審核' });
    db.memberships.splice(at, 1);
    return reply(200, { success: true, message: isSelf ? '已成功退出隊伍' : '已成功剔除該成員' });
  }, true);

  // 履歷
  const newestFirst = userId => db.resumes.filter(r => same(r.user_id, userId)).sort((a, b) => b.resume_id - a.resume_id);
  on('GET', '/api/pv/getMyResumeList', ({ query }) => {
    const list = newestFirst(query.get('userId')).map(r => ({ id: r.resume_id, name: r.resume_name || '未命名履歷' }));
    return list.length ? reply(200, { success: true, data: list }) : reply(404, { success: false, message: '找不到任何履歷' });
  });
  on('GET', '/api/pv/loadPV', ({ me }) => reply(200, newestFirst(me.user_id).map(r => ({
    id: r.resume_id, name: r.resume_name, user_pv_name: r.user_pv_name, createdAt: r.created_at, updatedAt: r.updated_at,
    data: { resume_name: r.resume_name || '未命名履歷', user_pv_name: r.user_pv_name || '匿名', school: r.user_school, grade: r.department_grade, intro: r.user_intro },
    tags: r.tags
  }))), true);
  on('GET', '/api/pv/getTargetResume', ({ query }) => {
    if (!findUser(query.get('userId'))) return reply(404, { ok: false, reason: 'user-not-found', message: '找不到該使用者帳號' });
    const wanted = query.get('resumeId');
    const r = newestFirst(query.get('userId')).find(x => !wanted || same(x.resume_id, wanted));
    if (!r) return reply(404, { ok: false, reason: 'no-resume', message: '該使用者尚未建立履歷' });
    return reply(200, { id: r.resume_id, name: r.resume_name, applicantName: r.user_pv_name || '匿名', school: r.user_school, grade: r.department_grade, experience: null, intro: r.user_intro, tags: r.tags });
  }, true);
  on('POST', '/api/pv/savePV', ({ me, body }) => {
    const now = new Date().toISOString();
    let r = body.resume_id && db.resumes.find(x => same(x.resume_id, body.resume_id) && same(x.user_id, me.user_id));
    if (!r) {
      r = { resume_id: nextId(db.resumes, 'resume_id'), user_id: me.user_id, created_at: now, tags: [] };
      db.resumes.push(r);
    }
    for (const key of ['resume_name', 'user_pv_name', 'user_school', 'department_grade', 'user_intro']) if (body[key]) r[key] = body[key];
    r.tags = [...new Set((body.tags || []).map(t => t.trim()).filter(Boolean))];
    r.updated_at = now;
    return reply(200, { ok: true, message: '履歷與專長標籤已成功儲存！', resumeId: r.resume_id });
  }, true);
  on('DELETE', '/api/pv/deletePV/:id', ({ me, params }) => {
    const at = db.resumes.findIndex(r => same(r.resume_id, params.id) && same(r.user_id, me.user_id));
    if (at < 0) return reply(404, { ok: false, message: '找不到該履歷或無權限刪除' });
    if (db.memberships.some(m => same(m.resume_id, params.id))) return reply(409, { ok: false, message: '這份履歷已被隊伍建立或申請紀錄使用，為了保留歷史紀錄，不能刪除。' });
    db.resumes.splice(at, 1);
    return reply(200, { ok: true, message: '履歷已成功刪除！' });
  }, true);

  // 評價
  on('GET', '/api/review/list/:userId', ({ params }) => reply(200, {
    ok: true, data: db.reviews.filter(r => same(r.userRec_id, params.userId)).map(r => ({ ...r, reviewer_name: findUser(r.userWrite_id)?.userName }))
  }), true);
  on('POST', '/api/review/submit-review', ({ me, body }) => {
    const { com_id, team_id, userWrite_id, userRec_id, star, rev_content } = body;
    if (!com_id || !team_id || !userWrite_id || !userRec_id || !star) return reply(400, { ok: false, error: '缺少必要欄位，請從已完賽隊伍進入評價。' });
    if (!same(me.user_id, userWrite_id)) return reply(403, { ok: false, error: '登入身分與評價者不一致，請重新登入後再試。' });
    if (same(userWrite_id, userRec_id)) return reply(400, { ok: false, error: '不能評價自己，請選擇曾合作過的隊友。' });
    if (/垃圾|混蛋/.test(rev_content || '')) return reply(400, { ok: false, error: '評論包含不當用語，請修正後再提交！' });
    if (findTeam(team_id)?.teamStatus !== COMPLETED) return reply(403, { ok: false, error: '隊伍尚未標記為完賽，完賽後才能評價隊友。' });
    const mates = membersOf(team_id).filter(m => m.mem_status === ACCEPTED);
    if (![userWrite_id, userRec_id].every(id => mates.some(m => same(m.user_id, id)))) return reply(403, { ok: false, error: '只能評價同一個歷史隊伍中曾合作過的隊友。' });
    if (db.reviews.some(r => same(r.userWrite_id, userWrite_id) && same(r.userRec_id, userRec_id) && same(r.com_id, com_id))) {
      return reply(400, { ok: false, error: '您已經在這場比賽中評價過這位隊友囉！若要修改，請先刪除舊評價。' });
    }
    db.reviews.push({ rev_id: nextId(db.reviews, 'rev_id'), com_id: Number(com_id), userWrite_id: me.user_id, userRec_id: Number(userRec_id), star: Number(star), rev_content });
    return reply(200, { ok: true, message: '評價成功送出' });
  }, true);
  on('DELETE', '/api/review/delete/:id', ({ me, params }) => {
    const at = db.reviews.findIndex(r => same(r.rev_id, params.id) && same(r.userWrite_id, me.user_id));
    if (at < 0) return reply(403, { ok: false, error: '無權限刪除此評價，或評價不存在' });
    db.reviews.splice(at, 1);
    return reply(200, { ok: true, message: '評價已成功刪除' });
  }, true);

  // ---------- 攔截 fetch ----------
  const realFetch = window.fetch.bind(window);
  window.fetch = async function (input, init = {}) {
    const url = new URL(typeof input === 'string' ? input : input.url, location.href);
    if (url.origin !== location.origin || !url.pathname.startsWith('/api/')) return realFetch(input, init);

    const method = (init.method || 'GET').toUpperCase();
    const headers = new Headers(init.headers || {});
    const token = /^JWT demo\.(\d+)$/.exec((headers.get('Authorization') || '').trim());
    const me = token ? findUser(token[1]) : null;

    let result = reply(404, { message: '展示版沒有這個 API' });
    for (const route of routes) {
      const match = route.method === method && route.pattern.exec(url.pathname);
      if (!match) continue;
      if (route.needsLogin && !me) { result = reply(401, { message: '請先登入' }); break; }
      const params = Object.fromEntries(route.keys.map((k, i) => [k, decodeURIComponent(match[i + 1])]));
      result = route.handler({ query: url.searchParams, body: init.body ? JSON.parse(init.body) : {}, params, me });
      if (method !== 'GET' && result.status < 400) save();
      break;
    }
    return new Response(JSON.stringify(result.body), { status: result.status, headers: { 'Content-Type': 'application/json' } });
  };

  // ---------- 展示版提示列 ----------
  function addBar() {
    const style = document.createElement('style');
    style.textContent = `
      body{padding-bottom:64px}
      .demo-bar{position:fixed;left:0;right:0;bottom:0;z-index:900;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;justify-content:center;
        padding:9px 14px;background:#4f3827;color:#fdf8f1;font:500 13px/1.5 system-ui,"Noto Sans TC",sans-serif}
      .demo-bar button,.demo-bar a{font:inherit;color:inherit;background:none;border:0;padding:4px 2px;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
      .demo-bar button.demo-main{background:#f0d9b8;color:#4f3827;border-radius:6px;padding:5px 12px;font-weight:700;text-decoration:none}
      @media(max-width:560px){.demo-more{display:none}}
      .demo-bar :focus-visible{outline:2px solid #fff;outline-offset:2px}`;
    document.head.appendChild(style);

    const bar = document.createElement('div');
    bar.className = 'demo-bar';
    const loggedIn = Boolean(localStorage.getItem('token'));
    bar.innerHTML = `<span>展示版・虛構資料<span class="demo-more">，請勿輸入真實密碼</span></span>
      ${loggedIn ? '' : '<button type="button" class="demo-main" data-demo-login>用示範帳號進入</button>'}
      <button type="button" data-demo-reset>重設資料</button>
      <a href="${REPO_URL}" target="_blank" rel="noopener">原始碼</a>`;
    document.body.appendChild(bar);

    bar.querySelector('[data-demo-login]')?.addEventListener('click', () => {
      localStorage.setItem('token', `JWT demo.${DEMO_USER_ID}`);
      localStorage.setItem('userId', String(DEMO_USER_ID));
      location.href = `contests.html?userId=${DEMO_USER_ID}`;
    });
    bar.querySelector('[data-demo-reset]').addEventListener('click', () => {
      [STORE_KEY, 'token', 'userId'].forEach(k => localStorage.removeItem(k));
      sessionStorage.clear();
      location.href = 'contests.html';
    });

    const account = document.getElementById('account'), password = document.getElementById('password');
    if (account && password && document.getElementById('toLogin')) { account.value = DEMO_ACCOUNT; password.value = DEMO_PASSWORD; }
  }
  document.addEventListener('DOMContentLoaded', addBar);
})();
