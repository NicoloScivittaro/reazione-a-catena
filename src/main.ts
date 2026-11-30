import "./style.css";
import {
  bikes,
  categories,
  accessories,
  services,
  zones,
  venue,
  type Bike,
} from "./data";
import { bikeCheck } from "./model";
import { bikeDiagram } from "./diagram";
import { initOrder } from "./order";
import { initConfigurator } from "./configurator";
import { initMotion } from "./motion";
const euro = (n: number) => n.toLocaleString("it-IT") + " €";
const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
let timer: ReturnType<typeof setTimeout>;
function notify(s: string) {
  const el = document.querySelector(".toast")!;
  el.textContent = s;
  el.classList.add("visible");
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove("visible"), 4500);
}
const prefill = initOrder(notify);
const productDialog =
  document.querySelector<HTMLDialogElement>("#product-dialog")!;
const selected = new Set<string>();
document.querySelector("#category-filter")!.innerHTML += [...categories]
  .map((c) => `<option>${c}</option>`)
  .join("");
document.querySelector("#use-filter")!.innerHTML += [
  ...new Set(bikes.map((b) => b.use)),
]
  .map((c) => `<option>${c}</option>`)
  .join("");
function openBike(id: string) {
  const b = bikes.find((b) => b.id === id)!;
  document.querySelector(".product-image")!.innerHTML =
    `<button aria-label="Ingrandisci immagine di ${b.name}"><img src="/assets/${b.image}" alt="${b.name}, concept dimostrativo"/></button>`;
  document
    .querySelector(".product-image button")!
    .addEventListener("click", (e) =>
      (e.currentTarget as HTMLElement).classList.toggle("zoomed"),
    );
  document.querySelector(".product-info")!.innerHTML =
    `<span class="eyebrow">CONCEPT RAC / ${b.category.toUpperCase()}</span><h2 id="product-title">${b.name}</h2><p>Modello illustrativo. Non è un prodotto attribuito al catalogo reale del negozio.</p><p class="demo-price">${euro(b.price)} <small>Prezzo demo</small></p><dl>${[
      ["Telaio", b.frame],
      ["Trasmissione", b.drive],
      ["Freni", b.brakes],
      ["Ruote", b.wheels],
      ["Taglie", "Da valutare con misure e tabella del produttore"],
      ["Peso", "Non verificato, non indicato"],
      ["Disponibilità", "Da richiedere al negozio"],
    ]
      .map(([a, c]) => `<dt>${a}</dt><dd>${c}</dd>`)
      .join(
        "",
      )}</dl><button class="request-bike button lime">Richiedi disponibilità ↗</button>`;
  document.querySelector(".request-bike")!.addEventListener("click", () => {
    productDialog.close();
    prefill({
      type: b.category,
      model: "Concept RAC " + b.name,
      service: "Consulenza acquisto",
      problem:
        "Vorrei informazioni e disponibilità su " +
        b.name +
        " (catalogo demo).",
    });
  });
  productDialog.showModal();
}
function renderCatalog() {
  const category = (
      document.querySelector("#category-filter") as HTMLSelectElement
    ).value,
    max = Number(
      (document.querySelector("#price-filter") as HTMLSelectElement).value,
    ),
    use = (document.querySelector("#use-filter") as HTMLSelectElement).value,
    sort = (document.querySelector("#sort-filter") as HTMLSelectElement).value;
  let list = bikes.filter(
    (b) =>
      (category === "Tutte" || b.category === category) &&
      b.price <= max &&
      (use === "Tutti" || b.use === use),
  );
  if (sort !== "default")
    list = [...list].sort((a, b) =>
      sort === "asc" ? a.price - b.price : b.price - a.price,
    );
  document.querySelector(".catalog-count")!.textContent =
    list.length + " modelli illustrativi / catalogo demo";
  document.querySelector(".bike-grid")!.innerHTML = list.length
    ? list
        .map(
          (b, i) =>
            `<article class="bike-product"><button class="bike-photo" data-bike="${b.id}" aria-label="Apri scheda ${b.name}"><img src="/assets/${b.image}" alt="${b.name}, bicicletta illustrativa" loading="lazy"/></button><div class="bike-product-meta"><span>${b.category.toUpperCase()}</span><span>RAC CONCEPT / ${String(bikes.indexOf(b) + 1).padStart(2, "0")}</span></div><h3>${b.name}</h3><p class="product-spec-line">${b.frame} / ${b.wheels}<br/>Disponibilità da verificare</p><div class="bike-product-bottom"><div class="demo-price">${euro(b.price)}<small>PREZZO ESCLUSIVAMENTE DEMO</small></div><label class="compare-label"><input type="checkbox" data-compare="${b.id}" ${selected.has(b.id) ? "checked" : ""}/> Confronta</label></div></article>`,
        )
        .join("")
    : '<p class="empty-catalog">Nessun modello demo corrisponde ai filtri. Prova una fascia diversa o richiedi una consulenza.</p>';
  document
    .querySelectorAll<HTMLButtonElement>("[data-bike]")
    .forEach((b) => (b.onclick = () => openBike(b.dataset.bike!)));
  document.querySelectorAll<HTMLInputElement>("[data-compare]").forEach(
    (input) =>
      (input.onchange = () => {
        const id = input.dataset.compare!;
        if (input.checked) {
          if (selected.size >= 3) {
            input.checked = false;
            notify("Confronta al massimo 3 biciclette.");
            return;
          }
          selected.add(id);
        } else selected.delete(id);
        updateCompare();
      }),
  );
}
function updateCompare() {
  const button = document.querySelector<HTMLButtonElement>(".compare-button")!;
  button.disabled = selected.size < 2;
  button.textContent = "Confronta (" + selected.size + ")";
  document.querySelector(".compare-tray>span")!.textContent = selected.size
    ? Array.from(selected)
        .map((id) => bikes.find((b) => b.id === id)!.name)
        .join(" / ")
    : "Seleziona fino a 3 bici per confrontarle.";
}
document
  .querySelectorAll(".catalog-filters select")
  .forEach((el) => el.addEventListener("change", renderCatalog));
