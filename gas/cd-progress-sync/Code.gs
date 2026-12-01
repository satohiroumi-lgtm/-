/**
 * 個社シート → 【28卒学生管理】CDインターン生連携シート 自動反映スクリプト
 *
 * 各企業の「【選考管理】イベント接触学生」タブから
 *   苗字 / 名前 / 選考フェーズ / 所感メモ / BCメモ
 * を見出し名で探して読み取り、CDインターン生連携シートに反映する。
 *
 * 反映先：
 *   ・学生進捗管理 …… A列に学生名、D列に「・企業名（フェーズ）」、F列に所感メモの更新分を日付付きで追記
 *   ・選考状況一覧（自動） …… 学生×企業ごとの詳細（判定根拠・最新メモ）
 *
 * ※CD生がスクリプトを書き換えられないよう、連携シートに紐づけず
 *   「単体のスクリプト」として佐藤さんのアカウントで作成すること（README参照）。
 */

// ============================================================
// 設定
// ============================================================
const CONFIG = {
  CD_SHEET_ID: '17oTHHEckRtzrO-sAPG9StNOGlnWDNkuqBkuzA9nm5WY',

  LIST_TAB: '個社シート一覧',
  PROGRESS_TAB: '学生進捗管理',
  DETAIL_TAB: '選考状況一覧（自動）',
  STATE_TAB: '_選考フェーズ履歴',

  SOURCE_TAB: '【選考管理】イベント接触学生',
  HEADER_SEARCH_ROWS: 10, // 見出し行（通常4行目）を探す範囲
  // 見出し名の候補。左から順に探し、[ ] 内に複数ある場合は見つかった列をすべてつなげる
  HEADERS: {
    last: [['苗字']],
    first: [['名前']],
    phase: [['選考フェーズ'], ['本選考フェーズ']], // 三幸学園：「本選考フェーズ」
    memo: [['所感メモ'], ['メモ']],              // うるる：「メモ」
    bc: [['BCメモ'], ['最新メモ', 'BC過去メモ']],  // AllAds：「最新メモ」「BC過去メモ」
  },

  PROGRESS_FIRST_DATA_ROW: 2, // 学生進捗管理のデータ開始行
  PROGRESS_NAME_COL: 1,       // A列：対象学生名
  PROGRESS_STATUS_COL: 4,     // D列：選考進捗企業名一覧
  PROGRESS_MEMO_COL: 6,       // F列：回収情報 ← 所感メモの更新分を日付付きで上に追記（消さない）
  CELL_MAX: 45000,            // セルの文字数上限(50,000)に対する安全値

  MEMO_SNIPPET_MAX: 500,      // 一覧タブに載せる最新メモの最大文字数
  TIMEZONE: 'Asia/Tokyo',
};

// ============================================================
// メニュー用・初回セットアップ
// ============================================================

/** 初回だけ実行：必要なタブを作り、毎朝7時の自動実行を登録する */
function setup() {
  const ss = SpreadsheetApp.openById(CONFIG.CD_SHEET_ID);

  let list = ss.getSheetByName(CONFIG.LIST_TAB);
  if (!list) {
    list = ss.insertSheet(CONFIG.LIST_TAB);
    list.getRange(1, 1, 1, 4).setValues([['企業名（空欄なら実行時に自動入力）', '個社シートURL', '最終取得結果', '最終取得日時']])
      .setFontWeight('bold').setBackground('#d9ead3');
    list.setFrozenRows(1);
    list.setColumnWidth(1, 220);
    list.setColumnWidth(2, 420);
    list.setColumnWidth(3, 260);
    list.setColumnWidth(4, 140);
  }
  protectSheet_(list, '個社シート一覧はスクリプト管理者のみ編集できます');

  getOrCreateDetailSheet_(ss);
  const state = getOrCreateStateSheet_(ss);
  state.hideSheet();
  protectSheet_(state, 'スクリプトの内部記録用です');

  // 自動実行トリガー（重複登録しない）
  const exists = ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'syncAll');
  if (!exists) {
    ScriptApp.newTrigger('syncAll').timeBased().everyDays(1).atHour(7).inTimezone(CONFIG.TIMEZONE).create();
  }
  Logger.log('セットアップ完了。「個社シート一覧」タブにURLを貼ってから syncAll を実行してください。');
}

