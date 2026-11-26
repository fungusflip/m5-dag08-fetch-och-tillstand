# Async-anteckningar, dag 8

## Steg 2: varför falsk fetch i testerna?

`falskFetch` i `src/tests.ts` är en funktion som ser ut som fetch men bara returnerar ett färdigt svar (`ok`, `status` och `json`) och sparar vilka urler den fick. Jag testar med den av några skäl:

- Testerna behöver inget internet och går snabbt. Ingen väntar på servern.
- Resultatet blir alltid detsamma. Riktigt väder ändras hela tiden, så ett test på "8.4 grader" skulle gå sönder.
- Jag kan tvinga fram fel som är svåra att få på riktigt: 404, 500 och att nätet är nere (`fetchUtanNat` kastar själv).
- Jag testar min egen kod (hamtaJson, hamtaVader) och inte om Open-Meteo råkar vara nere.

Det funkar eftersom funktionerna tar fetch som parameter (`fetchFn`). Samma sak gäller reservdata i steg 9: `hamtaVader` bryr sig inte om vilken funktion som hämtar, bara att svaret har `ok`, `status` och `json`.

## Steg 8: vad jag såg

Jag körde sidan med Vite. Jag kunde inte klicka i DevTools Network-fliken, så (1) och (2) simulerade jag genom att byta ut `window.fetch` i sidan och ladda om `main.ts`. (3) och (4) gjorde jag på riktigt med filerna.

1. **Offline:** fetch kastade `TypeError: Failed to fetch`. Både menyn och vädret visade rutan "Något gick fel: Kunde inte nå servern. Kontrollera din anslutning." med en *Försök igen*-knapp (`role="alert"`). Jag bytte tillbaka fetch och tryckte på knappen, då laddades menyn med tio rätter.
2. **Slow 3G:** jag lät fetch vänta 4 sekunder. Under väntan stod det "Laddar..." där menyn ska vara, och efter ungefär fyra sekunder kom de tio rätterna. Det tillståndet syns alltså bara om svaret tar tid.
3. **`data/finns-inte.json`:** här blev det överraskande. Vite svarade `200` med `index.html` (den skickar startsidan för okända urler), så `ok` var true och `hamtaJson` gick vidare till `svar.json()`. Felet blev "Unexpected token '<', "<!DOCTYPE "... is not valid JSON". Ett riktigt 404 från en vanlig server hade gett "Servern svarade 404". Det visar att det finns en tredje sorts fel: svaret är ok men innehållet är inte JSON. Jag ändrade tillbaka urlen efteråt.
4. **Tom `meny.json` (`[]`):** sidan visade "Inga rätter hittades." (tomt-tillståndet, inget fel). Jag återställde filen.

Steg 9: med `ANVAND_RESERVDATA = true` visade vädret 8.4 °C, vind 14.2 km/h (från `vader-stockholm.json`) utan att `hamtaVader` ändrades. Jag satte tillbaka den till `false`.

## Att komma ihåg

- `fetch` kastar bara när anropet självt misslyckas. 404 och 500 är ändå ett svar, så man måste kolla `svar.ok`.
- `svar.json()` ger `any`, därför returnerar `hamtaJson` `unknown` och `hamtaMeny` och `hamtaVader` kontrollerar formen innan de använder datan.
