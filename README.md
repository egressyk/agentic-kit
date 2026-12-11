# agentic-kit

Privát Claude Code marketplace egyetlen pluginnal (`kit-bootstrap`). A plugin egy új vagy meglévő
projektben lefekteti az agentic fejlesztői környezetet, utána kilép. A projekt ezután önálló: nem
hivatkozik erre a repóra, és ez a repó nem vesz részt a további fejlesztésében.

## Használat

Egyszer, a gépeden:

```
/plugin marketplace add egressyk/agentic-kit
/plugin install kit-bootstrap@agentic-kit
```

(Privát repó, ezért a gépeden lévő git hozzáférésnek el kell érnie.)

Egy projektben, a projekt gyökeréből indított Claude Code sessionben:

```
/kit-bootstrap:project-init
```

A skill felméri a repót, feltesz néhány kérdést, megmutatja a tervezett fájlokat, legenerálja őket,
lefuttat egy szivárgás-ellenőrzést, és jóváhagyás után egy commitban menti. A skill
`disable-model-invocation: true` beállítású, így más sessionökben nem kerül a kontextusba; csak
kézzel hívható.

## Mit kap a projekt

- `AGENTS.md` (projektleírás, max. 200 sor) és `CLAUDE.md` (importálja az AGENTS.md-t)
- `.claude/settings.json`: jogosultságok, hookok
- `.claude/skills/`: `ideaspec`, `featurespec`, `techspec`, `bugspec`, `implement`, `handoff`, `resume`
- `.claude/agents/`: `explorer`, `reviewer`, `test-runner`
- `.claude/hooks/`: handoff visszatöltése session indításkor, pillanatkép és összefoglaló-utasítás tömörítés előtt
- `specs/` a háromszintű spec-lánccal (idea → feature → tech) és a `specs/README.md` meta-fájllal
- stack-csomag esetén (`ts-monorepo`): csomagonkénti path-scoped szabályok és formázó hook

Részletek: [docs/principles.md](docs/principles.md), döntések: [docs/decisions/](docs/decisions/).

## Felépítés

```
.claude-plugin/marketplace.json
plugins/kit-bootstrap/
  .claude-plugin/plugin.json
  skills/project-init/SKILL.md     # a bootstrap folyamat
  scripts/detect.mjs               # repó felmérése (JSON)
  scripts/leak-check.mjs           # szivárgás-ellenőrzés
  library/core/                    # stackfüggetlen sablonok, ezek másolódnak a projektbe
  library/stacks/ts-monorepo/      # opcionális stack-csomag
docs/
```

A sablonkönyvtár a plugin mappáján belül van, mert telepítéskor csak a plugin mappája kerül a gépre.

## Fejlesztés

```
claude plugin validate . --strict
claude --plugin-dir ./plugins/kit-bootstrap   # helyi kipróbálás egy tesztprojektben
```