document.querySelector(".compare-button")!.addEventListener("click", () => {
  const list = bikes.filter((b) => selected.has(b.id));
  const rows: [string, (b: Bike) => string][] = [
    ["Modello", (b) => b.name],
    ["Categoria", (b) => b.category],
    ["Prezzo demo", (b) => euro(b.price)],
    ["Telaio", (b) => b.frame],
    ["Trasmissione", (b) => b.drive],
    ["Freni", (b) => b.brakes],
    ["Ruote", (b) => b.wheels],
    ["Taglia", () => "Da valutare con il negozio"],
    ["Peso", () => "Non verificato"],
    ["Disponibilità", () => "Da richiedere"],
  ];
  document.querySelector(".comparison-table")!.innerHTML =
    `<table><caption>Specifiche illustrative: nessun prodotto o prezzo reale confermato.</caption><tbody>${rows.map(([label, fn], i) => `<tr><th scope="row">${label}</th>${list.map((b) => (i === 0 ? `<th scope="col">${fn(b)}</th>` : `<td>${fn(b)}</td>`)).join("")}</tr>`).join("")}</tbody></table>`;
  document.querySelector<HTMLDialogElement>("#compare-dialog")!.showModal();
});
renderCatalog();
initConfigurator(openBike, (description) =>
  prefill({
    type: "Altro",
    model: "Da valutare con il negozio",
    service: "Consulenza acquisto",
    problem: description,
  }),
);
document.querySelector(".services")!.innerHTML = services
  .map(
    (s, i) =>
      `<details><summary><span>${String(i + 1).padStart(2, "0")} / ${s.name}</span></summary><p>${s.note} Servizio demo da confermare.</p><button data-service="${s.name}">Prepara una richiesta ↗</button></details>`,
  )
  .join("");
document
  .querySelectorAll<HTMLButtonElement>("[data-service]")
  .forEach((b) => (b.onclick = () => prefill({ service: b.dataset.service! })));
document.querySelector("#check-diagram")!.innerHTML = bikeDiagram(true);
let zone = "";
const result = document.querySelector(".check-result")!;
document.querySelector(".check-zones")!.innerHTML = zones
  .map(
    (z) => `<button data-check-zone="${z}" aria-pressed="false">${z}</button>`,
  )
  .join("");
function selectZone(z: string) {
  zone = z;
  document.querySelector(".selected-zone")!.textContent = z.toUpperCase();
  document
    .querySelectorAll<HTMLElement>("[data-zone],[data-check-zone]")
    .forEach((el) => {
      const active = (el.dataset.zone || el.dataset.checkZone) === z;
      el.setAttribute("aria-pressed", String(active));
      el.classList.toggle("selected", active);
    });
  result.replaceChildren();
}
document
  .querySelectorAll<HTMLElement>("[data-zone],[data-check-zone]")
  .forEach((el) => {
    el.onclick = () => selectZone((el.dataset.zone || el.dataset.checkZone)!);
    if (el instanceof SVGElement)
      el.onkeydown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectZone(el.dataset.zone!);
        }
      };
  });
document
  .querySelector("#symptom")!
  .addEventListener("change", () => result.replaceChildren());
