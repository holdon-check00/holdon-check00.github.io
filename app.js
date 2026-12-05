// HoldOn 쉬운 화면. 서버 없이(폰에 올린 정적 파일만으로) 동작한다. 판정은 easy.js, 단어 목록은 signs.json.
const $ = id => document.getElementById(id);
const answers = {};
let S = null;
function el(tag, text, cls) { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }
function only(id) { for (const c of ["home", "ask", "result", "sent"]) $(c).classList.toggle("hide", c !== id); window.scrollTo(0, 0); }
function showResult(r) {
  $("verdict").replaceChildren(el("div", r.title, r.level));
  $("reasons").replaceChildren(...r.reasons.map(t => el("li", t)));
  $("advice").textContent = r.advice; $("extra").classList.add("hide"); only("result");
}
function check() {
  try { $("msg").textContent = ""; showResult(checkText(S, $("text").value)); } catch (e) { $("msg").textContent = e.message; }
}
function makeQuestions() {
  for (const [key, text] of Object.entries(S.questions)) {
    const row = el("div", null, "q"), yes = el("button", "예"), no = el("button", "아니요");
    yes.onclick = () => { answers[key] = true; yes.className = "yes"; no.className = ""; };
    no.onclick = () => { answers[key] = false; no.className = "no"; yes.className = ""; };
    const btns = el("span"); btns.append(yes, no); row.append(el("span", text), btns); $("qs").append(row);
  }
}
async function readPhoto(file) {
  // 사진은 폰 밖으로 보내지 않는다. 글자 읽기 프로그램(Tesseract)이 폰 브라우저 안에서 돈다.
  $("msg").textContent = "사진 글자를 읽는 중이에요. 잠시만 기다려 주세요...";
  let worker;
  try {
    worker = await Tesseract.createWorker("kor", 1, {workerPath: "ocr/worker.min.js", corePath: "ocr/", langPath: "ocr/", gzip: true});
    const {data} = await worker.recognize(file);
    $("text").value = data.text.trim();
    if (!$("text").value) { $("msg").textContent = "글자를 찾지 못했어요. 문자 화면을 다시 찍거나 글자를 직접 붙여 넣어 주세요."; return; }
    check();
  } catch (e) {
    $("msg").textContent = "사진을 읽지 못했어요. 문자를 복사해 붙여 넣어 주세요.";
  } finally {
    if (worker) await worker.terminate();
    $("photo").value = "";
  }
}
function say(text) { $("extra").textContent = text; $("extra").classList.remove("hide"); }
async function init() {
  S = await (await fetch("signs.json")).json();
  makeQuestions();
  $("steps").replaceChildren(...S.already_sent.steps.map(t => el("li", t)));
  $("caution").textContent = S.already_sent.caution;
  $("checkBtn").onclick = check;
  $("photoBtn").onclick = () => $("photo").click();
  $("photo").onchange = () => $("photo").files[0] && readPhoto($("photo").files[0]);
  $("askBtn").onclick = () => only("ask");
  $("answerBtn").onclick = () => showResult(checkAnswers(S, answers));
  $("sentBtn").onclick = () => only("sent");
  $("familyBtn").onclick = () => say("이 화면을 가족에게 보여 주거나, 가족에게 전화해 \"이런 연락이 왔는데 괜찮아?\"라고 물어보세요. 연락 온 번호로 다시 걸지 마세요.");
  $("callBtn").onclick = () => say("112에 전화해 \"이런 연락을 받았어요\"라고 말하세요. 이미 돈을 보냈다면 '이미 돈을 보냈어요' 안내를 따라 주세요.");
  document.querySelectorAll(".back").forEach(b => b.onclick = () => only("home"));
  fetch("api/state").then(r => r.ok && $("detail").classList.remove("hide")).catch(() => {});  // PC에서만 보호자용 링크
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
}
init();
