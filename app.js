// 교실 학습 앱 모음 소개 (온보딩 3장 + 아래 다이얼)
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const slides = $("slides");
  const pages = [...slides.children];
  const dial = $("dial");
  let page = 0;
  // 구글 사이트 도구·앱스 스크립트처럼 다른 페이지 안(틀)에 들어가 있으면 앱은 새 탭으로 열어요
  let FRAMED = false;
  try { FRAMED = self !== top; } catch (e) { FRAMED = true; }

  /* ── 단계 점 ── */
  pages.forEach((_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("role", "tab");
    b.setAttribute("aria-label", (i + 1) + "번째 화면");
    b.addEventListener("click", () => goTo(i));
    $("dots").appendChild(b);
  });

  function goTo(i) {
    slides.scrollTo({ left: i * slides.clientWidth, behavior: reduce ? "auto" : "smooth" });
    setPage(i);
  }
  function setPage(i) {
    if (i === page && $("dots").children[i].getAttribute("aria-selected") === "true") return;
    page = i;
    [...$("dots").children].forEach((b, k) => b.setAttribute("aria-selected", String(k === i)));
    pages.forEach((p, k) => p.setAttribute("aria-hidden", String(k !== i)));
    const last = i === pages.length - 1;
    $("foot").classList.toggle("gone", last);
    pages[pages.length - 1].classList.toggle("show", last);
    openDial(last);
    // 주소 끝에 #apps를 붙여 두면, 앱에 갔다가 '뒤로'로 돌아와도 이 화면이 바로 나와요
    try { history.replaceState(null, "", last ? "#apps" : location.pathname + location.search); } catch (e) {}
    if (last) { nudge(); fitTalks(); }
  }
  /* 말풍선이 다이얼에 가리면 그 말풍선은 숨겨요 (반쯤 잘려 보이지 않게) */
  function fitTalks() {
    const box = $("talks").getBoundingClientRect();
    [...$("talks").children].forEach((t) => {
      t.classList.remove("no-room");
      if (t.getBoundingClientRect().bottom > box.bottom - 6) t.classList.add("no-room");
    });
  }
  let scrollTimer;
  slides.addEventListener("scroll", () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => setPage(Math.round(slides.scrollLeft / slides.clientWidth)), 60);
  });
  $("nextBtn").addEventListener("click", () => goTo(Math.min(page + 1, pages.length - 1)));
  $("skipBtn").addEventListener("click", () => goTo(pages.length - 1));
  addEventListener("keydown", (e) => {
    if (e.target.closest && e.target.closest(".dial, .viewer")) return;
    if (e.key === "ArrowRight") goTo(Math.min(page + 1, pages.length - 1));
    if (e.key === "ArrowLeft") goTo(Math.max(page - 1, 0));
  });
  addEventListener("resize", () => { slides.scrollLeft = page * slides.clientWidth; layout(); fitTalks(); });

  /* ── 3번 화면 말풍선 (누르면 그 앱으로) ── */
  const TALKS = [
    ["유럽 탐방", "사회 시간, 유럽 여행 떠나기"],
    ["체육시간", "비 오는 날 교실에서 체육"],
    ["로봇 코비의 탈출 공장", "짝꿍과 말로 푸는 코딩 방탈출"],
    ["레이싱퀴즈", "단원 끝, 퀴즈 경주로 복습"],
  ];
  TALKS.forEach(([name, text]) => {
    const app = APPS.find((a) => a.name === name);
    if (!app) return;
    const a = document.createElement("a");
    a.className = "talk";
    a.href = app.path;
    if (FRAMED) { a.target = "_blank"; a.rel = "noopener"; }
    const img = document.createElement("img");
    img.src = app.icon; img.alt = "";
    a.append(img, document.createTextNode(text));
    $("talks").appendChild(a);
  });

  /* ── 다이얼 ── */
  const STEP = 360 / APPS.length;
  const items = APPS.map((app) => {
    const a = document.createElement("a");
    a.className = "app";
    a.href = app.path;
    if (FRAMED) { a.target = "_blank"; a.rel = "noopener"; }
    a.setAttribute("aria-label", app.name + " (" + app.subject + ")");
    a.innerHTML = '<span class="pic"><img alt="" draggable="false"></span><span class="nm"></span>';
    a.querySelector("img").src = app.icon;
    a.querySelector(".nm").textContent = app.short;
    $("ring").appendChild(a);
    return a;
  });
  let rot = 0, target = 0, anim = null, topIdx = -1;

  const norm = (d) => { d = ((d % 360) + 360) % 360; return d > 180 ? d - 360 : d; };

  function layout() {
    const W = dial.clientWidth, H = dial.clientHeight;
    const cx = W / 2, cy = H - 61;
    const capH = $("nowApp").offsetHeight || 54;              // 설명 상자 높이
    const R = Math.max(110, Math.min(W / 2 - 46, 170, H - 61 - 34 - capH - 16)); // 상자와 맨 위 아이콘 사이를 띄워요
    let best = 999, bestI = 0;
    items.forEach((el, i) => {
      const a = norm(i * STEP + rot);
      const rad = a * Math.PI / 180;
      const x = cx + R * Math.sin(rad), y = cy - R * Math.cos(rad);
      el.style.transform = "translate(" + (x - 44) + "px," + (y - 32) + "px)";
      const vis = Math.abs(a) <= 85;
      el.style.opacity = vis ? String(Math.max(.3, 1 - Math.max(0, Math.abs(a) - 50) / 40)) : "0"; // 양 끝은 흐리게: 더 있다는 표시
      el.classList.toggle("side", Math.abs(a) > 55);
      el.style.pointerEvents = vis ? "" : "none";
      el.tabIndex = dial.classList.contains("open") ? 0 : -1;
      if (Math.abs(a) < best) { best = Math.abs(a); bestI = i; }
    });
    if (bestI !== topIdx) {
      topIdx = bestI;
      items.forEach((el, i) => el.classList.toggle("top", i === bestI));
      const app = APPS[bestI];
      $("nowApp").innerHTML = "";
      const b = document.createElement("b"); b.textContent = app.name;
      const i = document.createElement("i"); i.textContent = " · " + app.subject;
      const c = document.createElement("span"); c.className = "cnt"; c.textContent = (bestI + 1) + " / " + APPS.length;
      const d = document.createElement("span"); d.className = "d"; d.textContent = app.desc;
      $("nowApp").append(b, i, c, document.createElement("br"), d);
    }
  }

  function animateTo(t) {
    target = t;
    if (reduce) { rot = target; layout(); return; }
    if (anim) return;
    (function step() {
      rot += (target - rot) * 0.18;
      if (Math.abs(target - rot) < 0.2) { rot = target; anim = null; layout(); return; }
      layout();
      anim = requestAnimationFrame(step);
    })();
  }
  const snap = () => animateTo(Math.round(rot / STEP) * STEP);
  function bringToTop(i) { // 가장 가까운 쪽으로 돌려서 i번 앱을 맨 위로
    const want = -i * STEP;
    animateTo(rot + norm(want - rot));
  }

  $("turnL").addEventListener("click", () => animateTo(Math.round(target / STEP) * STEP + STEP)); // 왼쪽 앱이 위로
  $("turnR").addEventListener("click", () => animateTo(Math.round(target / STEP) * STEP - STEP)); // 오른쪽 앱이 위로
  items.forEach((el, i) => el.addEventListener("focus", () => bringToTop(i)));
  dial.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const next = (topIdx + (e.key === "ArrowRight" ? -1 : 1) + items.length) % items.length;
      items[next].focus();
    }
  });

  /* 손가락·마우스로 돌리기: 조금이라도 끌면 클릭(이동)은 막아요 */
  let down = null, dragged = false;
  dial.addEventListener("pointerdown", (e) => {
    if (!dial.classList.contains("open") || e.target.closest(".hub, .turn")) return;
    down = { x: e.clientX, rot: rot };
    dragged = false;
  });
  addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - down.x;
    if (Math.abs(dx) > 8) dragged = true;
    if (dragged) {
      if (anim) { cancelAnimationFrame(anim); anim = null; }
      rot = target = down.rot + dx * 0.45;
      layout();
    }
  });
  addEventListener("pointerup", () => { if (down) { down = null; if (dragged) snap(); } });
  addEventListener("pointercancel", () => { if (down) { down = null; snap(); } });
  dial.addEventListener("click", (e) => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
  dial.addEventListener("wheel", (e) => {
    if (!dial.classList.contains("open")) return;
    e.preventDefault();
    animateTo(Math.round(target / STEP) * STEP + (e.deltaY + e.deltaX > 0 ? STEP : -STEP));
  }, { passive: false });
  dial.addEventListener("dragstart", (e) => e.preventDefault());

  /* 가운데 동그라미: 닫혀 있으면 다이얼 열기, 열려 있으면 문의하기 */
  $("hub").addEventListener("click", () => {
    if (!dial.classList.contains("open")) goTo(pages.length - 1);
    else openAsk();
  });
  function openDial(open) {
    dial.classList.toggle("open", open);
    dial.classList.toggle("closed", !open);
    $("hubLabel").textContent = open ? "문의하기" : "앱 보기";
    $("hub").setAttribute("aria-label", open ? "문의하기 창 열기" : "앱 다이얼 열기");
    layout();
  }

  /* ── 문의하기 창 ── */
  const sheet = $("askSheet");
  FAQ.forEach(([q, a]) => {
    const d = document.createElement("details");
    const sm = document.createElement("summary"); sm.textContent = q;
    const p = document.createElement("p"); p.textContent = a;
    d.append(sm, p);
    $("faq").appendChild(d);
  });
  /* 문의 칸: 앱스 스크립트 웹 앱(CONTACT_URL)으로 보내요 */
  const form = $("askForm"), msg = $("askMsg"), send = $("askSend");
  if (!CONTACT_URL) $("askBox").hidden = true;
  $("askOpen").addEventListener("click", () => {
    form.hidden = false;
    $("askOpen").hidden = true;
    $("askOpen").setAttribute("aria-expanded", "true");
    form.elements.name.focus();
  });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = form.elements;
    if (!f.name.value.trim() || !f.message.value.trim()) {
      msg.className = "ask-msg bad";
      msg.textContent = "이름과 문의 내용을 적어 주세요.";
      (f.name.value.trim() ? f.message : f.name).focus();
      return;
    }
    send.disabled = true; send.textContent = "보내는 중…";
    msg.className = "ask-msg"; msg.textContent = "";
    try {
      const res = await fetch(CONTACT_URL, { method: "POST", body: new URLSearchParams(new FormData(form)) });
      const out = await res.json();
      if (!out.ok) throw new Error(out.reason || "fail");
      form.reset();
      msg.className = "ask-msg good";
      msg.textContent = "잘 받았어요. 고맙습니다! 연락처를 남기셨다면 답장을 드릴게요.";
    } catch (err) {
      msg.className = "ask-msg bad";
      msg.textContent = "보내지 못했어요. 인터넷 연결을 확인하고 잠시 뒤 다시 눌러 주세요.";
    } finally {
      send.disabled = false; send.textContent = "보내기";
    }
  });
  function openAsk() {
    if (sheet.showModal) sheet.showModal(); else sheet.setAttribute("open", "");
  }
  $("askClose").addEventListener("click", () => sheet.close());
  sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); }); // 바깥을 누르면 닫기

  /* 다이얼을 처음 보여 줄 때 한 칸쯤 살짝 돌았다 돌아와서, 돌릴 수 있다는 걸 알려 줘요 */
  let nudged = false;
  function nudge() {
    if (nudged || reduce) return;
    nudged = true;
    setTimeout(() => {
      if (down || Math.abs(target - Math.round(target / STEP) * STEP) > .1) return;
      const home = target;
      animateTo(home - STEP * 0.6);
      setTimeout(() => animateTo(home), 650);
    }, 700);
  }

  /* ── 앱 보기 창 ──
     앱을 누르면 이 페이지 위에 앱을 띄워요. 위쪽 '소개로 돌아가기'나 휴대폰의 뒤로 가기로 돌아와요.
     (구글 사이트 도구처럼 다른 페이지 안에 들어가 있을 때는 지금처럼 새 탭으로 열어요) */
  const viewer = $("viewer");
  let frame = null, viewerPushed = false;
  function openViewer(app, url) {
    $("viewerName").textContent = app ? app.name : "";
    $("viewerOpen").href = url;
    // 앱을 열 때마다 새 틀을 만들고, 닫을 때 틀째 없애요 (앱 안에서 이동한 기록도 같이 지워져요)
    frame = document.createElement("iframe");
    frame.title = (app ? app.name : "앱") + " 화면";
    frame.allow = "camera; microphone; fullscreen; autoplay; clipboard-write; screen-wake-lock";
    frame.allowFullscreen = true;
    frame.src = url;
    viewer.appendChild(frame);
    viewer.hidden = false;
    document.body.classList.add("viewing");
    try { history.pushState({ viewer: 1 }, ""); viewerPushed = true; } catch (e) { viewerPushed = false; }
    $("viewerBack").focus();
  }
  function closeViewer() {
    if (frame) { frame.remove(); frame = null; } // 카메라·소리도 함께 꺼져요
    if (viewer.hidden) return;
    viewer.hidden = true;
    document.body.classList.remove("viewing");
    layout();
  }
  $("viewerBack").addEventListener("click", () => {
    const pushed = viewerPushed;
    viewerPushed = false;
    closeViewer();
    if (pushed) history.back(); // 열 때 넣어 둔 기록 한 칸을 빼요
  });
  addEventListener("popstate", () => { viewerPushed = false; closeViewer(); });
  $("viewerOpen").addEventListener("click", () => setTimeout(() => $("viewerBack").click(), 0));
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a.app, a.talk");
    if (!a || FRAMED || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const app = APPS.find((x) => a.href === new URL(x.path, location.href).href);
    openViewer(app, a.href);
  });

  const startAtApps = location.hash === "#apps";
  if (startAtApps) {
    nudged = true; // 돌아온 경우에는 흔들지 않아요
    slides.style.scrollBehavior = "auto";
    requestAnimationFrame(() => { slides.scrollLeft = (pages.length - 1) * slides.clientWidth; });
    setPage(pages.length - 1);
  } else {
    setPage(0);
  }
  layout();
  // 뒤로 가기로 저장된 화면 그대로 돌아올 때도 다이얼 자리를 다시 맞춰요
  addEventListener("pageshow", (e) => { if (e.persisted) layout(); });

  // 서비스 워커는 이 페이지(index.html)만 맡아요. 사이트 전체(/)를 맡으면 class-quiz 앱들과 겹쳐요.
  if ("serviceWorker" in navigator && !window.ONE_FILE) {
    addEventListener("load", () => navigator.serviceWorker.register("sw.js", { scope: "./index.html" }).catch(() => {}));
  }
})();