// ============================================================
// メイン処理
// ============================================================
function syncAll() {
  const ss = SpreadsheetApp.openById(CONFIG.CD_SHEET_ID);
  const now = new Date();
  const listSheet = ss.getSheetByName(CONFIG.LIST_TAB);
  if (!listSheet) throw new Error('「' + CONFIG.LIST_TAB + '」タブがありません。先に setup を実行してください。');

  const listValues = listSheet.getLastRow() >= 2
    ? listSheet.getRange(2, 1, listSheet.getLastRow() - 1, 2).getValues()
    : [];

  // ---- 1. 個社シートの読み取り ----
  const companies = [];
  const results = [];
  const nameCol = listValues.map(r => [r[0]]); // A列：空欄なら社名を自動で書き込む
  listValues.forEach(([nameCell, url], idx) => {
    url = String(url || '').trim();
    if (!url) { results.push(['', '']); return; }
    try {
      const src = SpreadsheetApp.openByUrl(url);
      const companyName = String(nameCell || '').trim() || companyNameFromTitle(src.getName());
      nameCol[idx] = [companyName];
      // 「⭐【選考管理】イベント接触学生」のように前後に文字が付いていても拾う
      const sheet = src.getSheetByName(CONFIG.SOURCE_TAB)
        || src.getSheets().find(sh => sh.getName().indexOf(CONFIG.SOURCE_TAB) !== -1);
      if (!sheet) {
        // イベント未出展（スカウト・個別送客のみ）の会社は対象外としてスキップ
        results.push(['対象外：イベント接触学生タブなし', now]);
        return;
      }
      const values = sheet.getDataRange().getDisplayValues();
      const parsed = parseSourceValues(values);
      companies.push({ companyName, rows: parsed.rows });
      results.push([
        'OK：' + parsed.rows.length + '名' + (parsed.missing.length ? '（見出しなし：' + parsed.missing.join('・') + '）' : ''),
        now,
      ]);
    } catch (e) {
      results.push(['エラー：' + e.message, now]);
    }
  });
  if (results.length) listSheet.getRange(2, 3, results.length, 2).setValues(results);
  if (nameCol.length) listSheet.getRange(2, 1, nameCol.length, 1).setValues(nameCol);

  const otherCompanyNames = companies.map(c => c.companyName);

  // ---- 2. 選考フェーズ欄の変更履歴を更新 ----
  const stateSheet = getOrCreateStateSheet_(ss);
  const state = readState_(stateSheet);
  const today = Utilities.formatDate(now, CONFIG.TIMEZONE, 'yyyy/MM/dd');

  // ---- 3. 学生×企業ごとに判定 ----
  const details = [];
  companies.forEach(({ companyName, rows }) => {
    const others = otherCompanyNames.filter(n => n !== companyName);
    rows.forEach(r => {
      const key = companyName + '|' + r.name;
      const prev = state[key];
      let xSince;
      if (!prev) xSince = r.phase ? '追跡開始前' : '';
      else if (prev.x !== r.phase) xSince = r.phase ? today : '';
      else xSince = prev.since;
      const prevMemo = prev ? prev.memo : '';
      state[key] = { x: r.phase, since: xSince, memo: prevMemo };

      const judged = judgeStatus({
        phase: r.phase,
        xSince: xSince,
        memo: r.memo,
        bc: r.bc,
        otherCompanyNames: others,
        today: now,
      });
      if (!judged) return; // フェーズもメモの手がかりもない学生は載せない

      // 所感メモが前回から変わっていれば、増えた部分を「追記分」として持つ
      const memoAdded = r.memo && r.memo !== prevMemo ? memoAddition(prevMemo, r.memo) : '';
      state[key].memo = r.memo || prevMemo; // 学生進捗管理に載せた学生だけ記録を進める

      details.push({ student: r.name, company: companyName, judged, phase: r.phase, xSince, memo: r.memo, bc: r.bc, memoAdded });
    });
  });

  // ---- 4. 書き込み（シートへの書き込みが成功してから記録を保存する） ----
  const prevStudents = readPrevDetailStudents_(ss); // 前回、自動反映の対象だった学生
  writeDetail_(ss, details, now);
  writeProgress_(ss, details, today, prevStudents);
  writeState_(stateSheet, state);
}

