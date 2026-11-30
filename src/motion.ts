import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { components } from "./data";
import { bikeDiagram } from "./diagram";
gsap.registerPlugin(ScrollTrigger);
export function initMotion() {
  const host = document.querySelector<HTMLElement>("#bike-viewer")!,
    reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = false,
    progress = 0,
    selected = "",
    viewer: {
      update: (p: number) => void;
      select: (id: string) => void;
      dispose: () => void;
    } | null = null,
    started = false;
  function select(id: string) {
    const c = components.find((c) => c.id === id)!;
    selected = id;
    document.querySelector(".component-description")!.textContent =
      c.name + " — " + c.note;
    document
      .querySelectorAll<HTMLButtonElement>("[data-component]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.component === id)),
      );
    viewer?.select(id);
  }
  document.querySelector(".component-selectors")!.innerHTML = components
    .map(
      (c) =>
        `<button data-component="${c.id}" aria-pressed="false">${c.name}</button>`,
    )
    .join("");
  document
    .querySelectorAll<HTMLButtonElement>("[data-component]")
    .forEach((b) => (b.onclick = () => select(b.dataset.component!)));
  async function loadViewer() {
    if (started) return;
    started = true;
    const low = (navigator as Navigator & { deviceMemory?: number })
      .deviceMemory;
    if (reduced.matches || (low && low <= 2)) {
      host.innerHTML = bikeDiagram();
      host.dataset.renderer = "svg-accessible";
      document.querySelector(".stage-label>span")!.textContent =
        "ILLUSTRAZIONE TECNICA / VISTA RIDOTTA";
      return;
    }
    const mod = await import("./engineering");
    viewer = mod.createEngineering(host, select);
    viewer.update(paused || reduced.matches ? 1 : progress);
    if (selected) viewer.select(selected);
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        void loadViewer();
        observer.disconnect();
      }
    },
    { rootMargin: "700px" },
  );
  observer.observe(host);
  function render(p: number) {
    progress = p;
    const current = paused || reduced.matches ? 1 : p;
    viewer?.update(current);
    const phase = Math.min(5, Math.floor(current * 6));
    document.querySelectorAll("[data-phase]").forEach((b, i) => {
      b.classList.toggle("active", i === phase);
      b.setAttribute("aria-current", String(i === phase));
    });
    document.querySelector("#engineering-percent")!.textContent =
      Math.round(current * 100) + "%";
    (document.querySelector(".ride-caption") as HTMLElement).style.opacity =
      String(Math.max(0, (current - 0.9) / 0.1));
    host.dataset.animation = current.toFixed(3);
  }
  const trigger = ScrollTrigger.create({
    trigger: ".engineering",
    start: "top top",
    end: "bottom bottom",
    onUpdate: (s) => render(s.progress),
    onRefresh: (s) => render(s.progress),
  });
  render(0);
  document.querySelectorAll<HTMLButtonElement>("[data-phase]").forEach(
    (b) =>
      (b.onclick = () => {
        const i = Number(b.dataset.phase);
        scrollTo({
          top:
            trigger.start +
            (trigger.end - trigger.start) * (i === 5 ? 0.999 : (i + 0.5) / 6),
          behavior: paused || reduced.matches ? "instant" : "smooth",
        });
      }),
  );
  document.querySelector<HTMLButtonElement>(".motion-control")!.onclick = (
    e,
  ) => {
    paused = !paused;
    const b = e.currentTarget as HTMLButtonElement;
    b.setAttribute("aria-pressed", String(paused));
    b.textContent = paused ? "Riattiva le animazioni" : "Ferma le animazioni";
    render(progress);
  };
  reduced.addEventListener("change", () => {
    ScrollTrigger.refresh();
    render(progress);
  });
  function teeth(cx: number, cy: number, r: number, count: number) {
    let d = "";
    for (let i = 0; i < count * 4; i++) {
      const a = (i / (count * 4)) * Math.PI * 2,
        rr = r * (i % 4 === 1 || i % 4 === 2 ? 1.04 : 0.96);
      d +=
        (i ? "L" : "M") +
        (cx + Math.cos(a) * rr) +
        "," +
        (cy + Math.sin(a) * rr);
    }
    return d + "Z";
  }
  const front = document.querySelector("#front-gear")!,
    rear = document.querySelector("#rear-gear")!;
  front.innerHTML =
    `<path class="gear-teeth" d="${teeth(390, 200, 110, 55)}"/><circle cx="390" cy="200" r="72" fill="#c4ff00"/>` +
    Array.from({ length: 5 }, (_, i) => {
      const a = (i / 5) * Math.PI * 2;
      return `<path class="gear-spoke" d="M390 200L${390 + Math.cos(a) * 90} ${200 + Math.sin(a) * 90}"/>`;
    }).join("");
  rear.innerHTML = `<path class="gear-teeth" d="${teeth(130, 200, 40, 20)}"/><circle cx="130" cy="200" r="15" fill="#c4ff00"/>`;
  const angle = Math.PI,
    alpha = Math.acos(70 / 260),
    a = angle - alpha,
    b = angle + alpha,
    pt = (cx: number, r: number, t: number) => [
      cx + Math.cos(t) * r,
      200 + Math.sin(t) * r,
    ];
  const at = pt(390, 110, a),
    bt = pt(130, 40, a),
    bb = pt(130, 40, b),
    ab = pt(390, 110, b);
  document
    .querySelector("#chain-loop")!
    .setAttribute(
      "d",
      `M${at}L${bt}A40 40 0 0 1 ${bb}L${ab}A110 110 0 0 1 ${at}Z`,
    );
  ScrollTrigger.create({
    trigger: ".chain-section",
    start: "top bottom",
    end: "bottom top",
    onUpdate: (s) => {
      const d = paused || reduced.matches ? 0 : s.progress * 450;
      front.setAttribute(
        "transform",
        `rotate(${((d / 110) * 180) / Math.PI} 390 200)`,
      );
      rear.setAttribute(
        "transform",
        `rotate(${((d / 40) * 180) / Math.PI} 130 200)`,
      );
      document
        .querySelector(".svg-crank")!
        .setAttribute(
          "transform",
          `rotate(${((d / 110) * 180) / Math.PI} 390 200)`,
        );
      (
        document.querySelector("#chain-loop") as SVGPathElement
      ).style.strokeDashoffset = String(-d);
    },
  });
  if (!reduced.matches) {
    gsap.from(".hero h1 span", {
      yPercent: 70,
      opacity: 0,
      stagger: 0.1,
      duration: 1,
      ease: "power3.out",
    });
    gsap.from(".hero-bike", {
      opacity: 0,
      y: 15,
      duration: 1.2,
      delay: 0.15,
      ease: "power2.out",
    });
    gsap.fromTo(
      ".scan-line",
      { left: "3%", opacity: 0 },
      {
        left: "97%",
        opacity: 0.75,
        duration: 1.2,
        ease: "power2.inOut",
        onComplete: () => gsap.set(".scan-line", { opacity: 0 }),
      },
    );
  }
  document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener("load", () => ScrollTrigger.refresh());
  window.addEventListener("pagehide", () => viewer?.dispose());
}
