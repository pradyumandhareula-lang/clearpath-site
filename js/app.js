/* Clearpath Accounting Solutions - app.js. Designed and engineered by PradyuLabs. */
(function () {
  "use strict";
  var C = window.CP || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var inr = function (n) { return "\u20B9" + Math.round(n).toLocaleString("en-IN"); };
  var wa = function (t) { return "https://wa.me/" + C.WHATSAPP + "?text=" + encodeURIComponent(t); };

  /* ---- analytics + usage tracking (GA4 and Google Sheet, both optional) ---- */
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  if (C.GA4_ID) {
    var s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + C.GA4_ID; document.head.appendChild(s);
    gtag("js", new Date()); gtag("config", C.GA4_ID);
  }

  /* Microsoft Clarity: heatmaps and recordings, with all forms and inputs masked */
  if (C.CLARITY_ID) {
    try {
      var mk = document.querySelectorAll("form, input, textarea, select");
      for (var mi = 0; mi < mk.length; mi++) mk[mi].setAttribute("data-clarity-mask", "True");
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
        y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
      })(window, document, "clarity", "script", C.CLARITY_ID);
    } catch (e) {}
  }
  var USED = {};
  function track(name, data) {
    if (/^tool_|^ai_notice/.test(name)) USED[name.replace(/^tool_/, "")] = 1;
    try { gtag("event", name, data || {}); } catch (e) {}
    if (C.SHEET_WEBHOOK) {
      try {
        var body = JSON.stringify({ type: "event", event: name, page: location.pathname, data: data || {}, time: new Date().toISOString() });
        if (navigator.sendBeacon) navigator.sendBeacon(C.SHEET_WEBHOOK, new Blob([body], { type: "text/plain" }));
      } catch (e) {}
    }
  }
  track("page_view_cp", { title: document.title });

  /* ---- Google Business Profile links (set once in config.js) ---- */
  $$("a[data-gbp]").forEach(function (a) { if (C.GBP_URL) a.href = C.GBP_URL; });
  $$("a[data-review]").forEach(function (a) { if (C.REVIEW_URL) a.href = C.REVIEW_URL; else if (C.GBP_URL) a.href = C.GBP_URL; });
  $$("a[data-wa]").forEach(function (a) { a.href = wa(a.getAttribute("data-wa") || "Hello, I would like to talk about accounting services."); a.addEventListener("click", function () { track("whatsapp_click", { from: a.getAttribute("data-where") || "" }); }); });
  $$("a[data-tel]").forEach(function (a) { a.href = "tel:+" + C.WHATSAPP; });

  /* ---- scroll-driven full-screen backgrounds ---- */
  var bg = $("#bg"), list = ((document.body.getAttribute("data-bgs")) || "").split(",").filter(Boolean), slides = $$("#bg .slide");
  list.forEach(function (n, idx) {
    if (idx === 0 && slides.length) return;
    var d = document.createElement("div"); d.className = "slide" + (n === "banner" || n === "brand" ? " poster" : "");
    var bl = document.createElement("div"); bl.className = "bl"; bl.style.backgroundImage = "url(images/bg-" + n + ".webp)"; d.appendChild(bl);
    var im = new Image(); im.alt = ""; im.decoding = "async"; im.loading = "lazy"; im.src = "images/bg-" + n + ".webp"; im.width = 1600; im.height = 900; d.appendChild(im); bg.appendChild(d); slides.push(d);
  });
  slides.forEach(function (d) { var im = d.querySelector("img"); if (im) d.style.setProperty("--u", "url(" + im.src + ")"); });
  var cur = -1;
  function show(i) { if (!slides.length || i === cur) return; i = Math.max(0, Math.min(slides.length - 1, i)); slides.forEach(function (s, k) { s.classList.toggle("on", k === i); }); cur = i; document.body.classList.toggle("bn", slides[i].classList.contains("poster")); $$(".dots i").forEach(function (d, k) { d.classList.toggle("on", k === i); }); }
  show(0);
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) show(+e.target.getAttribute("data-s")); }); }, { threshold: 0.45 });
    $$("[data-s]").forEach(function (s) { io.observe(s); });
    var rv = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); rv.unobserve(e.target); } }); }, { threshold: 0.08 });
    $$(".rv").forEach(function (e) { rv.observe(e); });
  } else { $$(".rv").forEach(function (e) { e.classList.add("in"); }); }


  /* ---- cinematic reel on the home page ---- */
  var reel = $("#reel");
  if (reel) {
    var chaps = $$("#reel .chap"), rd = $$("#reel .rdots i");
    var pl1 = $("#reel .pl1"), pl2 = $("#reel .pl2");
    var placePoster = function () {
      var vw = window.innerWidth, vh = window.innerHeight, por = vh > vw, s = por ? Math.min(vw / 1920, vh / 1080) : Math.max(vw / 1920, vh / 1080);
      var ox = (vw - 1920 * s) / 2, oy = (vh - 1080 * s) / 2;
      [[pl1, 550, 331], [pl2, 90, 431]].forEach(function (a) { if (!a[0]) return; var st = a[0].style; st.left = (ox + a[1] * s) + "px"; st.top = (oy + 720 * s) + "px"; st.width = (a[2] * s) + "px"; st.height = (80 * s) + "px"; });
    };
    var tick = function () {
      var r = reel.getBoundingClientRect(), span = r.height - window.innerHeight;
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      if (r.bottom <= window.innerHeight * 0.9) { show(6); return; }
      var p = Math.max(0, Math.min(1, -r.top / span)), n = chaps.length, i = Math.min(n - 1, Math.floor(p * n));
      chaps.forEach(function (c, k) { c.classList.toggle("on", k === i); });
      show(i); placePoster(); rd.forEach(function (d, k) { d.classList.toggle("on", k === i); });
    };
    window.addEventListener("scroll", tick, { passive: true }); window.addEventListener("resize", tick); tick();
  }
  /* ---- AI assistant (Gemini) ---- */
  var chat = $("#chat"), msgs = $("#msgs");
  var history = [];
  function add(t, who) { var d = document.createElement("div"); d.className = "m " + who; d.textContent = t; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d; }
  function toggle(open) { if (!chat) return; chat.classList.toggle("open", open); var b = $("#chatBtn"); if (b) b.setAttribute("aria-expanded", open ? "true" : "false"); if (open) { track("ai_chat_open"); if (!msgs.children.length) add("Hello! I am the Clearpath assistant. Ask me about bookkeeping, GST, income tax, TDS or monthly reports.", "bot"); var i = $("#cin"); if (i) i.focus(); } }
  /* AI calls go to Clearpath's private server (Google Apps Script). The Gemini key never reaches the browser. */
  async function gen(mode, contents) {
    var url = C.SHEET_WEBHOOK; if (!url) throw new Error("noserver");
    var r = await fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ type: "ai", mode: mode, contents: contents }) });
    var j = await r.json(); if (!j || !j.ok || !j.text) throw new Error((j && j.error) || "bad");
    return j.text;
  }
  async function ask(q) {
    add(q, "me"); track("ai_chat_question", { q: q.slice(0, 80) });
    var wait = add("Thinking...", "bot");
    history.push({ role: "user", parts: [{ text: q }] });
    try {
      var t = await gen("chat", history.slice(-10));
      history.push({ role: "model", parts: [{ text: t }] }); wait.textContent = t;
    } catch (e) { wait.textContent = "Sorry, I could not answer just now. Please message us on WhatsApp +91 98190 32846."; }
    msgs.scrollTop = msgs.scrollHeight;
  }
  /* AI notice explainer */
  var nx = $("#nxBtn");
  if (nx) nx.addEventListener("click", async function () {
    var box = $("#nxIn"), out = $("#nxOut"), txt = box.value.trim();
    if (txt.length < 30) { out.textContent = "Please paste at least a few lines of the letter or message."; return; }
    out.textContent = "Reading..."; nx.disabled = true; track("ai_notice_explainer");
    try {
      out.textContent = await gen("notice", [{ role: "user", parts: [{ text: txt.slice(0, 4000) }] }]);
    } catch (e) { out.textContent = "Sorry, the assistant is not available right now. Please message us on WhatsApp +91 98190 32846 and we will explain it."; }
    nx.disabled = false;
  });
  if (chat) {
    $("#chatBtn").addEventListener("click", function () { toggle(!chat.classList.contains("open")); });
    $("#chatClose").addEventListener("click", function () { toggle(false); });
    $("#chatForm").addEventListener("submit", function (e) { e.preventDefault(); var i = $("#cin"), q = i.value.trim(); if (q) { i.value = ""; ask(q); } });
    $$("#sugs button").forEach(function (b) { b.addEventListener("click", function () { ask(b.textContent); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") toggle(false); });
  }

  /* ---- skeuomorphic GST calculator ---- */
  var calc = $("#calc");
  if (calc) {
    var entry = "", rate = 18, mode = "add";
    var disp = $("#cDisp"), cNet = $("#cNet"), cGst = $("#cGst"), cTot = $("#cTot"), cMode = $("#cMode");
    var upd = function () {
      var v = parseFloat(entry) || 0, net, gst, tot;
      if (mode === "add") { net = v; gst = v * rate / 100; tot = net + gst; } else { tot = v; net = v / (1 + rate / 100); gst = tot - net; }
      disp.textContent = entry === "" ? "0" : entry; cNet.textContent = inr(net); cGst.textContent = inr(gst); cTot.textContent = inr(tot);
      cMode.textContent = (mode === "add" ? "ADD GST" : "REMOVE GST") + " @ " + rate + "%";
      $$("[data-rate]", calc).forEach(function (k) { k.classList.toggle("on", +k.getAttribute("data-rate") === rate); });
      $$("[data-mode]", calc).forEach(function (k) { k.classList.toggle("on", k.getAttribute("data-mode") === mode); });
    };
    calc.addEventListener("click", function (e) {
      var k = e.target.closest("button"); if (!k) return; var d = k.getAttribute("data-k");
      if (d !== null) { if (d === "C") entry = ""; else if (d === "B") entry = entry.slice(0, -1); else if (d === ".") { if (entry.indexOf(".") < 0) entry = (entry || "0") + "."; } else if (entry.length < 12) entry += d; }
      if (k.hasAttribute("data-rate")) rate = +k.getAttribute("data-rate");
      if (k.hasAttribute("data-mode")) mode = k.getAttribute("data-mode");
      upd(); track("tool_gst_calculator");
    });
    upd();
  }

  /* ---- neumorphic EMI calculator ---- */
  var emi = $("#emi");
  if (emi) {
    var a = $("#eAmt"), r = $("#eRate"), t = $("#eYrs");
    var calcE = function () {
      var P = +a.value, R = +r.value / 12 / 100, N = +t.value * 12, m = R === 0 ? P / N : P * R * Math.pow(1 + R, N) / (Math.pow(1 + R, N) - 1);
      $("#eAmtV").textContent = inr(P); $("#eRateV").textContent = (+r.value).toFixed(1) + "%"; $("#eYrsV").textContent = t.value + (+t.value === 1 ? " year" : " years");
      $("#eOut").textContent = inr(m); $("#eTot").textContent = inr(m * N); $("#eInt").textContent = inr(m * N - P);
    };
    [a, r, t].forEach(function (x) { x.addEventListener("input", calcE); x.addEventListener("change", function () { track("tool_emi_calculator"); }); }); calcE();
  }

  /* ---- EMI burden check ---- */
  var bI = $("#bInc"), bE = $("#bEmi");
  if (bI && bE) {
    var bu = function () {
      var inc = +bI.value, emi = +bE.value, pct = $("#bPct"), tx = $("#bTxt");
      if (!(inc > 0) || emi < 0 || bE.value === "") { pct.textContent = "\u2013"; tx.textContent = "Enter both amounts to see your result."; return; }
      var r = emi / inc * 100; pct.textContent = r.toFixed(0) + "%";
      tx.textContent = r < 30 ? "This looks manageable. Keep your payments on time and your savings growing." : r < 50 ? "This is getting tight. A written monthly budget can help, and it is wise to avoid new loans." : "This is a heavy share of your income. It may be a good time to talk to an adviser about a repayment plan before payments are missed.";
      track("tool_emi_burden", { band: r < 30 ? "low" : r < 50 ? "medium" : "high" });
    };
    bI.addEventListener("input", bu); bE.addEventListener("input", bu);
  }

  /* ---- document checklists ---- */
  var CL = {
    loan: ["List of every loan and credit card with lender names", "Latest loan and card statements", "Salary slips or income proof for 3 to 6 months", "Bank statements for 6 months", "Any notices, letters or emails from lenders or agents", "Monthly household expenses, roughly"],
    gst: ["PAN of the business or owner", "Aadhaar of the owner or partners", "Business address proof (rent agreement or electricity bill)", "Bank account proof (cancelled cheque or statement)", "Photograph and signature", "Incorporation or partnership documents, if any"],
    itr: ["PAN and Aadhaar", "Form 16 or salary slips, if any", "Bank statements and interest certificates", "Business income and expense records", "Details of investments and deductions", "Previous year return, if available"],
    books: ["Sales and purchase bills or invoices", "Bank statements for the period", "Cash and expense records", "List of what customers owe you and what you owe suppliers", "Loan statements and EMI details", "Stock list at period end, if you hold stock"],
    tds: ["TAN of the business", "List of payments on which tax was deducted", "PAN of each person who was paid", "Challans of tax already paid", "Previous TDS return details"],
    gstr: ["Sales invoices for the month", "Purchase invoices with supplier GSTIN", "Debit and credit notes", "Bank statement for the month", "Previous return filed, for reference"]
  };
  var sel = $("#clSel"), cl = $("#clList");
  if (sel && cl) {
    var drawCL = function () { cl.innerHTML = ""; (CL[sel.value] || []).forEach(function (x) { var li = document.createElement("li"); li.textContent = x; cl.appendChild(li); }); track("tool_checklist", { type: sel.value }); };
    sel.addEventListener("change", drawCL); drawCL();
  }

  /* ---- contact form: logs to Google Sheet (if set) and opens WhatsApp ---- */
  var form = $("#lead");
  if (form) {
    var when = "Any time";
    $$("#times button").forEach(function (b) { b.addEventListener("click", function () { $$("#times button").forEach(function (x) { x.setAttribute("aria-pressed", "false"); }); b.setAttribute("aria-pressed", "true"); when = b.textContent; }); });
    form.addEventListener("submit", function (e) {
      e.preventDefault(); if (form.website && form.website.value) return;
      var n = form.fname.value.trim(), p = form.fphone.value.replace(/\D/g, ""), ok = $("#lmsg");
      if (n.length < 2 || p.length < 10) { ok.textContent = "Please enter your name and a 10-digit phone number."; return; }
      var data = { name: n, phone: p, business: form.fbiz.value, service: form.fserv.value, message: form.fnote.value.trim(), time: when };
      var txt = "Hello Clearpath, I am " + n + ". Business: " + data.business + ". I need help with: " + data.service + ". Best time to call: " + when + ". Phone: " + p + (data.message ? ". Note: " + data.message : "") + ".";
      track("lead_submit", { service: data.service, business: data.business });
      if (C.SHEET_WEBHOOK) { try { fetch(C.SHEET_WEBHOOK, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ type: "lead", data: data, page: location.pathname, time: new Date().toISOString() }) }); } catch (x) {} }
      ok.textContent = "Thank you. Opening WhatsApp so you can send this to us now.";
      window.open(wa(txt), "_blank", "noopener");
    });
  }

  /* ---- social clicks ---- */
  $$("a[data-social]").forEach(function (a) { a.addEventListener("click", function () { track("social_click", { network: a.getAttribute("data-social") }); }); });

  /* ---- tools page: send name + mobile + what they tried ---- */
  var tl = $("#toolLeadForm");
  if (tl) {
    var tx = function (id) { var el = $(id); return el ? el.textContent.trim() : ""; };
    var summary = function () {
      var bits = [];
      if (USED.gst_calculator) bits.push("GST calculator: " + tx("#cMode") + ", amount " + tx("#cDisp") + ", total " + tx("#cTot"));
      if (USED.emi_calculator) bits.push("EMI calculator: loan " + tx("#eAmtV") + ", rate " + tx("#eRateV") + ", tenure " + tx("#eYrsV") + ", EMI " + tx("#eOut"));
      if (USED.emi_burden) bits.push("EMI burden: income " + ($("#bInc") ? $("#bInc").value : "") + ", EMIs " + ($("#bEmi") ? $("#bEmi").value : "") + ", share " + tx("#bPct"));
      if (USED.ai_notice_explainer) bits.push("Used the AI notice explainer");
      if (USED.checklist) bits.push("Checklist: " + ($("#clSel") ? $("#clSel").options[$("#clSel").selectedIndex].text : ""));
      return bits.length ? bits.join(" | ") : "Opened the tools page, no tool used yet";
    };
    var cs = $("#clSel"); if (cs) cs.addEventListener("change", function () { USED.checklist = 1; });
    var nudged = false;
    document.addEventListener("click", function () { if (!nudged && Object.keys(USED).length) { nudged = true; var m0 = $("#tlMsg0"); if (m0) m0.innerHTML = "<b>You just used our tools.</b> " + m0.innerHTML; } }, true);
    tl.addEventListener("submit", function (e) {
      e.preventDefault(); if (tl.website && tl.website.value) return;
      var n = $("#tlName").value.trim(), p = $("#tlPhone").value.replace(/\D/g, "").slice(-10), ok = $("#tlMsg");
      if (n.length < 2 || p.length < 10) { ok.textContent = "Please enter your name and a 10-digit mobile number."; return; }
      if (!$("#tlOk").checked) { ok.textContent = "Please tick the box so we know we may contact you."; return; }
      var sm = summary();
      var data = { name: n, phone: p, business: "Tools visitor", service: "Free tools check", message: sm, time: "Any time" };
      track("tool_lead", { used: Object.keys(USED).join(",") });
      if (C.SHEET_WEBHOOK) {
        try { fetch(C.SHEET_WEBHOOK, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ type: "lead", data: data, page: location.pathname, time: new Date().toISOString() }) }); } catch (x) {}
        ok.textContent = "Thank you, " + n + ". We have your details and a Clearpath accountant will call you.";
        tl.reset();
      } else {
        ok.textContent = "Thank you. Opening WhatsApp so you can send this to us now.";
        window.open(wa("Hello Clearpath, I am " + n + ", mobile " + p + ". I used your free tools. " + sm + ". Please call me."), "_blank", "noopener");
      }
    });
  }
})();