/**
 * 所感メモの「前回から増えた部分」を返す。
 * 個社シートのメモは新しい記録を上に足していく書き方なので、
 * 新しいメモの末尾が前回のメモと一致していれば、上に足された部分だけを返す。
 * 途中が書き換えられていた場合は、新しいメモ全文を返す。
 */
function memoAddition(prevMemo, newMemo) {
  const prev = String(prevMemo || '').trim();
  const next = String(newMemo || '').trim();
  if (!prev) return next;
  if (next.length > prev.length && next.slice(-prev.length) === prev) {
    return next.slice(0, next.length - prev.length).trim();
  }
  return next;
}

// ============================================================
// 個社シートの解析（純粋関数：テスト対象）
// ============================================================

/** 2次元配列から見出し行を探し、学生ごとの行を返す */
function parseSourceValues(values) {
  const H = CONFIG.HEADERS;
  let headerRow = -1;
  const cols = {}; // key -> 列番号の配列
  for (let i = 0; i < Math.min(values.length, CONFIG.HEADER_SEARCH_ROWS); i++) {
    const normalized = values[i].map(normHeader);
    const find = alts => {
      for (const group of alts) {
        const idx = group.map(h => normalized.indexOf(normHeader(h))).filter(x => x !== -1);
        if (idx.length) return idx;
      }
      return [];
    };
    if (find(H.phase).length && find(H.last).length) {
      headerRow = i;
      Object.keys(H).forEach(k => { cols[k] = find(H[k]); });
      break;
    }
  }
  if (headerRow === -1) throw new Error('見出し行（「苗字」「選考フェーズ」）が見つかりません');

  const missing = Object.keys(H).filter(k => !cols[k].length).map(k => H[k][0][0]);
  const get = (row, k) => cols[k]
    .map(c => String(row[c] == null ? '' : row[c]).trim())
    .filter(v => v)
    .join('\n\n');

  const byName = {};
  for (let i = headerRow + 1; i < values.length; i++) {
    const row = values[i];
    const name = normName(get(row, 'last') + get(row, 'first'));
    if (!name) continue;
    const rec = { name, phase: get(row, 'phase'), memo: get(row, 'memo'), bc: get(row, 'bc') };
    // 同じ企業内で同じ学生が重複している場合は、情報量が多い方を採用
    const prev = byName[name];
    if (!prev || infoSize(rec) > infoSize(prev)) byName[name] = rec;
  }
  return { rows: Object.keys(byName).map(k => byName[k]), missing };
}

function infoSize(r) { return (r.phase ? 10000 : 0) + r.memo.length + r.bc.length; }

function normHeader(s) { return String(s == null ? '' : s).replace(/\s/g, ''); }

/** 名前の空白（半角・全角・タブ）を除去して照合用にそろえる */
function normName(s) { return String(s == null ? '' : s).replace(/[\s　]/g, ''); }

/** 「【フェンリル様×Beyond Cafe】28卒_学生管理シート」→「フェンリル」 */
function companyNameFromTitle(title) {
  const m = String(title).match(/【(.+?)(?:様)?\s*[×xX]/);
  return m ? m[1].trim() : String(title);
}

// ============================================================
// フェーズ判定（純粋関数：テスト対象）
// ============================================================

// 進捗の段階（数字が大きいほど先に進んでいる）
const STAGES = [
  { rank: 10, label: '面談', re: /カジュアル面談|面談/ },
  { rank: 20, label: '説明会', re: /説明会/ },
  { rank: 30, label: '1次選考', re: /(?:1|１|一)次(?!確認)/ },
  { rank: 40, label: '責任者面接', re: /責任者面接|部長面接|部門面接|人事面接/ },
  { rank: 50, label: '2次選考', re: /(?:2|２|二)次(?!確認)/ },
  { rank: 60, label: '3次選考', re: /(?:3|３|三)次(?!確認)/ },
  { rank: 70, label: '役員面接', re: /役員面接/ },
  { rank: 80, label: '最終面接', re: /最終/ },
  { rank: 90, label: '内定', re: /内々?定/ },
  { rank: 95, label: '内定承諾', re: /内定承諾|承諾済|承諾(?:し|され)た/ },
];
const NEGATIVES = [
  { label: '辞退', re: /辞退/ },
  { label: 'お見送り', re: /お見送り|見送り|不合格|落選|リリース/ },
];

