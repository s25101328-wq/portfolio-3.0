/* KC Quinto: personal website */
const EMAIL = "s25101328@stu.edu.tw"; // messages from the contact form are delivered here
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;

/* ---------- Light and dark mode (remembered between pages) ---------- */
const modeBtn = $(".mode");
const syncMode = () => {
  const dark = root.dataset.theme === "dark";
  modeBtn.setAttribute("aria-checked", dark);
};
modeBtn.addEventListener("click", () => {
  const swap = () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("kc-theme", root.dataset.theme); } catch {}
    syncMode();
  };
  if (calm || !document.startViewTransition) return swap();
  const r = modeBtn.getBoundingClientRect();
  root.style.setProperty("--tx", r.left + r.width / 2 + "px");
  root.style.setProperty("--ty", r.top + r.height / 2 + "px");
  root.classList.add("theming");
  document.startViewTransition(swap).finished.finally(() => root.classList.remove("theming"));
});
syncMode();

/* ---------- Autofocus frame: snaps onto whatever the cursor is over ---------- */
if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const af = document.createElement("div");
  af.id = "af";
  af.setAttribute("aria-hidden", "true");
  af.innerHTML = "<i></i><i></i><i></i><i></i>";
  document.body.append(af);
  let target = null;
  const place = () => {
    const r = target.getBoundingClientRect(), p = 7;
    af.style.width = r.width + p * 2 + "px";
    af.style.height = r.height + p * 2 + "px";
    af.style.transform = `translate(${r.left - p}px, ${r.top - p}px)`;
  };
  document.addEventListener("pointerover", (e) => {
    const next = e.target.closest?.("a, button, .screen, .hcard, .framed, .call img, .wins figure img, .field input, .field textarea, .topics label");
    if (next === target) return;
    const wasOff = !target;
    target = next || null;
    af.classList.toggle("on", !!target && !target.closest("dialog"));
    if (!target) return;
    af.classList.toggle("light", !!target.closest(".stage"));
    if (wasOff) { af.classList.add("track"); place(); af.offsetWidth; af.classList.remove("track"); }
    place();
    // hover effects move the element, so settle onto its final position
    const t = target;
    setTimeout(() => t === target && place(), 180);
    setTimeout(() => t === target && place(), 430);
  });
  root.addEventListener("pointerleave", () => { target = null; af.classList.remove("on"); });
  addEventListener("scroll", () => {
    if (!target) return;
    af.classList.add("track"); place();
    requestAnimationFrame(() => af.classList.remove("track"));
  }, { passive: true });
}

/* Button fill grows from where the cursor enters */
document.addEventListener("pointerover", (e) => {
  const b = e.target.closest?.(".btn");
  if (!b || b.contains(e.relatedTarget)) return;
  const r = b.getBoundingClientRect();
  b.style.setProperty("--mx", e.clientX - r.left + "px");
  b.style.setProperty("--my", e.clientY - r.top + "px");
});

$$("[data-top]").forEach((b) => b.addEventListener("click", () => scrollTo({ top: 0 })));

