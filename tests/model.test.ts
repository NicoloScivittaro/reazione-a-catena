import { test } from "node:test";
import assert from "node:assert/strict";
import {
  recommend,
  bikeCheck,
  validateOrder,
  validatePhoto,
  orderMessage,
  gearRotation,
} from "../src/model.ts";
const products = [
  {
    id: "e",
    name: "E",
    category: "E-bike",
    price: 4500,
    use: "Montagna",
    frame: "",
    drive: "",
    brakes: "",
    wheels: "",
    assist: true,
    image: "",
  },
  {
    id: "g",
    name: "G",
    category: "Gravel",
    price: 2500,
    use: "Terreni misti",
    frame: "",
    drive: "",
    brakes: "",
    wheels: "",
    assist: false,
    image: "",
  },
];
test("recommendations respect hard budget and electric/traditional constraints", () => {
  const p = {
    terrain: "Montagna",
    goal: "Avventura",
    level: "Principiante",
    assist: "E-bike",
    budget: 3000,
  };
  assert.equal(recommend(p, products).products.length, 0);
  assert.equal(recommend({ ...p, budget: 5000 }, products).products[0].id, "e");
  assert.equal(
    recommend({ ...p, assist: "Tradizionale" }, products).products[0].id,
    "g",
  );
  assert.match(recommend(p, products).size, /misure/);
});
test("safety-sensitive checks warn against riding and never claim a diagnosis", () => {
  for (const z of ["Freni", "Telaio", "Manubrio"])
    assert.ok(bikeCheck(z, "Rumore").warning);
  assert.equal(bikeCheck("Catena", "Rumore").service, "Sostituzione catena");
  assert.match(bikeCheck("Cambio", "Rumore").note, /non è una diagnosi/);
});
test("order and uploads reject invalid inputs, message discloses manual images", () => {
  const b = {
    type: "Gravel",
    model: "Demo",
    service: "Riparazione",
    problem: "Un rumore al cambio",
    date: "2026-12-12",
    time: "Mattina",
    name: "Demo",
    contact: "demo@example.com",
  };
  for (let i = 0; i < 3; i++)
    assert.equal(validateOrder(b, i, new Date("2026-11-30T12:00")), "");
  assert.ok(validateOrder({ ...b, date: "2027-02-30" }, 2));
  assert.ok(validatePhoto({ type: "image/svg+xml", size: 100 }, 0));
  assert.ok(validatePhoto({ type: "image/png", size: 9 * 1024 * 1024 }, 0));
  assert.match(orderMessage(b, 2), /allegare manualmente/);
});
test("sprocket angular travel conserves linear chain travel at either radius", () => {
  const d = 0.8;
  assert.equal(gearRotation(d, 0.16) * 0.16, gearRotation(d, 0.08) * 0.08);
  assert.equal(gearRotation(d, 0.08) / gearRotation(d, 0.16), 2);
});
