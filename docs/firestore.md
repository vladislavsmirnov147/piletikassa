\# Ülesanne 4 - Firestore: mudel ja kuulajad



\## MÕÕDETUD emulaatoris: kaks vana reeglit on kadunud



&#x20;   price > 10 + orderBy(startsAt)  -> TÖÖTAB

&#x20;   price > 10 JA startsAt > 15.01 -> TÖÖTAB (kaks võrratust)



Kahe erineva välja võrratustega päring tagastas 1 dokumendi.



\## Kuulaja



&#x20;   käivitatud, MITTE ühtki muutust -> teade KOHE, vabu 12

&#x20;   esimeses teates               -> 12 x "added"

&#x20;   üks koht müüdud               -> vabu 11, 1 x "removed"



Kuulaja sai kokku 2 teadet: esimene täisseis ja järgmine

muutuste kohta.



Kuulaja ei ole ainult sündmuste voog. Ta annab kõigepealt

andmete hetkeseisu ja hoiab seejärel vaate värskena.



\## Emulaatori lõks



&#x20;   komposiitindeksit nõudev päring -> emulaatoris 12 ms

&#x20;   tagastatud dokumente           -> 1

&#x20;   emulaator                      -> EI NÕUDNUD indeksit

&#x20;   tootmises ilma vajaliku indeksita -> VIGA + link



Emulaatoris töötav päring ei tähenda automaatselt,

et sama päring töötab ka tootmises.



\## Andmemudel



Sündmus asub kollektsioonis events.

Sündmuse 12 kohta asuvad seats-alamkollektsioonis.



Alamkollektsioon ei tule vanemdokumendi lugemisega kaasa.

Kohtade lugemiseks tuleb teha eraldi päring.



Tuletatud ID võimaldab leida koha otse rea ja koha numbri

järgi. Selleks ei ole vaja täiendavat otsingupäringut.



Set võib luua uue dokumendi, aga update nõuab olemasolevat

dokumenti.



\## Kuulaja ja ühendus



| Küsimus | Firestore |

|---|---|

| Kes hoiab ühendust? | Firestore'i SDK |

| Kes teab ühendatuid? | Firestore'i teenus haldab kuulajaid |

| Mis juhtub taasühendumisel? | SDK taastab ühenduse ja sünkroonib vaate |

| Mida sa maksad? | Tootmises dokumentide lugemiste, kirjutamiste ja muude kasutatud ressursside eest |

| Kus on piir? | Ühe dokumendi suurus on kuni 1 MiB |



\## Firestore'i piirangud



Firestore ei toeta SQL-i JOIN-päringuid ega sisseehitatud

täistekstiotsingut. Samuti ei ole võimalik teha suvalisi

koondamispäringuid nagu MongoDB konveieris.



CollectionGroup võimaldab pärida sama nimega

alamkollektsioone eri vanemdokumentide all.



\## Miks emulaator võib olla ohtlik?



Emulaator sobib rakenduse loogika kontrollimiseks,

kuid ei jõusta kõiki tootmiskeskkonna piiranguid.



Minu katses töötas komposiitindeksit nõudev päring

12 millisekundiga ilma indeksit nõudmata.

Tootmises tuleb vajalik indeks eraldi luua.



\## Kontrollimise tulemus



Java: 26.0.1

Firebase CLI: 15.39.0

Firestore Emulator: 127.0.0.1:8085

Projekt: piletikassa-demo



31 kontrolli OK

31/31 (100%)