/* ---------- Home: the working camera ---------- */
const cam = $(".cam");
if (cam) {
  const looks = ["Natural", "Cherry", "Party flash", "Mono"];
  const shot = $(".screen .shot"), tray = $(".tray"), flash = $(".flash");
  let look = 0, zoom = 1, taken = 0;
  const d = new Date(), two = (n) => String(n).padStart(2, "0");
  $(".hud .d").textContent = `'${two(d.getFullYear() % 100)} ${two(d.getMonth() + 1)} ${two(d.getDate())}`;
  const draw = () => {
    shot.dataset.look = looks[look];
    shot.style.setProperty("--z", zoom);
    $(".hud .l").textContent = looks[look];
    $(".hud .z").textContent = zoom.toFixed(1) + "x";
    $(".hud .n").textContent = taken ? `${taken} taken` : "";
    $("#zin").disabled = zoom >= 2.4; $("#zout").disabled = zoom <= 1;
  };
  const setZoom = (step) => { zoom = Math.min(2.4, Math.max(1, +(zoom + step).toFixed(1))); draw(); };
  $("#look").addEventListener("click", () => { look = (look + 1) % looks.length; draw(); });
  $("#zin").addEventListener("click", () => setZoom(0.2));
  $("#zout").addEventListener("click", () => setZoom(-0.2));
  $(".shutter").addEventListener("click", () => {
    taken++; draw();
    if (!calm) { flash.classList.remove("go"); flash.offsetWidth; flash.classList.add("go"); }
    $("p", tray)?.remove();
    const max = tray.clientWidth < 460 ? 3 : 4;
    while (tray.children.length >= max) tray.firstElementChild.remove();
    const print = document.createElement("button");
    print.className = "print"; print.type = "button";
    print.setAttribute("aria-label", `Print ${taken}, ${looks[look]}. Show it on the camera screen`);
    print.style.setProperty("--r", (Math.random() * 14 - 7).toFixed(1) + "deg");
    const copy = shot.cloneNode(true);
    $("img", copy).alt = "";
    print.append(copy);
    const saved = [look, zoom];
    print.addEventListener("click", () => { [look, zoom] = saved; draw(); });
    tray.append(print);
  });
  draw();
}

/* ---------- Home: pick a hobby ---------- */
$$(".pick button").forEach((b) => {
  const show = () => {
    if (b.getAttribute("aria-pressed") === "true") return;
    $$(".pick button").forEach((o) => o.setAttribute("aria-pressed", o === b));
    const out = $(".say b");
    out.textContent = b.dataset.say + ".";
    out.classList.remove("swap"); out.offsetWidth; out.classList.add("swap");
  };
  b.addEventListener("click", show);
  b.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && show());
});

/* ---------- About: name characters ---------- */
$$(".glyphs button").forEach((b) => {
  const show = () => {
    $$(".glyphs button").forEach((o) => o.setAttribute("aria-pressed", o === b));
    $(".mean b").textContent = b.dataset.py;
    $(".mean span").textContent = b.dataset.mean;
  };
  b.addEventListener("click", show);
  b.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && show());
});
$("#hear")?.addEventListener("click", () => {
  const note = $("#hearnote"), synth = window.speechSynthesis;
  const voices = synth?.getVoices() || [];
  const voice = voices.find((v) => /zh[-_]TW/i.test(v.lang)) || voices.find((v) => /^(zh[-_]CN|cmn)/i.test(v.lang));
  if (!synth || (voices.length && !voice)) { note.textContent = "This device has no Mandarin voice installed."; return; }
  note.textContent = "";
  const u = new SpeechSynthesisUtterance("柯詩涵");
  u.lang = "zh-TW"; u.rate = 0.75; if (voice) u.voice = voice;
  synth.cancel(); synth.speak(u);
});
window.speechSynthesis?.getVoices(); // some browsers load voices on first request

/* ---------- About: shuffle the hand of hobby cards ---------- */
$("#shuffle")?.addEventListener("click", () => {
  const hand = $(".hand"), cards = $$(".hcard", hand);
  const before = new Map(cards.map((c) => [c, c.offsetLeft]));
  const order = [...cards];
  do {
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
  } while (order.every((c, i) => c === cards[i]));
  order.forEach((c, i) => { hand.append(c); c.style.setProperty("--i", i); });
  if (calm) return;
  order.forEach((c, i) => c.animate(
    [{ transform: `translateX(${before.get(c) - c.offsetLeft}px)` }, { transform: `translateX(0) translateY(-40px)`, offset: 0.7 }, { transform: "none" }],
    { duration: 600, delay: i * 45, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }
  ));
});

/* ---------- Projects ---------- */
$$(".filters button").forEach((b) => b.addEventListener("click", () => {
  $$(".filters button").forEach((o) => o.setAttribute("aria-pressed", o === b));
  $$(".proj").forEach((p) => { p.hidden = b.dataset.f !== "all" && p.dataset.type !== b.dataset.f; });
}));

const flip = $(".flip");
if (flip) {
  const turn = () => {
    const back = flip.getAttribute("aria-pressed") !== "true";
    flip.setAttribute("aria-pressed", back);
    $("#flipbtn").textContent = back ? "See the front" : "See the back";
  };
  flip.addEventListener("click", turn);
  $("#flipbtn").addEventListener("click", turn);
}

