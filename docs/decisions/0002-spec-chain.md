# 0002: Háromszintű spec-lánc

Dátum: 2026-12-11 · Státusz: elfogadva

## Döntés
Minden projektben `specs/idea_specs`, `specs/feature_specs`, `specs/tech_specs` mappa, a hozzájuk
tartozó `ideaspec`, `featurespec`, `techspec` skillekkel és egy `specs/README.md` meta-fájllal.
Fájlnév: `<szint>_<ÉÉÉÉHHNN>_<rövid-angol-név>.md`. Fejléc: `parent:`, `status:`, javításnál
`fixes:`. Státuszok: draft, approved, implemented, superseded, rejected. A commitok és PR-ek
`Spec: <tech spec>` sort kapnak. A specek commitolva vannak, az ideiglenes munkafájlok a
gitignore-olt `.agent/` mappában.

## Hibák
A hiba a tévedés szintjén kap új specet: technikai hibánál új tech spec az eredeti feature alá,
koncepcionálisnál új feature spec az eredeti idea alá, `fixes:` hivatkozással. Tiszta karbantartás
spec nélkül mehet.

## Miért
Érthető, agent által jól implementálható kisebb egységek; és utólag visszakereshető, miért készült
egy adott kód.