/** 1つの文章からフェーズを推定する。手がかりがなければ null */
function classifyText(text, otherCompanyNames) {
  if (!text) return null;
  const names = (otherCompanyNames || []).filter(n => n);
  const lines = [];    // 段階の判定に使う行
  const negLines = []; // 辞退・お見送りの判定に使う行
  let inOtherCompany = false;
  String(text).split(/\r?\n/).forEach(l => {
    if (!l.trim()) { inOtherCompany = false; return; } // 空行で「他社の話」終了
    const hasOther = names.some(n => l.indexOf(n) !== -1);
    if (hasOther) {
      // 「三幸学園」だけの行は見出し扱い：次の空行までは他社の話
      if (names.some(n => l.trim() === n)) inOtherCompany = true;
      return; // 他社名を含む行は判定に使わない
    }
    if (inOtherCompany) return;
    // 他社の内定・選考の話（「東京海上日動システムズより内々定」など）
    if (/他社|より内々?定|から内々?定/.test(l)) return;
    // 仮定の話（「内定をいただけた場合」など）
    if (/場合|もし/.test(l)) return;
    negLines.push(l);
    // 段階の判定では、実現していない話・希望・未実施の話も除く
    //   「今月最終は難しい」「最終面接まで行きたい」「最終まで狙っている」「面談組めていない」
    if (/難しい|厳しい|未定|なさそう|たい|狙|目指|ていない|ておらず|できず|不参加|欠席/.test(l)) return;
    lines.push(l);
  });
  if (!negLines.length) return null;

  const negBody = negLines.join('\n');
  const neg = NEGATIVES.find(n => n.re.test(negBody));
  if (neg) return { rank: -1, label: neg.label };

  const body = lines.join('\n');
  let best = null;
  STAGES.forEach(s => {
    if (!s.re.test(body)) return;
    if (!best || s.rank > best.rank) best = s;
  });
  if (!best) return null;

  // その段階が書かれた直後の言い回しから「予定／通過」を付ける（例：「2次12/8で予定」）
  const line = lines.find(l => best.re.test(l)) || '';
  const after = line.slice(line.search(best.re), line.search(best.re) + 14);
  let label = best.label;
  if (best.rank < 90) {
    if (/合格|通過/.test(after)) label += '通過';
    else if (/予定|待ち|セット|調整/.test(after)) label += '予定';
    else if (/促し|案内/.test(line)) label += '案内中';
  }
  return { rank: best.rank, label };
}

// 行頭の日付：「11/26」「11/26日」「11月12日」「↓11月12日最新情報」「2026/10/20」
const DATE_AT_LINE_START = /^\s*[↓→・]?\s*(?:(\d{4})[\/年])?(\d{1,2})[\/月](\d{1,2})日?/;

/**
 * メモの一番上（＝一番新しい記録）のまとまりを取り出す。
 * 2つ目の「行頭が日付の行」の手前までを最新ブロックとみなす。
 */
function latestBlock(memo, today) {
  const lines = String(memo || '').split(/\r?\n/);
  let firstDateIdx = -1;
  let date = null;
  let end = lines.length;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(DATE_AT_LINE_START);
    if (!m) continue;
    if (firstDateIdx === -1) {
      firstDateIdx = i;
      date = toDate_(m, today);
    } else {
      end = i;
      break;
    }
  }
  const text = lines.slice(0, end).join('\n').trim();
  return { text, date };
}

function toDate_(m, today) {
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  let year = m[1] ? Number(m[1]) : today.getFullYear();
  let d = new Date(year, month - 1, day);
  // 年の記載がなく、今日より4か月以上先なら前年の記録とみなす
  if (!m[1] && d.getTime() - today.getTime() > 120 * 86400000) d = new Date(year - 1, month - 1, day);
  return d;
}

function parseYmd_(s) {
  const m = String(s || '').match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
}

