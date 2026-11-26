// Dag 8: visa tillstånden i sidan.
import type { Vader } from "./typer";
import { tolkaVaderkod } from "./api";

// Vilka funktioner som kan skickas med. Partial i signaturen gör att alla är valfria.
interface Alternativ<K> {
  vidForsokIgen: () => void;
  visaKlar: (container: HTMLElement, tillstand: K) => void;
}

// Skriver ut rätt sak i container beroende på tillstånd.
//   { typ: "laddar" }                 -> <p class="laddar" role="status">Laddar...</p>
//   { typ: "tomt" }                   -> <p class="tom">Inga rätter hittades.</p>
//   { typ: "fel", meddelande }        -> <div class="fel" role="alert"> med en <p> (texten "Något gick fel: " + meddelandet)
//                                        och en <button type="button" class="forsok-igen">Försök igen</button>.
//                                        Klick på knappen anropar alternativ.vidForsokIgen?.().
//   { typ: "klar", ... }              -> tömmer container och anropar alternativ.visaKlar?.(container, tillstand)
// Töm alltid container först (replaceChildren). Använd textContent, aldrig innerHTML.
export function visaTillstand<K extends { typ: "klar" }>(container: HTMLElement, tillstand: { typ: "laddar" } | { typ: "tomt" } | { typ: "fel"; meddelande: string } | K, alternativ: Partial<Alternativ<K>>): void {
  container.replaceChildren();
  if (tillstand.typ === "laddar") {
    const p = document.createElement("p");
    p.className = "laddar";
    p.setAttribute("role", "status");
    p.textContent = "Laddar...";
    container.append(p);
  } else if (tillstand.typ === "tomt") {
    const p = document.createElement("p");
    p.className = "tom";
    p.textContent = "Inga rätter hittades.";
    container.append(p);
  } else if (tillstand.typ === "fel") {
    const ruta = document.createElement("div");
    ruta.className = "fel";
    ruta.setAttribute("role", "alert");
    const text = document.createElement("p");
    text.textContent = "Något gick fel: " + tillstand.meddelande;
    const knapp = document.createElement("button");
    knapp.type = "button";
    knapp.className = "forsok-igen";
    knapp.textContent = "Försök igen";
    knapp.addEventListener("click", () => alternativ.vidForsokIgen?.());
    ruta.append(text, knapp);
    container.append(ruta);
  } else {
    alternativ.visaKlar?.(container, tillstand);
  }
}

// Skriver vädret i container som en <p class="vader-rad">, till exempel:
//   "Stockholm: 8.4 °C, mest klart eller molnigt, vind 14.2 km/h"
// vader är { temperatur, vindhastighet, kod }. Använd tolkaVaderkod.
export function visaVader(container: HTMLElement, stad: string, vader: Vader): void {
  const p = document.createElement("p");
  p.className = "vader-rad";
  p.textContent = `${stad}: ${vader.temperatur} °C, ${tolkaVaderkod(vader.kod)}, vind ${vader.vindhastighet} km/h`;
  container.replaceChildren(p);
}
