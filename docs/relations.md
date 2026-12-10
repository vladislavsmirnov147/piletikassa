\# Ülesanne 4 - seotud andmed: JOIN või mitu päringut



\## MÕÕDETUD: 2001 sündmust, sama vastus kõigilt kolmelt



| strateegia   | päringuid | aeg    |

|--------------|-----------|--------|

| N+1          | 2002      | 166 ms |

| JOIN         | 1         | 5 ms   |

| kaks päringut| 2         | 7 ms   |



JOIN on 33,2 korda kiirem kui N+1.



Kõik kolm strateegiat tagastasid sama vastuse.

Kontrolliti nii ridade arvu kui ka sündmuste andmeid,

sealhulgas müüdud ja vabade kohtade arvu.



\## LEFT JOIN -> JOIN kaotas sündmused vaikselt



&#x20;   LEFT JOIN -> 2001 rida

&#x20;   JOIN      -> 1 rida

&#x20;   Kadunud sündmusi: 2000



LEFT JOIN säilitab ka sündmused, millel ei ole

andmebaasis veel ühtegi kohta.



Tavaline JOIN tagastab ainult sündmused, millel

on tabelis seat vähemalt üks vastav rida.



Piletikassas peab sündmus olema nähtav ka siis,

kui selle kohti ei ole veel loodud.



\## MÕÕDETUD: COUNT ja COUNT(DISTINCT)



Kasutajal on 3 tellimust ja 2 korraldatud sündmust.



&#x20;   bloat() -> { counted: 6, orders: 3, events: 2 }



| Loendus                  | Tulemus |

|--------------------------|---------|

| COUNT(orders.id)         | 6       |

| COUNT(event.id)          | 6       |

| COUNT(DISTINCT orders.id)| 3       |

| COUNT(DISTINCT event.id) | 2       |



Kahe üks-mitmele seose ühendamisel tekib

3 x 2 = 6 rida.



Iga tellimus kordub kaks korda ja iga sündmus

kolm korda.



COUNT loendab korduvaid ridu, kuid COUNT(DISTINCT)

loendab erinevaid identifikaatoreid.



\## Kui kasutaja ei korralda ühtegi sündmust



&#x20;   bloat() -> { counted: 3, orders: 3, events: 0 }



Kui kasutajal on kolm tellimust, kuid mitte ühtegi

korraldatud sündmust, on counted väärtus 3.



LEFT JOIN säilitab kõik kolm tellimust.

Sündmuse veergude väärtuseks jääb NULL.



COUNT(DISTINCT event.id) ei loenda NULL-väärtusi,

seega sündmuste arv on 0.



\## MÕÕDETUD: 10, 100 ja 2000 sündmust



| Lisatud sündmusi | Tegelik arv | N+1 päringuid | N+1 aeg | JOIN aeg | Kaks päringut | N+1 / JOIN |

|------------------|-------------|---------------|---------|----------|---------------|------------|

| 10               | 11          | 12            | 4 ms    | 1 ms     | 1 ms          | 4 korda    |

| 100              | 101         | 102           | 14 ms   | 1 ms     | 1 ms          | 14 korda   |

| 2000             | 2001        | 2002          | 166 ms  | 5 ms     | 7 ms          | 33,2 korda |



Andmebaasis oli enne mõõtmist üks näidissündmus.

Seetõttu oli tegelik sündmuste arv vastavalt

11, 101 ja 2001.



JOIN tegi igal mõõtmisel ühe päringu.

Kahe päringu strateegia tegi alati kaks päringut.



N+1 teeb kõigepealt ühe päringu sündmuste leidmiseks

ja seejärel iga sündmuse kohta eraldi päringu.



Sündmuste arvu kasvades suureneb ka päringute arv.

Iga päring nõuab andmebaasiga suhtlemist ja vastuse

ootamist.



JOIN teeb vajaliku töö ühe SQL-päringuga.

Seetõttu kasvab N+1 ja JOIN-i kiiruse erinevus

andmete hulga suurenemisel.



Väikeste andmehulkade mõõtmist mõjutab ka

mõõtmise täpsus.



Andmebaas töötab samas arvutis.

Üle võrgu võib erinevus olla veel suurem.



\## Strateegiate võrdlus



| Strateegia | Sobib | Ei sobi | Päringuid |

|------------|-------|---------|-----------|

| JOIN | Seotud andmed ja koondnäitajad | Mitme üks-mitmele seose ühendamine ilma korrektse loenduseta | 1 |

| kaks päringut | Seotud andmete eraldi laadimine | Väga suured IN-loendid | 2 |

| N+1 | Väikesed katsed ja võrdlus | Suured andmehulgad | N+1 |



Kahe päringu strateegia kasutab IN-klauslit

ja Map-i, et siduda tulemused rakenduses.



N+1 strateegiat kasutatakse siin võrdlemiseks,

mitte soovitatava tootmislahendusena.



\## Migratsiooni täiendamine



Lisati migratsioon 3, et orders.state saaks

vaikeväärtuse ka siis, kui INSERT-päringus

state-välja ei määrata.



Varem jooksnud migratsioone ei olnud vaja muuta.



&#x20;   before: 2

&#x20;   after: 3

&#x20;   ran: \[3]



\## Kontrollimine



&#x20;   node materials/check-relations.js



&#x20;   ROWS=10   -> 16 kontrolli OK

&#x20;   ROWS=100  -> 16 kontrolli OK

&#x20;   ROWS=2000 -> 16 kontrolli OK



Täiendavad mõõtmised:



&#x20;   node materials/measure-relations.js



Ajutised mõõtmisandmed eemaldatakse rollback()-iga.



\## Kokkuvõte



Kõik kolm strateegiat annavad sama tulemuse,

kuid nende päringute arv ja jõudlus erinevad.



LEFT JOIN säilitab ka seotud ridadeta sündmused.

COUNT(DISTINCT) aitab vältida topeltloendamist.



Piletikassas tuleb valida strateegia vastavalt

andmete seostele ja päringute arvule.



Kõik 16 kontrolli läbiti edukalt.

