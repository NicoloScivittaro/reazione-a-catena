export function bikeDiagram(interactive = false) {
  return `<svg viewBox="0 0 620 360" fill="none" aria-label="Illustrazione tecnica di una bicicletta"><g stroke="currentColor" stroke-width="2"><circle cx="128" cy="230" r="91"/><circle cx="487" cy="230" r="91"/><circle cx="128" cy="230" r="82" opacity=".35"/><circle cx="487" cy="230" r="82" opacity=".35"/><path d="M128 230L272 230L232 95L128 230M232 95L427 112L272 230M427 112L487 230M232 95L220 57M190 55H254M427 112L416 67L453 67Q476 67 470 90L453 95" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M128 230L270 213M128 240L275 250M272 230L287 274M257 274H309"/><circle cx="272" cy="230" r="27"/><circle cx="128" cy="230" r="13"/><circle cx="487" cy="230" r="21"/><circle cx="128" cy="230" r="21"/>${Array.from(
    { length: 16 },
    (_, i) => {
      const a = (i * Math.PI) / 8;
      return `<path d="M128 230L${128 + Math.cos(a) * 82} ${230 + Math.sin(a) * 82}M487 230L${487 + Math.cos(a) * 82} ${230 + Math.sin(a) * 82}" stroke-width=".6" opacity=".45"/>`;
    },
  ).join("")}</g>${
    interactive
      ? `<g class="check-hotspots">${[
          ["Ruote", 128, 140],
          ["Freni", 487, 230],
          ["Catena", 204, 242],
          ["Cambio", 135, 266],
          ["Pedali", 291, 273],
          ["Manubrio", 453, 78],
          ["Telaio", 300, 155],
        ]
          .map(
            ([z, x, y]) =>
              `<circle data-zone="${z}" cx="${x}" cy="${y}" r="18" tabindex="0" role="button" aria-label="${z}" aria-pressed="false"><title>${z}</title></circle>`,
          )
          .join("")}</g>`
      : ""
  }</svg>`;
}