const box = $(".box");
if (box) {
  const shots = $$(".zoom");
  let at = 0;
  const show = (i) => {
    at = (i + shots.length) % shots.length;
    const im = $("img", shots[at]);
    $(":scope > img", box).src = im.src;
    $(":scope > img", box).alt = im.alt;
    $(".bar p", box).textContent = shots[at].dataset.name;
  };
  shots.forEach((z, i) => {
    z.addEventListener("click", () => { show(i); box.showModal(); });
    z.addEventListener("pointermove", (e) => {
      const r = z.getBoundingClientRect();
      z.style.setProperty("--ox", ((e.clientX - r.left) / r.width) * 100 + "%");
      z.style.setProperty("--oy", ((e.clientY - r.top) / r.height) * 100 + "%");
    });
  });
  $("#prev").addEventListener("click", () => show(at - 1));
  $("#next").addEventListener("click", () => show(at + 1));
  $("#close").addEventListener("click", () => box.close());
  box.addEventListener("click", (e) => { if (e.target === $(":scope > img", box)) box.close(); });
  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(at - 1);
    if (e.key === "ArrowRight") show(at + 1);
  });
}

/* ---------- Contacts ---------- */
$$(".copy").forEach((b) => b.addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied"; }
  catch { b.textContent = "Can't copy"; }
  setTimeout(() => (b.textContent = "Copy"), 1800);
}));

const form = $("#form");
if (form) {
  form.noValidate = true;
  const f = form.elements, status = $(".status"), send = $("#send");
  const rules = {
    name: (v) => (v ? "" : "Please add your name."),
    email: (v) => (/^\S+@\S+\.\S+$/.test(v) ? "" : "Please add an email address I can reply to."),
    message: (v) => (v.length >= 10 ? "" : "Please write at least 10 characters."),
  };
  const check = (k) => {
    const msg = rules[k](f[k].value.trim());
    $("#" + k + "-err").textContent = msg;
    f[k].setAttribute("aria-invalid", !!msg);
    return !msg;
  };
  Object.keys(rules).forEach((k) => {
    f[k].addEventListener("blur", () => f[k].value && check(k));
    f[k].addEventListener("input", () => f[k].getAttribute("aria-invalid") === "true" && check(k));
  });
  const count = () => ($(".count").textContent = `${f.message.value.length} / ${f.message.maxLength}`);
  f.message.addEventListener("input", count);
  count();

  const mailLink = (data) => {
    const a = document.createElement("a");
    a.href = `mailto:${EMAIL}?subject=${encodeURIComponent(data._subject)}&body=${encodeURIComponent(`${data.message}\n\n${data.name}\n${data.email}`)}`;
    a.textContent = "Send it from your email app instead";
    return a;
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const bad = Object.keys(rules).filter((k) => !check(k));
    if (bad.length) { f[bad[0]].focus(); return; }
    if (f._honey.value) return; // spam bots fill the hidden field
    const data = {
      name: f.name.value.trim(), email: f.email.value.trim(), topic: f.topic.value, message: f.message.value.trim(),
      _subject: `${f.topic.value}: message from ${f.name.value.trim()}`, _template: "table",
    };
    send.disabled = true; send.firstChild.textContent = "Sending… "; status.textContent = "";
    try {
      // the delivery service only accepts messages from a page on a web address
      if (location.protocol === "file:") throw new Error("offline copy");
      const res = await fetch(`https://formsubmit.co/ajax/${EMAIL}`, {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data),
      });
      const out = await res.json();
      if (!res.ok || String(out.success) !== "true") throw new Error(out.message);
      form.reset(); count();
      status.textContent = `Sent. Thank you, ${data.name}! I'll reply to ${data.email}.`;
    } catch (err) {
      console.warn("Contact form:", err.message);
      status.textContent = "Your message couldn't be sent from this page. It's still in the form. ";
      status.append(mailLink(data));
    }
    send.disabled = false; send.firstChild.textContent = "Send message ";
  });
}
