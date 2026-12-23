"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { FOODS, FOOD_GROUPS, type FoodGroup } from "@/data/feeding/foods";
import { fill, type FeedingUi } from "@/data/feeding/ui";
import type { Animal } from "./BowlCalculator";
import { VerdictTag } from "./PhotoPins";
import s from "./Feeding.module.css";

const GROUPS = Object.keys(FOOD_GROUPS) as FoodGroup[];

/** Alle antwoorden staan in de HTML, zoeken verbergt alleen wat niet past. */
export default function FoodFinder({ animal, lang, ui }: { animal: Animal; lang: "en" | "th"; ui: FeedingUi }) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<FoodGroup | null>(null);
  const q = query.trim().toLowerCase();
  const list = FOODS.filter((f) => (!group || f.group === group) && (!q || `${f.en.name} ${f.th.name} ${f.id}`.toLowerCase().includes(q)));
  return (
    <section className={s.finder} aria-label={ui.searchLabel}>
      <div className={s.searchBox}>
        <Search size={24} aria-hidden />
        <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setGroup(null); }} placeholder={ui.search} aria-label={ui.searchLabel} autoComplete="off" />
      </div>
      <div className={s.chips}>
        <button type="button" className={s.chip} aria-pressed={!group} onClick={() => setGroup(null)}>{ui.all}</button>
        {GROUPS.map((g) => <button key={g} type="button" className={s.chip} aria-pressed={group === g} onClick={() => { setGroup(g); setQuery(""); }}>{FOOD_GROUPS[g][lang]}</button>)}
      </div>
      <p className={s.small} role="status">{list.length ? fill(list.length === 1 ? ui.resultOne : ui.result, { n: list.length }) : ui.none}</p>
      <ul className={s.foods}>
        {list.map((f) => {
          const v = f.v[animal === "dog" ? 0 : 1];
          const c = f[lang];
          return (
            <li key={f.id} id={f.id}>
              <div className={s.foodHead}><h3>{fill(animal === "dog" ? ui.canDog : ui.canCat, { x: c.name })}</h3><VerdictTag v={v} label={ui.verdict[v]} /></div>
              <p>{(animal === "cat" && c.cat) || c.note}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