function md_(d) { return d ? (d.getMonth() + 1) + '/' + d.getDate() : ''; }

/**
 * 選考フェーズ欄（X）とメモから、表示するフェーズを決める。
 *
 * ルール：
 *  - BCメモ・所感メモそれぞれの最新ブロックからフェーズを推定し、日付が新しい方を採用
 *  - X が空欄 → メモからの推定を表示（「※メモより」）
 *  - X とメモが矛盾しない（同じ段階／欄の方が先に進んでいる）→ X をそのまま表示
 *  - 食い違う場合（片方だけ辞退・お見送り／メモの方が先に進んでいる）：
 *      X の変更を検知した日 ≧ メモの日付 → 先方が後から更新したとみなし X を表示
 *      それ以外 → X を表示しつつ「⚠要確認」を付ける
 */
function judgeStatus(p) {
  const x = String(p.phase || '').trim();
  const cands = [
    Object.assign({ src: 'BCメモ' }, latestBlock(p.bc, p.today)),
    Object.assign({ src: '所感メモ' }, latestBlock(p.memo, p.today)),
  ].map(c => Object.assign(c, { cls: classifyText(c.text, p.otherCompanyNames) }));

  // 日付が新しい順（日付なしは後ろ）。手がかりのあるものを優先
  cands.sort((a, b) => (b.date ? b.date.getTime() : -Infinity) - (a.date ? a.date.getTime() : -Infinity));
  const inferred = cands.find(c => c.cls) || null;

  if (!x && !inferred) return null;

  if (!inferred) return { display: x, verdict: '欄の記載', inferred: null };

  const memoLabel = inferred.cls.label;
  const memoWhen = inferred.date ? md_(inferred.date) : '日付なし';

  if (!x) {
    return { display: memoLabel + '※メモより(' + memoWhen + ')', verdict: 'メモから推定', inferred };
  }

  const xCls = classifyText(x, []);
  const m = inferred.cls;
  let conflict;
  if (!xCls) {
    // 「意向確認中」など段階を表さない記入：メモで1次面接以上 or 辞退・お見送りが出ていれば確認対象
    conflict = m.rank >= 30 || m.rank === -1;
  } else if ((xCls.rank === -1) !== (m.rank === -1)) {
    conflict = true; // 片方だけ辞退・お見送り
  } else if (xCls.rank === -1) {
    conflict = false; // どちらも辞退・お見送り系
  } else {
    conflict = m.rank > xCls.rank; // メモの方が先に進んでいる＝欄が古い可能性（欄の方が先なら先方更新とみなす）
  }
  if (!conflict) return { display: x, verdict: '欄の記載（メモと矛盾なし）', inferred };

  // メモに日付がない場合は、いつの記録か分からないので欄の記載を優先する
  if (!inferred.date) return { display: x, verdict: '欄の記載（メモは日付なしのため参考）', inferred };

  const xSinceDate = parseYmd_(p.xSince);
  if (xSinceDate && inferred.date && xSinceDate.getTime() >= inferred.date.getTime()) {
    return { display: x, verdict: '先方が' + md_(xSinceDate) + 'に欄を更新（メモより新しい）', inferred };
  }
  return {
    display: x + ' ⚠要確認：' + inferred.src + '(' + memoWhen + ')では「' + memoLabel + '」',
    verdict: '食い違い',
    inferred,
  };
}

// ============================================================
// 書き込み
// ============================================================

function writeDetail_(ss, details, now) {
  const sheet = getOrCreateDetailSheet_(ss);
  const header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  if (sheet.getLastRow() > 1) sheet.getRange(2, 1, sheet.getLastRow() - 1, header.length).clearContent();

  const snip = s => (s.length > CONFIG.MEMO_SNIPPET_MAX ? s.slice(0, CONFIG.MEMO_SNIPPET_MAX) + '…' : s);
  const rows = details
    .slice()
    .sort((a, b) => a.student.localeCompare(b.student, 'ja') || a.company.localeCompare(b.company, 'ja'))
    .map(d => [
      d.student,
      d.company,
      d.judged.display,
      d.judged.verdict,
      d.phase,
      d.xSince,
      d.judged.inferred ? d.judged.inferred.cls.label : '',
      d.judged.inferred ? d.judged.inferred.src + ' ' + (d.judged.inferred.date ? md_(d.judged.inferred.date) : '日付なし') : '',
      snip(latestBlock(d.bc, now).text),
      snip(latestBlock(d.memo, now).text),
      now,
    ]);
  if (rows.length) sheet.getRange(2, 1, rows.length, rows[0].length).setValues(rows);
}

