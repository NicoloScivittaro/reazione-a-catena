import { categories, services } from "./data";
import {
  today,
  validateOrder,
  validatePhoto,
  orderMessage,
  type WorkOrder,
} from "./model";
const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
export function initOrder(notify: (s: string) => void) {
  const state: WorkOrder = {
    type: "",
    model: "",
    service: "",
    problem: "",
    date: "",
    time: "Da concordare",
    name: "",
    contact: "",
  };
  let step = 0;
  const photos: { file: File; url: string }[] = [];
  const form = document.querySelector<HTMLFormElement>(".order-form")!,
    body = form.querySelector<HTMLElement>(".order-body")!,
    error = form.querySelector<HTMLElement>(".order-error")!,
    next = form.querySelector<HTMLButtonElement>(".order-next")!,
    back = form.querySelector<HTMLButtonElement>(".order-back")!;
  const input = (
    label: string,
    key: keyof WorkOrder,
    type = "text",
    wide = false,
  ) =>
    `<label class="${wide ? "wide" : ""}">${label}<input type="${type}" name="${key}" maxlength="120" ${key === "date" ? `min="${today()}"` : ""} value="${esc(state[key])}" autocomplete="${key === "name" ? "name" : key === "contact" ? "email" : "off"}"/></label>`;
  function render() {
    error.textContent = "";
    form.querySelector(".order-step-count")!.textContent =
      step < 3 ? "0" + (step + 1) + " / 03" : "RIEPILOGO";
    next.hidden = step === 3;
    back.disabled = step === 0;
    next.textContent =
      step === 2 ? "Prepara l’ordine di lavoro ↗" : "Continua ↗";
    back.textContent = step === 3 ? "Modifica la richiesta" : "Indietro";
    if (step === 0) {
      body.innerHTML = `<h3>La macchina. L’intervento.</h3><div class="order-fields"><label>Tipologia di bicicletta<select name="type"><option value="">Seleziona</option>${[...categories, "Altro"].map((c) => `<option ${state.type === c ? "selected" : ""}>${c}</option>`).join("")}</select></label>${input("Marca e modello", "model")}<label class="wide">Intervento richiesto<select name="service"><option value="">Seleziona</option>${services.map((s) => `<option ${state.service === s.name ? "selected" : ""}>${s.name}</option>`).join("")}</select></label></div>`;
    }
    if (step === 1) {
      body.innerHTML = `<h3>Che cosa dobbiamo sapere?</h3><div class="order-fields"><label class="wide">Descrivi il problema o la richiesta<textarea name="problem" maxlength="1800" placeholder="Quando si presenta? Che cosa noti?">${esc(state.problem)}</textarea></label></div><label class="upload-zone">Aggiungi o trascina le fotografie<small>Fino a 4 foto · JPG, PNG, WebP · max 8 MB ciascuna<br/>Restano in questa pagina. Non vengono inviate automaticamente.</small><input type="file" multiple accept="image/jpeg,image/png,image/webp" aria-label="Fotografie della bicicletta"/></label><div class="photo-previews"></div>`;
      const input = body.querySelector<HTMLInputElement>("[type=file]")!,
        drop = body.querySelector<HTMLElement>(".upload-zone")!;
      input.onchange = () => void addPhotos(input.files);
      drop.ondragover = (e) => {
        e.preventDefault();
        drop.classList.add("dragging");
      };
      drop.ondragleave = () => drop.classList.remove("dragging");
      drop.ondrop = (e) => {
        e.preventDefault();
        drop.classList.remove("dragging");
        void addPhotos(e.dataTransfer?.files || null);
      };
      renderPhotos();
    }
    if (step === 2) {
      body.innerHTML = `<h3>Quando ne parliamo?</h3><div class="order-fields">${input("Giorno preferito", "date", "date")}<label>Fascia oraria<select name="time">${["Mattina", "Pomeriggio", "Da concordare"].map((t) => `<option ${state.time === t ? "selected" : ""}>${t}</option>`).join("")}</select></label>${input("Il tuo nome", "name")}${input("Telefono o email", "contact")}</div>`;
    }
    if (step === 3) {
      body.innerHTML = `<div class="work-order"><span>RAC / ORDINE DI LAVORO DIMOSTRATIVO</span><h3>WORKSHOP<br/>REQUEST.</h3><dl>${[
        ["Bicicletta", state.type + " / " + state.model],
        ["Intervento", state.service],
        ["Richiesta", state.problem],
        ["Preferenza", state.date + " / " + state.time],
        ["Cliente", state.name],
        ["Recapito", state.contact],
        ["Fotografie", photos.length + " · da allegare manualmente"],
      ]
        .map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`)
        .join(
          "",
        )}</dl><p>Richiesta da valutare con l’officina. Nessun appuntamento o intervento è confermato. Nessuna fotografia viene trasmessa automaticamente.</p><div class="order-tools"><button type="button" class="copy-order">Copia richiesta</button><button type="button" class="preview-order">Anteprima WhatsApp</button></div></div>`;
      body.querySelector(".copy-order")!.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(
            orderMessage(state, photos.length),
          );
          notify("Richiesta copiata. Nessun invio effettuato.");
        } catch {
          preview();
        }
      });
      body.querySelector(".preview-order")!.addEventListener("click", preview);
    }
    body
      .querySelectorAll<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >("[name]")
      .forEach((el) =>
        el.addEventListener("input", () => {
          state[el.name as keyof WorkOrder] = el.value;
        }),
      );
  }
  function preview() {
    let field = body.querySelector("textarea");
    if (!field) {
      field = document.createElement("textarea");
      field.readOnly = true;
      field.setAttribute("aria-label", "Testo della richiesta WhatsApp");
      body.querySelector(".work-order")!.append(field);
    }
    field.value = orderMessage(state, photos.length);
    notify("Anteprima locale. Nessun messaggio inviato.");
  }
  async function addPhotos(files: FileList | null) {
    if (!files) return;
    const issues: string[] = [];
    for (const file of files) {
      let issue = validatePhoto(file, photos.length);
      if (issue) {
        issues.push(issue);
        continue;
      }
      try {
        const bitmap = await createImageBitmap(file);
        bitmap.close();
      } catch {
        issues.push(
          "Una fotografia non è leggibile. Scegli un’immagine valida.",
        );
        continue;
      }
      issue = validatePhoto(file, photos.length);
      if (issue) {
        issues.push(issue);
        continue;
      }
      photos.push({ file, url: URL.createObjectURL(file) });
    }
    error.textContent = [...new Set(issues)].join(" ");
    renderPhotos();
  }
  function renderPhotos() {
    const host = body.querySelector(".photo-previews");
    if (!host) return;
    host.replaceChildren();
    photos.forEach((p, i) => {
      const div = document.createElement("div");
      div.className = "photo-preview";
      const img = document.createElement("img");
      img.src = p.url;
      img.alt = p.file.name;
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = "×";
      b.setAttribute("aria-label", "Rimuovi " + p.file.name);
      b.onclick = () => {
        URL.revokeObjectURL(p.url);
        photos.splice(i, 1);
        renderPhotos();
      };
      div.append(img, b);
      host.append(div);
    });
  }
  function advance() {
    const issue = validateOrder(state, step);
    if (issue) {
      error.textContent = issue;
      return;
    }
    step = Math.min(3, step + 1);
    render();
  }
  next.onclick = advance;
  back.onclick = () => {
    step = Math.max(0, step - 1);
    render();
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    if (step < 3) advance();
  };
  window.addEventListener("pagehide", () =>
    photos.forEach((p) => URL.revokeObjectURL(p.url)),
  );
  render();
  return (patch: Partial<WorkOrder>) => {
    Object.assign(state, patch);
    step = 0;
    render();
    form.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "center",
    });
    notify("Richiesta precompilata. Completa i dettagli con l’officina.");
  };
}