document.querySelector(".run-check")!.addEventListener("click", () => {
  if (!zone) {
    result.textContent = "Seleziona una zona della bicicletta.";
    return;
  }
  const r = bikeCheck(
    zone,
    (document.querySelector("#symptom") as HTMLSelectElement).value,
  );
  result.innerHTML = `<h3>${r.service}</h3><p>${esc(r.note)}</p>${r.warning ? `<p class="safety-note">${r.warning}</p>` : ""}<button class="text-link check-prefill">Precompila la richiesta ↗</button>`;
  result
    .querySelector(".check-prefill")!
    .addEventListener("click", () =>
      prefill({
        service: r.service,
        problem: r.note + (r.warning ? " " + r.warning : ""),
      }),
    );
});
let accessoryCategory = "Tutti";
document.querySelector(".accessory-filters")!.innerHTML = [
  "Tutti",
  ...accessories.map((a) => a.category),
]
  .map((c) => `<button aria-pressed="${c === "Tutti"}">${c}</button>`)
  .join("");
function renderAccessories() {
  document.querySelector(".accessory-list")!.innerHTML = accessories
    .filter(
      (a) => accessoryCategory === "Tutti" || a.category === accessoryCategory,
    )
    .map(
      (a) =>
        `<article class="accessory-row"><span class="accessory-symbol">${String(accessories.indexOf(a) + 1).padStart(2, "0")}</span><div><h3>${a.name}</h3><small>${a.category.toUpperCase()} / ${euro(a.price)} · PREZZO DEMO</small></div><p>${a.note}</p><button data-accessory="${a.id}">Scheda ↗</button></article>`,
    )
    .join("");
  document.querySelectorAll<HTMLButtonElement>("[data-accessory]").forEach(
    (b) =>
      (b.onclick = () => {
        const a = accessories.find((a) => a.id === b.dataset.accessory)!;
        document.querySelector(".product-image")!.innerHTML =
          `<div class="accessory-sheet-symbol" style="font:600 150px var(--head);color:#92989f">${String(accessories.indexOf(a) + 1).padStart(2, "0")}</div>`;
        document.querySelector(".product-info")!.innerHTML =
          `<span class="eyebrow">ACCESSORI / CONCEPT DEMO</span><h2 id="product-title">${a.name}</h2><p>${a.note}</p><p class="demo-price">${euro(a.price)} · demo</p><p>Prodotto, prezzo, compatibilità e disponibilità illustrativi. Nessun acquisto o pagamento in questa demo.</p><button class="accessory-request button lime">Richiedi informazioni ↗</button>`;
        document
          .querySelector(".accessory-request")!
          .addEventListener("click", () => {
            productDialog.close();
            prefill({
              type: "Altro",
              model: a.name + " (accessorio demo)",
              service: "Consulenza acquisto",
              problem: "Vorrei informazioni e compatibilità su " + a.name + ".",
            });
          });
        productDialog.showModal();
      }),
  );
}
document
  .querySelectorAll<HTMLButtonElement>(".accessory-filters button")
  .forEach(
    (b) =>
      (b.onclick = () => {
        accessoryCategory = b.textContent!;
        document
          .querySelectorAll(".accessory-filters button")
          .forEach((el) => el.setAttribute("aria-pressed", String(el === b)));
        renderAccessories();
      }),
  );
renderAccessories();
const info = document.querySelector<HTMLDialogElement>("#info-dialog")!;
document.querySelectorAll<HTMLButtonElement>("[data-info]").forEach(
  (b) =>
    (b.onclick = () => {
      const privacy = b.dataset.info === "privacy";
      info.querySelector("h2")!.textContent = privacy
        ? "LA TUA RICHIESTA."
        : "CI VEDIAMO IN NEGOZIO.";
      info.querySelector("p")!.textContent = privacy
        ? "Questa demo non utilizza backend, analytics o memorizzazione di dati personali. Le fotografie restano nella pagina e non vengono inviate; gli URL locali vengono revocati alla chiusura. Copiare il messaggio è una scelta esplicita. Nessun acquisto, pagamento o appuntamento confermato. I link esterni sono gestiti dai rispettivi servizi."
        : "Indirizzo e telefono sono riportati nel dealer locator pubblico Basso Bikes. Orari, social, servizi e catalogo ufficiali devono essere confermati dal titolare prima della pubblicazione. Non attribuiamo al negozio i prodotti concept o marchi non approvati.";
      info.showModal();
    }),
);
document.querySelectorAll<HTMLDialogElement>("dialog").forEach((d) => {
  d.querySelector(".dialog-close")!.addEventListener("click", () => d.close());
  d.addEventListener("close", () => {
    document.body.style.overflow = "";
  });
  new MutationObserver(() => {
    document.body.style.overflow = d.open ? "hidden" : "";
  }).observe(d, { attributes: true, attributeFilter: ["open"] });
});
initMotion();

import './refinements.css';