function writeProgress_(ss, details, today, prevStudents) {
  const sheet = ss.getSheetByName(CONFIG.PROGRESS_TAB);
  if (!sheet) throw new Error('「' + CONFIG.PROGRESS_TAB + '」タブがありません');

  backupProgressOnce_(ss, sheet);

  // 学生ごとに「・企業名（フェーズ）」をまとめる（進んでいる企業を上に）
  const byStudent = {};
  details.forEach(d => {
    (byStudent[d.student] = byStudent[d.student] || []).push(d);
  });
  const rankOf = d => {
    const c = classifyText(d.phase, []) || (d.judged.inferred && d.judged.inferred.cls);
    return c ? c.rank : 0;
  };
  // 辞退・お見送りが確定している企業はD列に出さない（⚠要確認は進んでいる可能性があるので出す）
  const isClosed = d => {
    if (d.judged.verdict === '食い違い') return false;
    const c = d.phase ? classifyText(d.phase, []) : (d.judged.inferred && d.judged.inferred.cls);
    return !!c && c.rank === -1;
  };
  const textOf = name => {
    const open = byStudent[name].filter(d => !isClosed(d));
    if (!open.length) return '進行中の選考なし';
    return open
      .slice()
      .sort((a, b) => rankOf(b) - rankOf(a))
      .map(d => '・' + d.company + '（' + d.judged.display + '）')
      .join('\n');
  };
  // F列：所感メモが変わった企業だけ「■日付 更新【企業名】」を付けて、既存の記録の上に追記する（消さない）
  const memoEntriesOf = name => byStudent[name]
    .slice()
    .sort((a, b) => rankOf(b) - rankOf(a))
    .filter(d => d.memoAdded)
    .map(d => '■' + today + ' 更新【' + d.company + '】\n' + d.memoAdded)
    .join('\n\n');
  const prependMemo = (name, current) => {
    const add = memoEntriesOf(name);
    if (!add) return null; // 変更なし → F列は触らない
    const merged = current ? add + '\n\n' + current : add;
    if (merged.length <= CONFIG.CELL_MAX) return merged;
    // セルの文字数上限を超える場合のみ、一番古い（下の）部分を切る
    return merged.slice(0, CONFIG.CELL_MAX) + '\n…（文字数上限のため古い記録を省略。全履歴はバックアップタブ・個社シート参照）';
  };

  const first = CONFIG.PROGRESS_FIRST_DATA_ROW;
  const last = sheet.getLastRow();
  const names = last >= first
    ? sheet.getRange(first, CONFIG.PROGRESS_NAME_COL, last - first + 1, 1).getDisplayValues().map(r => normName(r[0]))
    : [];

  const done = {};
  names.forEach((n, i) => {
    if (!n) return;
    if (!byStudent[n]) {
      // 前回は自動反映していたが、今回は対象外になった学生 → D列だけ空にする（F列の記録は残す）
      if (prevStudents && prevStudents[n]) sheet.getRange(first + i, CONFIG.PROGRESS_STATUS_COL).clearContent();
      return;
    }
    sheet.getRange(first + i, CONFIG.PROGRESS_STATUS_COL).setValue(textOf(n));
    const memoCell = sheet.getRange(first + i, CONFIG.PROGRESS_MEMO_COL);
    const merged = prependMemo(n, String(memoCell.getValue() || ''));
    if (merged !== null) memoCell.setValue(merged);
    done[n] = true;
  });

  // まだ載っていない学生は一番下に追加（既存行の並びは変えない＝E〜H列の手入力がずれない）
  const toAdd = Object.keys(byStudent).filter(n => !done[n]).sort((a, b) => a.localeCompare(b, 'ja'));
  if (toAdd.length) {
    // A列の最終記入行の次から追加
    let appendRow = first;
    for (let i = names.length - 1; i >= 0; i--) { if (names[i]) { appendRow = first + i + 1; break; } }
    const width = Math.max(CONFIG.PROGRESS_STATUS_COL, CONFIG.PROGRESS_MEMO_COL);
    const block = toAdd.map(n => {
      const row = new Array(width).fill('');
      row[CONFIG.PROGRESS_NAME_COL - 1] = n;
      row[CONFIG.PROGRESS_STATUS_COL - 1] = textOf(n);
      row[CONFIG.PROGRESS_MEMO_COL - 1] = prependMemo(n, '') || '';
      return row;
    });
    // 追加先に何か書かれていないか確認してから書く
    const target = sheet.getRange(appendRow, 1, block.length, width);
    const occupied = target.getDisplayValues().some(r => r.some(v => v !== ''));
    if (occupied) throw new Error('学生進捗管理の' + appendRow + '行目以降に記入があるため追加を中止しました');
    target.setValues(block);
  }
}

