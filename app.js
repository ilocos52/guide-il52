(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const DAYMS = 86400000;
  const parse = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

  /* ---------- routing ---------- */
  const TABS = ["home", "schedule", "churches", "guide", "talk", "worship"];
  function route() {
    let t = (location.hash || "#home").slice(1);
    if (!TABS.includes(t)) t = "home";
    TABS.forEach(n => { $("#v-" + n).hidden = n !== t; });
    $$("#tabbar a").forEach(a => a.classList.toggle("on", a.dataset.t === t));
    document.title = (t === "home" ? "" : $("#v-" + t).dataset.title + " · ") + "제52차 미션트립 · 일로코스";
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);

  /* ---------- home ---------- */
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const start = parse(TRIP.start), end = parse(TRIP.end);
  const diff = Math.round((start - today) / DAYMS);

  $("#dday").innerHTML =
    diff > 0 ? `출발까지 <b>D-${diff}</b>` :
    today <= end ? `선교 <b>${Math.round((today - start) / DAYMS) + 1}일차</b> 진행 중` :
    `함께해 주셔서 <b>감사합니다</b>`;

  function nowCard() {
    const el = $("#nowCard");
    const cur = DAYS.find(d => d.d === ymd(today));
    if (cur) {
      el.innerHTML = `<div class="k">오늘 · ${cur.n} ${cur.w}</div><h3>${esc(cur.title)}</h3><p>${esc(cur.sub)}</p><a href="#schedule">오늘 일정 보기</a>`;
    } else if (diff > 0) {
      const f = DAYS[0];
      el.innerHTML = `<div class="k">첫째 날 · ${f.n} ${f.w}</div><h3>${esc(f.items[0].p)}</h3><p>${f.items[0].t} 출발 · ${esc(f.items[0].m)}</p><a href="#schedule">전체 일정 보기</a>`;
    } else {
      el.innerHTML = `<div class="k">52nd Ilocos</div><h3>수고 많으셨습니다</h3><p>다음 여정도 함께 기도해요.</p><a href="#churches">교회 소식 보기</a>`;
    }
  }
  nowCard();

  $("#team").innerHTML = TEAM.map(([k, e]) => `<div class="mem"><b>${k}</b><span>${e}</span></div>`).join("");
  $("#teamCount").textContent = TEAM.length + "명";

  /* ---------- schedule ---------- */
  const ICON = { fly: "i-plane", church: "i-church", beach: "i-pin", stay: "i-bed", meet: "i-info", move: "i-pin", shop: "i-pin", meal: "i-pin" };
  let dayIdx = Math.max(0, DAYS.findIndex(d => d.d === ymd(today)));
  const dayTabs = $("#dayTabs");
  dayTabs.innerHTML = DAYS.map((d, i) =>
    `<button class="dt${d.d === ymd(today) ? " today" : ""}" role="tab" data-i="${i}"><small>${d.w}</small><b>${d.n.split(".")[1]}</b></button>`).join("");
  dayTabs.addEventListener("click", e => { const b = e.target.closest(".dt"); if (b) { dayIdx = +b.dataset.i; renderDay(); } });

  function renderDay() {
    const d = DAYS[dayIdx];
    $$(".dt", dayTabs).forEach((b, i) => b.classList.toggle("on", i === dayIdx));
    $$(".dt", dayTabs)[dayIdx].scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
    const badges = [];
    if (d.lunch) badges.push(`<span class="bd">점심 · ${esc(d.lunch)}</span>`);
    if (d.dinner) badges.push(`<span class="bd">저녁 · ${esc(d.dinner)}</span>`);
    if (d.swim) badges.push(`<span class="bd sw">수영 가능</span>`);
    $("#dayBody").innerHTML = `
      <div class="dayhead"><h2>${d.n} ${d.w} · ${esc(d.title)}</h2><p>${esc(d.sub)}</p></div>
      ${badges.length ? `<div class="badges">${badges.join("")}</div>` : ""}
      <ol class="tl">${d.items.map(it => `
        <li class="ev ${it.k}"><div class="dot"><svg><use href="#${ICON[it.k] || "i-pin"}"/></svg></div>
        <div class="bx"><div class="tm">${esc(it.t)}</div><div class="pl">${esc(it.p)}</div>${it.m ? `<div class="mv">${esc(it.m)}</div>` : ""}</div></li>`).join("")}
      </ol>`;
  }
  renderDay();
  $("#rulesSched").innerHTML = SCHED_RULES.map(r => `<li>${esc(r)}</li>`).join("");

  /* ---------- churches ---------- */
  $("#churchList").innerHTML = CHURCHES.map(c => `
    <article class="card ch" id="ch-${c.id}">
      <div class="ch-ph">${c.imgs.map(s => `<button class="zoomable" data-src="${s}"><img src="${s}" alt="${esc(c.name)} 사진" loading="lazy"></button>`).join("")}</div>
      <div class="ch-b">
        <span class="tagp">${esc(c.tag)}</span>
        <h3>${esc(c.name)}</h3><div class="en">${esc(c.en)}</div>
        <p class="lead2">${esc(c.lead)}</p>
        ${c.body.map(p => `<p>${esc(p)}</p>`).join("")}
        ${c.cap ? `<p class="cap">${esc(c.cap)}</p>` : ""}
      </div>
    </article>`).join("") +
    `<h2 class="sec">그 밖의 방문지</h2><div class="stops">${OTHER_STOPS.map(([a, b]) => `<div class="stop"><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join("")}</div>`;

  /* ---------- guide ---------- */
  $("#guideList").innerHTML = GUIDE.map(g => {
    let inner = "";
    if (g.facts) inner = `<dl style="margin:0">${g.facts.map(([k, v]) => `<div class="fact"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
    else if (g.rules) inner = `<ul class="checks">${SCHED_RULES.map(r => `<li>${esc(r)}</li>`).join("")}</ul>`;
    else inner = g.html;
    return `<details class="acc" ${g.open ? "open" : ""}><summary><svg><use href="#${g.icon}"/></svg>${esc(g.title)}</summary><div class="in">${inner}</div></details>`;
  }).join("");

  /* ---------- talk ---------- */
  let cat = "전체";
  const cats = ["전체", ...PHRASES.map(p => p.cat)];
  $("#phraseCats").innerHTML = cats.map(c => `<button class="chip${c === cat ? " on" : ""}" data-c="${c}">${c}</button>`).join("");
  $("#phraseCats").addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    cat = b.dataset.c; $$(".chip").forEach(x => x.classList.toggle("on", x === b)); renderPhrases();
  });
  $("#q").addEventListener("input", renderPhrases);
  function renderPhrases() {
    const q = $("#q").value.trim().toLowerCase();
    let html = "", n = 0;
    PHRASES.forEach(g => {
      if (cat !== "전체" && g.cat !== cat) return;
      const rows = g.list.filter(([k, t]) => !q || k.toLowerCase().includes(q) || t.toLowerCase().includes(q));
      if (!rows.length) return;
      n += rows.length;
      html += `<div class="grp">${esc(g.cat)}</div>` + rows.map(([k, t]) =>
        `<button class="ph" data-copy="${esc(t)}"><span class="ko">${esc(k)}</span><span class="tl2">${esc(t)}</span></button>`).join("");
    });
    $("#phraseList").innerHTML = html;
    $("#phraseEmpty").hidden = n > 0;
  }
  $("#phraseList").addEventListener("click", e => {
    const b = e.target.closest(".ph"); if (!b) return;
    const t = b.dataset.copy;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("복사됨 · " + t), () => toast(t));
  });
  renderPhrases();

  /* ---------- worship ---------- */
  const isKo = s => /^[가-힣]/.test(s);
  const songsSorted = [...SONGS].sort((a, b) => {
    const ka = isKo(a.t[0]), kb = isKo(b.t[0]);
    if (ka !== kb) return ka ? -1 : 1;           // 한글 제목 먼저, 영문 제목은 뒤에
    return a.t[0].localeCompare(b.t[0], ka ? "ko" : "en");
  });
  $("#wSongs").innerHTML = `<article class="prayer"><h3>${esc(PRAYER.t)}</h3>${PRAYER.lines.map(l => `<p>${esc(l)}</p>`).join("")}</article>` + songsSorted.map((s, i) => `
    <button class="song" data-song="${i}"><div class="no">${i + 1}</div>
    <div class="ti"><b>${esc(s.t[0])}</b>${s.t.length > 1 ? `<span>${esc(s.t.slice(1).join(" · "))}</span>` : ""}</div>${s.imgs ? `<span class="sc">${s.imgs.length}장</span>` : s.score ? `<span class="sc">악보</span>` : ""}</button>`).join("");
  const imgList = a => a.map(v => `<button class="imgcard" data-src="${v.img}"><img src="${v.img}" alt="${esc(v.t || v.alt || "")}" loading="lazy">${v.t ? `<figcaption>${esc(v.t)}<span>${v.d || ""}</span></figcaption>` : ""}</button>`).join("");
  $("#wVerses").innerHTML = `<p class="note">누르면 크게 볼 수 있어요.</p>` + imgList(VERSES);
  $("#wTips").innerHTML = `<p class="note">여행 중 알아두면 좋은 상식 모음입니다.</p>` + imgList(TIPS);
  $("#seg").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    $$("#seg button").forEach(x => x.classList.toggle("on", x === b));
    $("#wSongs").hidden = b.dataset.p !== "songs";
    $("#wVerses").hidden = b.dataset.p !== "verses";
    $("#wTips").hidden = b.dataset.p !== "tips";
  });

  /* ---------- lightbox (여러 장은 슬라이드) ---------- */
  const lb = $("#lb"), lbsc = $("#lbsc"), lbimg = $("#lbimg"), lbn = $("#lbn"), lbp = $("#lbp"), lbnx = $("#lbnx");
  let slides = [], si = 0;
  function show() {
    lbimg.src = slides[si]; lbsc.classList.remove("zoom"); lbsc.scrollTo(0, 0);
    const m = slides.length > 1;
    lbn.hidden = lbp.hidden = lbnx.hidden = $("#lbt").hidden = !m;
    lbn.textContent = (si + 1) + " / " + slides.length;
    lbp.disabled = si === 0; lbnx.disabled = si === slides.length - 1;
  }
  function openLb(list, i = 0) { slides = list; si = i; show(); lb.hidden = false; document.body.style.overflow = "hidden"; }
  function closeLb() { lb.hidden = true; document.body.style.overflow = ""; }
  function go(d) { const n = si + d; if (n >= 0 && n < slides.length) { si = n; show(); } }
  document.addEventListener("click", e => {
    const sg = e.target.closest("[data-song]");
    if (sg) { const s = songsSorted[+sg.dataset.song]; openLb(s.imgs || [s.img]); return; }
    const z = e.target.closest("[data-src]");
    if (z) openLb([z.dataset.src]);
  });
  $("#lbx").addEventListener("click", closeLb);
  lbp.addEventListener("click", () => go(-1));
  lbnx.addEventListener("click", () => go(1));
  let tx = null, ty = null, top0 = false;
  lbsc.addEventListener("touchstart", e => {
    if (e.touches.length !== 1) { tx = ty = null; return; }
    tx = e.touches[0].clientX; ty = e.touches[0].clientY; top0 = lbsc.scrollTop <= 0;
  }, { passive: true });
  lbsc.addEventListener("touchend", e => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = ty = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);      // 좌우 밀기: 이전/다음 장
    else if (dy > 90 && top0 && dy > Math.abs(dx) * 1.5) closeLb();                      // 맨 위에서 아래로 밀기: 닫기
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeLb();
    if (!lb.hidden && e.key === "ArrowRight") go(1);
    if (!lb.hidden && e.key === "ArrowLeft") go(-1);
  });

  /* ---------- toast ---------- */
  let tt;
  function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 1600); }

  route();

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
