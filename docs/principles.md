# Alapelvek

1. **Lefektet és kilép.** A keret csak a bootstrap pillanatában dolgozik. Minden, amit a projekt
   használ, a projekt saját fájljaiba kerül, és onnantól a projekté.
2. **Nincs szivárgás egyik irányba sem.** A sablonok nem tartalmaznak adatot konkrét projektekből; a
   projekt nem kap hivatkozást a keretre (se marketplace-bejegyzést, se verziójelölőt); a projektből
   semmi nem kerül vissza automatikusan. A `leak-check.mjs` ezt ellenőrzi.
3. **Vékony, mindig betöltött kontextus.** Az `AGENTS.md` 200 sor alatt marad, csak mindig igaz
   tényekkel. Résztérületi tudás path-scoped rule-ba, többlépéses eljárás skillbe kerül.
4. **Determinisztikus, ami lehet.** Ami minden alkalommal kell (formázás, titkok védelme, handoff
   pillanatkép), az hook vagy jogosultsági szabály, nem kérés a promptban.
5. **Spec-lánc.** Idea → feature → tech, szintenként csökkenő kognitív terheléssel; minden skill csak
   a közvetlen szülőt tölti be. A hibák a tévedés szintjén kapnak új specet.
6. **Absztrakt mag, cserélhető stack-csomagok.**
7. **Több eszközre nyitott.** A projektleírás `AGENTS.md`-ben van; a skillek, agentek és hookok
   Claude Code-specifikusak.
8. **Hibrid generálás.** A sablon adja a vázat és a fejezeteket, Claude tölti ki a felmérés és az
   interjú alapján.