/** 初回実行時に、上書き前の学生進捗管理をタブごと複製しておく */
function backupProgressOnce_(ss, sheet) {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('progressBackedUp')) return;
  const copy = sheet.copyTo(ss);
  copy.setName(CONFIG.PROGRESS_TAB + '_自動反映前バックアップ');
  props.setProperty('progressBackedUp', '1');
}

// ============================================================
// 補助
// ============================================================

function readPrevDetailStudents_(ss) {
  const sheet = ss.getSheetByName(CONFIG.DETAIL_TAB);
  const set = {};
  if (!sheet || sheet.getLastRow() < 2) return set;
  sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getDisplayValues().forEach(r => { if (r[0]) set[normName(r[0])] = true; });
  return set;
}

function getOrCreateDetailSheet_(ss) {
  let sheet = ss.getSheetByName(CONFIG.DETAIL_TAB);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.DETAIL_TAB);
    const header = ['学生名', '企業名', '表示フェーズ', '判定', '選考フェーズ欄（先方記入）', '欄の変更検知日',
      'メモからの推定', '推定の根拠', '最新BCメモ', '最新所感メモ', '更新日時'];
    sheet.getRange(1, 1, 1, header.length).setValues([header]).setFontWeight('bold').setBackground('#cfe2f3');
    sheet.setFrozenRows(1);
    sheet.setColumnWidths(9, 2, 360);
    sheet.getRange('I:J').setWrap(true);
    protectSheet_(sheet, '自動反映タブのため編集できません（毎朝上書きされます）');
  }
  return sheet;
}

function getOrCreateStateSheet_(ss) {
  let sheet = ss.getSheetByName(CONFIG.STATE_TAB);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.STATE_TAB);
    sheet.getRange(1, 1, 1, 4).setValues([['企業|学生', '選考フェーズ欄の値', 'この値になった日', '前回の所感メモ']]);
  }
  return sheet;
}

function readState_(sheet) {
  const state = {};
  if (sheet.getLastRow() < 2) return state;
  sheet.getRange(2, 1, sheet.getLastRow() - 1, 4).getDisplayValues().forEach(([k, x, since, memo]) => {
    if (k) state[k] = { x, since, memo: memo || '' };
  });
  return state;
}

function writeState_(sheet, state) {
  if (sheet.getLastRow() > 1) sheet.getRange(2, 1, sheet.getLastRow() - 1, 4).clearContent();
  const rows = Object.keys(state).map(k => [k, state[k].x, state[k].since, state[k].memo || '']);
  if (rows.length) {
    const range = sheet.getRange(2, 1, rows.length, 4);
    range.setNumberFormat('@'); // 日付が自動変換されないよう文字列で保存
    range.setValues(rows);
  }
}

function protectSheet_(sheet, description) {
  const p = sheet.protect().setDescription(description);
  const me = Session.getEffectiveUser();
  p.addEditor(me);
  p.removeEditors(p.getEditors().filter(e => e.getEmail() !== me.getEmail()));
  if (p.canDomainEdit()) p.setDomainEdit(false);
}

// Node でのテスト用（GAS では無視される）
if (typeof module !== 'undefined') {
  module.exports = { memoAddition, parseSourceValues, classifyText, latestBlock, judgeStatus, companyNameFromTitle, normName, CONFIG };
}
