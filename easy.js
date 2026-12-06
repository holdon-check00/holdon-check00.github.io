// HoldOn 쉬운 판정 (폰·PC 화면 공용). 파이썬 easy.py와 같은 규칙: tests/test_easy_js.py가 결과를 대조한다.
function result(S, keys) {
  const level = keys.length >= 2 ? "stop" : keys.length ? "caution" : "none";
  return {level, title: S.levels[level].title, advice: [S.levels[level].advice, ...keys.filter(k => S.signs[k].tip).map(k => S.signs[k].tip).slice(0, 1)].join(" "), reasons: keys.map(k => S.signs[k].reason).slice(0, 3)};
}
function checkText(S, text) {
  if (!text.trim()) throw new Error("문자를 붙여 넣어 주세요");
  const found = [];
  for (const sentence of text.split(/[.!?](?=\s|$)|\n+/)) {
    const skip = S.negation.some(w => sentence.includes(w)) ? S.negatable : [];
    for (const [k, s] of Object.entries(S.signs)) {
      if (!found.includes(k) && !skip.includes(k) && s.words.some(w => sentence.includes(w))) found.push(k);
    }
  }
  return result(S, found);
}
function checkAnswers(S, answers) {
  return result(S, Object.keys(S.questions).filter(k => answers[k] === true));
}
// 카톡 '대화 내보내기' 파일: 한 줄씩 누가·언제·무슨 말인지 나눈다(폰·아이폰·PC 형식).
const KAKAO = [
  /^(.{6,40}?\d{1,2}:\d{2}(?: ?[AP]M)?), (.{1,40}?) : (.*)$/,  // 2026년 12월 5일 오후 9:02, 이름 : 말  /  2026. 12. 5. 오후 9:02, 이름 : 말
  /^\[(.{1,40}?)\] \[((?:오전|오후) \d{1,2}:\d{2})\] (.*)$/,                     // [이름] [오후 9:02] 말 (PC)
];
function parseKakao(text) {
  const msgs = [];
  for (const line of text.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const a = line.match(KAKAO[0]), b = !a && line.match(KAKAO[1]);
    if (a) msgs.push({when: a[1], who: a[2], text: a[3]});
    else if (b) msgs.push({when: b[2], who: b[1], text: b[3]});
    else if (msgs.length && line.trim()) msgs[msgs.length - 1].text += "\n" + line;  // 여러 줄 메시지
  }
  return msgs;
}
// 같은 사람이 이어서 한 말을 묶어 판정하고, 수상한 곳(누가·언제·무슨 말)을 최대 3곳 보여 준다.
function checkChat(S, text) {
  const msgs = parseKakao(text);
  if (!msgs.length) return {...checkText(S, text), spots: []};
  const turns = [];
  for (const m of msgs) {
    const last = turns[turns.length - 1];
    if (last && last.who === m.who) last.text += "\n" + m.text; else turns.push({...m});
  }
  const rank = {stop: 2, caution: 1, none: 0};
  const found = turns.map(t => ({...t, r: checkText(S, t.text)})).filter(t => t.r.level !== "none")
    .sort((x, y) => rank[y.r.level] - rank[x.r.level]);
  const keys = Object.keys(S.signs).filter(k => found.some(t => t.r.reasons.includes(S.signs[k].reason)));
  const top = found.length ? found[0].r.level : "none";
  return {...result(S, top === "stop" ? keys : top === "caution" ? keys.slice(0, 1) : []),
    spots: found.slice(0, 3).map(t => ({who: t.who, when: t.when, text: t.text.slice(0, 60), reasons: t.r.reasons}))};
}
if (typeof module !== "undefined") module.exports = {checkText, checkAnswers, checkChat};
