# Noční synchronizace

Spouští ji naplánovaná úloha v Claude každou noc.

1. Z dashboardu (artifact „Správa – Navrhni si zahradu“) se stáhne kolekce `products` jako JSONL a nahrané fotky.
2. `python3 tools/sync.py --db products.jsonl --photos fotky/ --out out/`
   - načte z pierre-design.cz nové výrobky, ceny a zmizelé výrobky,
   - fotkám odstraní pozadí (rembg),
   - přepíše `products.json` a `img/*.webp`,
   - připraví změny pro dashboard (`out/updates.json`), statistiky (`out/summary.json`) a miniatury (`out/thumbs.webp`).
3. Změny se nahrají na GitHub, do dashboardu se zapíšou změny, statistiky a log.
