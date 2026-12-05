// HoldOn 쉬운 판정 (폰·PC 화면 공용). 파이썬 easy.py와 같은 규칙: tests/test_easy_js.py가 결과를 대조한다.
function result(S, keys) {
  const level = keys.length >= 2 ? "stop" : keys.length ? "caution" : "none";
  return {level, title: S.levels[level].title, advice: S.levels[level].advice, reasons: keys.map(k => S.signs[k].reason).slice(0, 3)};
}
function checkText(S, text) {
  if (!text.trim()) throw new Error("문자를 붙여 넣어 주세요");
  const found = [];
  for (const sentence of text.split(/[.!?\n]+/)) {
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
if (typeof module !== "undefined") module.exports = {checkText, checkAnswers};
