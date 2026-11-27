// The Guardian Nymph — comportamento do site
(() => {
  // Repositório público onde ficam as versões (Releases) com o TheGuardianNymph.exe.
  const REPO = "guxzi/the-guardian-nymph-site";
  const ARQUIVO = "TheGuardianNymph.exe";
  const versoes = `https://github.com/${REPO}/releases/latest`;
  const download = `https://github.com/${REPO}/releases/latest/download/${ARQUIVO}`;

  document.querySelectorAll(".js-baixar").forEach(a => (a.href = download));
  document.querySelectorAll(".js-zip, .js-versoes").forEach(a => (a.href = versoes));
  document.querySelectorAll(".js-ano").forEach(s => (s.textContent = new Date().getFullYear()));

  // Versão e tamanho reais da última versão (se a API do GitHub responder).
  fetch(`https://api.github.com/repos/${REPO}/releases/latest`)
    .then(r => (r.ok ? r.json() : null))
    .then(dados => {
      if (!dados) return;
      if (dados.tag_name) document.querySelectorAll(".js-versao").forEach(s => (s.textContent = dados.tag_name));
      const exe = (dados.assets || []).find(a => a.name === ARQUIVO);
      if (exe) {
        const mb = Math.round(exe.size / 1048576);
        document.querySelectorAll(".js-tamanho").forEach(s => (s.textContent = `${mb} MB`));
      }
    })
    .catch(() => {});

  // Fora do Windows, avisa embaixo do botão.
  const ua = navigator.userAgent;
  if (!/Windows/i.test(ua)) {
    document.querySelectorAll(".heroi-nota").forEach(p => {
      p.innerHTML += /Android|iPhone|iPad/i.test(ua)
        ? "<br>Está no celular? O jogo é para computador com Windows — mande o link para você mesmo."
        : "<br>O jogo roda só no Windows de 64 bits.";
    });
  }

  // ---------- navegação ----------
  const nav = document.querySelector(".nav");
  const botao = document.querySelector(".nav-botao");
  const links = document.querySelector(".nav-links");
  const aoRolar = () => nav.classList.toggle("rolou", window.scrollY > 30);
  window.addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();
  botao.addEventListener("click", () => {
    const aberto = links.classList.toggle("aberto");
    botao.setAttribute("aria-expanded", aberto);
  });
  links.addEventListener("click", e => {
    if (e.target.tagName === "A") { links.classList.remove("aberto"); botao.setAttribute("aria-expanded", "false"); }
  });

  // ---------- revelar ao rolar ----------
  const obs = new IntersectionObserver(entradas => {
    entradas.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visivel"); obs.unobserve(e.target); } });
  }, { threshold: 0.15 });
  document.querySelectorAll(".revelar").forEach(el => obs.observe(el));

  // ---------- céu estrelado do herói ----------
  const canvas = document.querySelector(".estrelas");
  const ctx = canvas.getContext("2d");
  const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let estrelas = [], w = 0, h = 0, dpr = 1;
  function montar() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round((w * h) / 5200);
    estrelas = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h * 0.85,
      r: Math.random() * 1.3 + 0.3, f: Math.random() * Math.PI * 2, v: 0.6 + Math.random() * 1.6,
      ouro: Math.random() < 0.15
    }));
  }
  function desenhar(t) {
    ctx.clearRect(0, 0, w, h);
    for (const s of estrelas) {
      const a = calma ? 0.8 : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(s.f + t * 0.001 * s.v));
      ctx.globalAlpha = a * (1 - s.y / h * 0.7);
      ctx.fillStyle = s.ouro ? "#f6dd9c" : "#ffffff";
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (!calma) requestAnimationFrame(desenhar);
  }
  montar();
  requestAnimationFrame(desenhar);
  let tempoResize;
  window.addEventListener("resize", () => { clearTimeout(tempoResize); tempoResize = setTimeout(montar, 150); });

  // ---------- pó de fada atrás do mouse (só no herói) ----------
  const heroi = document.querySelector(".heroi");
  let ultimo = 0;
  if (!calma && matchMedia("(pointer: fine)").matches) {
    heroi.addEventListener("mousemove", e => {
      const agora = performance.now();
      if (agora - ultimo < 28) return;
      ultimo = agora;
      const f = document.createElement("span");
      f.className = "faisca";
      f.style.left = e.clientX - 3 + "px";
      f.style.top = e.clientY - 3 + "px";
      f.style.setProperty("--dx", (Math.random() - 0.5) * 40 + "px");
      f.style.setProperty("--dy", 14 + Math.random() * 30 + "px");
      document.body.appendChild(f);
      setTimeout(() => f.remove(), 900);
    });
  }

  // ---------- galeria ----------
  const fotos = [...document.querySelectorAll(".foto")];
  const lb = document.querySelector(".lightbox");
  const lbImg = lb.querySelector("img");
  const lbLeg = lb.querySelector("figcaption");
  let atual = 0, antesDoLb = null;
  function abrir(i) {
    atual = (i + fotos.length) % fotos.length;
    const f = fotos[atual];
    lbImg.src = f.querySelector("img").src;
    lbImg.alt = f.dataset.legenda || "";
    lbLeg.textContent = f.dataset.legenda || "";
    if (lb.hidden) { antesDoLb = document.activeElement; lb.hidden = false; document.body.style.overflow = "hidden"; lb.querySelector(".lb-fechar").focus(); }
  }
  function fechar() { lb.hidden = true; document.body.style.overflow = ""; if (antesDoLb) antesDoLb.focus(); }
  fotos.forEach((f, i) => f.addEventListener("click", () => abrir(i)));
  lb.querySelector(".lb-fechar").addEventListener("click", fechar);
  lb.querySelector(".lb-anterior").addEventListener("click", () => abrir(atual - 1));
  lb.querySelector(".lb-proxima").addEventListener("click", () => abrir(atual + 1));
  lb.addEventListener("click", e => { if (e.target === lb) fechar(); });
  document.addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") fechar();
    if (e.key === "ArrowLeft") abrir(atual - 1);
    if (e.key === "ArrowRight") abrir(atual + 1);
  });
  let toqueX = null;
  lb.addEventListener("touchstart", e => (toqueX = e.touches[0].clientX), { passive: true });
  lb.addEventListener("touchend", e => {
    if (toqueX === null) return;
    const dx = e.changedTouches[0].clientX - toqueX;
    if (Math.abs(dx) > 50) abrir(atual + (dx < 0 ? 1 : -1));
    toqueX = null;
  });
})();