/* two-tone headings: last word(s) in dark gold */
(function(){try{document.querySelectorAll("h1,h2,h3").forEach(function(h){
 if(h.closest(".reel,.brut,.brutbox")||h.querySelector("em,span,a,i,b")||h.classList.contains("vh"))return;
 var t=h.textContent.trim().split(/\s+/); if(t.length<2)return;
 var n=t.length>=5?2:1; var a=t.slice(0,t.length-n).join(" "), b=t.slice(t.length-n).join(" ");
 h.textContent=""; h.appendChild(document.createTextNode(a+" ")); var s=document.createElement("span"); s.className="gw"; s.textContent=b; h.appendChild(s);
});}catch(e){}})();
/* glassmorphism: wrap loose running text in a glass panel */
(function(){try{
  var skip=/\b(gl|lg|panel|bento|cell|neo|calc|brut|quick|reel|faq|card|skplate|trust|grid|tbl|duetbl|stage-photo)\b/;
  document.querySelectorAll('main .wrap, .stage .wrap').forEach(function(w){
    if(w.closest('.reel,.skplate,.gl,.lg,.neo,.calc,.bento')) return;
    var kids=Array.prototype.slice.call(w.children),run=[];
    function flush(){ if(!run.length) return; var d=document.createElement('div'); d.className='gtxt'; run[0].parentNode.insertBefore(d,run[0]); run.forEach(function(n){d.appendChild(n)}); run=[]; }
    kids.forEach(function(k){
      var t=k.tagName, textual=/^(H2|H3|P|UL|OL|SPAN)$/.test(t) && !skip.test(k.className||'') && !k.querySelector('form,input,table,button');
      if(textual && (k.textContent||'').trim().length>0) run.push(k); else flush();
    }); flush();
  });
}catch(e){}})();
