# 0001: Lefektet és kilép

Dátum: 2026-12-11 · Státusz: elfogadva

## Döntés
A marketplace egyetlen bootstrap plugint tartalmaz. A közös skillek, agentek és hookok nem pluginként
futnak a projektekben, hanem a bootstrap bemásolja őket a projekt `.claude/` mappájába.

## Miért
A keret univerzális, de egy projektbe betöltve csak a kereteket fektesse le, semmit ne
szivárogtasson, és a további fejlesztésben ne vegyen részt.

## Következmény
A keret javítása csak az ezután indított projektekbe kerül be. Meglévő projektbe kézzel vihető át.
