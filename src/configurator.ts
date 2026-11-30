import { bikes } from "./data";
import { recommend, type Preferences } from "./model";
export function initConfigurator(
  openBike: (id: string) => void,
  consult: (description: string) => void,
) {
  let step = 0;
  const p: Preferences = {
    terrain: "",
    goal: "",
    level: "",
    assist: "",
    budget: 3000,
  };
  const fields = ["terrain", "goal", "level", "assist"] as const,
    values = [
      ["Città", "Strada", "Montagna", "Percorsi sterrati", "Terreni misti"],
      [
        "Spostamenti quotidiani",
        "Passeggiate",
        "Allenamento",
        "Prestazioni sportive",
        "Avventura",
      ],
      ["Principiante", "Intermedio", "Esperto"],
      ["Tradizionale", "E-bike", "Non ho preferenze"],
    ],
    titles = [
      "Dove vuoi pedalare?",
      "Qual è la tua direzione?",
      "Il tuo punto di partenza.",
      "Quanta spinta cerchi?",
      "Il tuo budget.",
    ];
  const host = document.querySelector<HTMLElement>(".config-body")!,
    next = document.querySelector<HTMLButtonElement>(".config-next")!,
    back = document.querySelector<HTMLButtonElement>(".config-back")!,
    error = document.querySelector(".config-error")!;
  function render() {
    error.textContent = "";
    document.querySelector(".config-count")!.textContent =
      step < 5 ? "0" + (step + 1) + " / 05" : "IL TUO RIDE PROFILE";
    document
      .querySelectorAll(".config-progress i")
      .forEach((el, i) => el.classList.toggle("active", i <= step));
    back.disabled = step === 0;
    back.hidden = step === 5;
    next.hidden = step === 5;
    next.textContent = step === 4 ? "Trova la mia direzione ↗" : "Continua ↗";
    if (step < 4) {
      host.innerHTML = `<h3>${titles[step]}</h3><p>Una scelta per mettere a fuoco le tue esigenze.</p><div class="config-options">${values[step].map((v) => `<button class="config-option" aria-pressed="${p[fields[step]] === v}" data-value="${v}">${v}</button>`).join("")}</div>`;
      host.querySelectorAll<HTMLButtonElement>("[data-value]").forEach(
        (b) =>
          (b.onclick = () => {
            p[fields[step]] = b.dataset.value!;
            render();
          }),
      );
    }
    if (step === 4) {
      host.innerHTML = `<h3>${titles[step]}</h3><p>Una fascia orientativa per confrontare il catalogo dimostrativo.</p><label class="config-budget"><span class="budget-value">${p.budget.toLocaleString("it-IT")} €</span><input type="range" min="300" max="6000" step="100" value="${p.budget}" aria-label="Budget massimo"/></label><p class="budget-note">Da 300 € a 6.000 €. Prezzi demo: il preventivo reale si definisce in negozio.</p>`;
      const range = host.querySelector("input")!;
      range.oninput = () => {
        p.budget = Number(range.value);
        host.querySelector(".budget-value")!.textContent =
          p.budget.toLocaleString("it-IT") + " €";
      };
    }
    if (step === 5) {
      const r = recommend(p, bikes);
      host.innerHTML = `<span class="eyebrow">RAC / LA TUA DIREZIONE</span><h3>${r.category.toUpperCase()}.</h3><p>${r.reason}</p><p>${r.features}</p>${!r.exact && r.products.length ? "<p>Le alternative qui sotto rispettano budget e assistenza, ma appartengono a un’altra categoria.</p>" : ""}<div class="recommendations">${r.products.map((b) => `<button class="recommendation-link" data-bike="${b.id}">${b.name}<span>${b.price.toLocaleString("it-IT")} € · demo ↗</span></button>`).join("")}</div><p class="config-result-note">${r.size}</p><button class="button lime config-consult">Richiedi una consulenza ↗</button><button class="config-restart">Ricomincia il percorso</button>`;
      host
        .querySelectorAll<HTMLButtonElement>("[data-bike]")
        .forEach((b) => (b.onclick = () => openBike(b.dataset.bike!)));
      host
        .querySelector(".config-consult")!
        .addEventListener("click", () =>
          consult(
            `Consulenza acquisto: ${r.category}, percorso ${p.terrain}, obiettivo ${p.goal}, livello ${p.level}, ${p.assist}, budget orientativo ${p.budget} €. Taglia da valutare in negozio.`,
          ),
        );
      host.querySelector(".config-restart")!.addEventListener("click", () => {
        step = 0;
        render();
      });
    }
  }
  next.onclick = () => {
    if (step < 4 && !p[fields[step]]) {
      error.textContent = "Scegli un’opzione per continuare.";
      return;
    }
    step++;
    render();
  };
  back.onclick = () => {
    step = Math.max(0, step - 1);
    render();
  };
  render();
}
