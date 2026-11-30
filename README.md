# Reazione a Catena — demo

Esperienza locale originale in TypeScript, Vite, Three.js e GSAP. Avvio: `npm install`, `npm run dev` (porta 4178). Verifica: `npm test` e `npm run build`. Anteprima produzione: `npm run preview`.

## Funzioni

Hero fotografica, bicicletta 3D con componenti originali separati e sei fasi di scroll, trasmissione con rapporti coerenti, catalogo filtrabile, confronto fino a tre bici, schede prodotto, configuratore in cinque passi con vincoli di budget e assistenza, servizi officina, Bike Check e richiesta guidata con fotografie locali e riepilogo copiabile.

## Limiti della demo

Prodotti, prezzi, caratteristiche e immagini sono illustrativi. Il modello 3D è una geometria tecnica originale, non una scansione o la riproduzione certificata di una bici venduta. La taglia richiede misurazioni e tabelle del produttore. Bike Check non effettua diagnosi. Nessun backend, pagamento, inventario reale o invio automatico. Le immagini caricate restano in memoria nella pagina; vengono revocate alla chiusura. Il riepilogo WhatsApp è locale e le foto devono essere allegate manualmente.

Indirizzo e telefono provengono dal [dealer locator Basso Bikes](https://bassobikes.com/it/find-your-dealer). Orari, social, marchi, servizi e contenuti commerciali vanno approvati dal titolare prima della pubblicazione.

## Accessibilità e prestazioni

Controlli da tastiera, dialog nativi, focus visibile, selezione componenti alternativa al canvas, riduzione del movimento e pulsante di pausa. Renderer caricato vicino alla sezione, pixel ratio limitato e rendering solo su variazioni; fallback SVG per dispositivi con poca memoria o senza WebGL. Font locali, immagini WebP e caricamento differito.

`src/commerce.ts` contiene soltanto i contratti per integrazioni future: nessuna cassa simulata. Repository pubblico: https://github.com/NicoloScivittaro/reazione-a-catena . La pubblicazione del codice non attiva hosting web.

