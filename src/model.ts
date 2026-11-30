import type { Bike } from "./data";
export type Preferences = {
  terrain: string;
  goal: string;
  level: string;
  assist: string;
  budget: number;
};
export function recommend(p: Preferences, list: Bike[]) {
  const category =
    p.assist === "E-bike"
      ? "E-bike"
      : p.terrain === "Città"
        ? "City bike"
        : p.terrain === "Montagna"
          ? "Mountain bike"
          : p.terrain === "Strada"
            ? "Strada"
            : "Gravel";
  const pool = list.filter(
    (b) =>
      b.category !== "Bambini" &&
      b.price <= p.budget &&
      (p.assist !== "E-bike" || b.assist) &&
      (p.assist !== "Tradizionale" || !b.assist),
  );
  const score = (b: Bike) =>
    (b.category === category ? 10 : 0) +
    (b.use === p.terrain ? 5 : 0) +
    (p.goal === "Prestazioni sportive" && b.category === "Strada" ? 4 : 0) +
    (p.goal === "Avventura" && b.category === "Gravel" ? 4 : 0);
  const sorted = [...pool].sort(
    (a, b) => score(b) - score(a) || a.price - b.price,
  );
  return {
    category,
    products: sorted.slice(0, 3),
    exact: sorted.some((b) => b.category === category),
    reason: !pool.length
      ? "Nessun prodotto demo rispetta insieme budget e assistenza. Una consulenza può esplorare altre possibilità."
      : `Il percorso ${p.terrain.toLowerCase()} e l’obiettivo ${p.goal.toLowerCase()} orientano verso ${category.toLowerCase()}. Le proposte sono illustrative, non disponibilità reali.`,
    features:
      p.assist === "E-bike"
        ? "Autonomia, sistema di assistenza e manutenzione da valutare insieme."
        : "Geometria, pneumatici e rapporti da valutare sul percorso.",
    size: "La taglia richiede misure del ciclista e tabella del produttore: non viene determinata da questo strumento.",
  };
}
export function bikeCheck(zone: string, symptom: string) {
  const risky = ["Freni", "Telaio", "Manubrio"].includes(zone);
  return {
    service:
      zone === "Freni"
        ? "Controllo freni"
        : zone === "Cambio"
          ? "Regolazione cambio"
          : zone === "Catena"
            ? "Sostituzione catena"
            : zone === "Ruote"
              ? "Pneumatici e ruote"
              : zone === "Pedali"
                ? "Riparazione"
                : "Controllo generale",
    note: `${zone}: ${symptom}. Questo orientamento non è una diagnosi meccanica.`,
    warning: risky
      ? "Non utilizzare la bicicletta finché freni, telaio o sterzo non sono stati controllati da un professionista."
      : "",
  };
}
export type WorkOrder = {
  type: string;
  model: string;
  service: string;
  problem: string;
  date: string;
  time: string;
  name: string;
  contact: string;
};
export const today = (d = new Date()) =>
  d.getFullYear() +
  "-" +
  String(d.getMonth() + 1).padStart(2, "0") +
  "-" +
  String(d.getDate()).padStart(2, "0");
export function validateOrder(b: WorkOrder, step: number, now = new Date()) {
  if (step === 0 && (!b.type || !b.model.trim() || !b.service))
    return "Indica tipo di bici, marca/modello e intervento.";
  if (step === 1 && b.problem.trim().length < 8)
    return "Descrivi la richiesta con almeno 8 caratteri.";
  if (step === 2) {
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(b.date) ||
      b.date < today(now) ||
      today(new Date(b.date + "T12:00")) !== b.date
    )
      return "Scegli una data valida da oggi in poi.";
    if (!["Mattina", "Pomeriggio", "Da concordare"].includes(b.time))
      return "Scegli una fascia oraria.";
    if (
      !b.name.trim() ||
      (!/^\S+@\S+\.\S+$/.test(b.contact) &&
        !/^\+?[\d ()-]{7,20}$/.test(b.contact))
    )
      return "Inserisci nome e telefono o email valido.";
  }
  return "";
}
export function validatePhoto(
  file: { type: string; size: number },
  count: number,
) {
  if (count >= 4) return "Massimo 4 fotografie.";
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    return "Usa JPG, PNG o WebP.";
  if (file.size <= 0 || file.size > 8 * 1024 * 1024)
    return "Ogni foto deve essere tra 1 byte e 8 MB.";
  return "";
}
export function orderMessage(b: WorkOrder, count: number) {
  return `Ciao Reazione a Catena! Richiesta da confermare.\nBici: ${b.type} / ${b.model}\nIntervento: ${b.service}\nDescrizione: ${b.problem}\nPreferenza: ${b.date} / ${b.time}\nNome: ${b.name}\nRecapito: ${b.contact}\nFoto: ${count}, da allegare manualmente.\nNessun appuntamento è ancora confermato.`;
}
export function gearRotation(distance: number, radius: number) {
  return distance / radius;
}
