\# Ülesanne 6 - jõudlus rakenduse vaates



\## MÕÕDETUD: EXPLAIN 2001 rea peal



| Päring | type | key | rows | Extra |

|---|---|---|---:|---|

| LIKE '%kontsert%' | ALL | NULL | 2001 | Using where |

| starts\_at > ? ORDER BY starts\_at LIMIT 10 | range | ix\_event\_starts\_at | 1166 | Using where; Using index |

| ORDER BY price LIMIT 10 | ALL | NULL | 2001 | Using filesort |

| YEAR(starts\_at) = 2026 | index | ix\_event\_starts\_at | 2001 | Using where; Using index |





LIKE '%kontsert%'

\-> type=ALL, kõik read käiakse läbi.



starts\_at > ? ORDER BY starts\_at LIMIT 10

\-> type=range, indeks töötab.



ORDER BY price LIMIT 10

\-> Using filesort, sortimiseks indeksit ei kasutata.



YEAR(starts\_at) = 2026

\-> type=index, ridu 2001. LÕKS!



Kui key on täidetud, ei tähenda see automaatselt,

et päring otsib indeksist.



type=index tähendab terve indeksi läbimist.

type=range tähendab otsimist indeksi vahemikust.



EXPLAIN-i rows näitab optimeerija hinnangut

läbivaadatavate ridade arvule, mitte tingimata

tegelikult loetud ridade arvu.



\## indexUsed: sama kuu kahel kujul



MONTH(starts\_at) = 3

\-> ei otsi, type=index, rows=2001.



starts\_at >= ? AND starts\_at < ?

\-> otsib, type=range, rows=167.



Mälus lõikamine 4 ms, andmebaasis 2 ms (2001 rida).



\## MÕÕDETUD: viis starts\_at tingimust



| Tingimus | indexUsed | type | key | rows |

|---|---|---|---|---:|

| MONTH(starts\_at) = 3 | false | index | ix\_event\_starts\_at | 2001 |

| starts\_at >= '2026-03-01' AND starts\_at < '2026-04-01' | true | range | ix\_event\_starts\_at | 167 |

| YEAR(starts\_at) = 2026 | false | index | ix\_event\_starts\_at | 2001 |

| starts\_at > '2026-06-01' | true | range | ix\_event\_starts\_at | 1166 |

| starts\_at = '2026-03-01 00:00:00' | true | ref | ix\_event\_starts\_at | 1 |



\## Kuidas kirjutada MONTH ümber?



Vale variant:



&#x20;   SELECT id

&#x20;   FROM event

&#x20;   WHERE MONTH(starts\_at) = 3;



Indeksist otsiv variant 2026. aasta märtsi jaoks:



&#x20;   SELECT id

&#x20;   FROM event

&#x20;   WHERE starts\_at >= '2026-03-01'

&#x20;     AND starts\_at < '2026-04-01';



Funktsioon MONTH rakendatakse igale väärtusele.

Seetõttu ei saa andmebaas kasutada tavalist

starts\_at indeksit vahemikust otsimiseks.



Vahemiku kasutamisel saab andmebaas leida

sobivad väärtused otse indeksist.



EXPLAIN-i mõõdetud hinnangud:



\- MONTH: 2001 rida.

\- Vahemik: 167 rida.

\- Erinevus: 2001 - 167 = 1834 rida.

\- Vähenemine: ligikaudu 91,65%.

\- Läbivaadatavate ridade hinnang on ligi 12 korda väiksem.



MONTH(starts\_at) = 3 otsib märtsikuu sündmusi

kõikidest aastatest.



Vahemik otsib ainult 2026. aasta märtsi sündmusi.

Seega tuleb vahemiku valimisel arvestada aastaga.



\## MÕÕDETUD: filtreerimine mälus ja andmebaasis



| Variant | Aeg |

|---|---:|

| listWRONG | 4 ms |

| list | 2 ms |



Mõlemad variandid tagastasid 20 rida ja sama

kogusumma.



Minu mõõtmisel oli list kaks korda kiirem.



listWRONG toob kõik 2001 sündmust Node.js-i

mällu ning filtreerib ja lõikab tulemuse seal.



list kasutab andmebaasis WHERE, ORDER BY,

LIMIT ja OFFSET tingimusi.



Andmebaas tagastab rakendusele ainult vajaliku

lehekülje read ja kogusumma.



Peamine erinevus ei ole ainult mõõdetud aeg,

vaid andmete liikumine ja mälukasutus.



Suurema tabeli puhul kasvab listWRONG-i

mälukasutus koos tabeli suurusega.



\## MÕÕDETUD: leheküljed ei korda ridu



| Mõõdik | Tulemus |

|---|---:|

| Esimese ja teise lehekülje read kokku | 20 |

| Unikaalsed ID-d | 20 |

| Korduvad read | 0 |

| Kursoriga korduvad read | 0 |



Päring kasutab täielikku järjestust:



&#x20;   ORDER BY starts\_at ASC, id ASC



Kui mitmel sündmusel on sama algusaeg,

määrab id nende omavahelise järjekorra.



Kursoripõhine lehekülg kasutab tingimust:



&#x20;   WHERE starts\_at > ?

&#x20;      OR (starts\_at = ? AND id > ?)

&#x20;   ORDER BY starts\_at ASC, id ASC

&#x20;   LIMIT ?



Kursor küsib järgmised read pärast viimase

rea võtit.



Ainult starts\_at kasutamine võib jätta sama

algusajaga sündmused vahele või neid korrata.



Õpetaja kontroll läbis kogu tabeli kursoriga.

Kõik read läbiti täpselt üks kord ja õiges

järjekorras.



\## Indeksi vasakpoolne prefiks



| Indeks | Päringu veerud | uses | columnsUsed | full |

|---|---|---|---:|---|

| (a, b) | (a) | true | 1 | false |

| (a, b) | (b) | false | 0 | false |

| (a, b) | (a, b) | true | 2 | true |

| (a, b, c) | (a, c) | true | 1 | false |



Liitindeksi kasutamine algab vasakpoolsest

veerust.



Kui vajalik prefiksi veerg puudub, ei saa

järgmisi veerge tavapärase järjestikuse

indeksiprefiksina kasutada.



\## MÕÕDETUD: üks koondpäring või kolm päringut



| Variant | Päringute arv | Aeg |

|---|---:|---:|

| COMBINED\_QUERY | 1 | 1 ms |

| Kolm eraldi päringut | 3 | 1 ms |



Minu mõõtmisel olid mõlemad variandid 1 ms.



Seega ei näidanud see mõõtmine koondpäringu

ajalist eelist.



Koondpäringu eelis on väiksem päringute arv

ja võimalus arvutada mitu näitajat ühe

tabeli läbimisega.



SUM(CASE WHEN ...) võimaldab arvutada

erinevaid koguseid ühe päringu sees.



Kolm eraldi päringut vajavad kolme suhtlust

andmebaasiga ja võivad samu andmeid korduvalt

läbi vaadata.



Suurema andmemahu või võrguviivituse korral

võib koondpäring olla kiirem.



\### Koondpäringu tulemus



| Väli | Väärtus |

|---|---:|

| events | 2001 |

| upcoming | 166 |

| past | 1835 |

| seats | 401012 |

| average\_price | 54.130435 |



Kontroll:



166 + 1835 = 2001



Tulevaste ja toimunud sündmuste summa

võrdub kõikide sündmuste arvuga.



\## EXPLAIN-i tõlgendamine



| Näitaja | Tähendus |

|---|---|

| type=ALL | Täielik tabeli skaneerimine |

| type=index | Täielik indeksi skaneerimine |

| type=range | Indeksi vahemikust otsimine |

| type=ref | Indeksist väärtuse järgi otsimine |

| key | Kasutatud indeksi nimi |

| rows | Hinnang läbivaadatavate ridade arvule |

| Using filesort | Täiendav sortimine |

| Using temporary | Ajutise tabeli kasutamine |

| Using index | Vajalikud andmed saadakse indeksist |



Using index ei tähenda automaatselt,

et päring teeb indeksist efektiivset otsingut.



explainPlan kontrollib type, key ja Extra

väärtusi ning tagastab vajalikud hoiatused.



\## Kontrollimine



node materials/check-performance.js



Tulemus: 29 kontrolli OK



node materials/measure-performance.js



Mõõtmise ajal oli andmebaasis 2001 sündmust.



Pärast mõõtmist eemaldati kõik 2000 ajutist

sündmust.



\## Kokkuvõte



Andmebaasis filtreerimine vähendab rakenduse

mälukasutust ja andmete liikumist.



Indeksi olemasolu ei taga automaatselt

efektiivset päringut.



EXPLAIN aitab kontrollida, kuidas andmebaas

päringut tegelikult planeerib.



Kuupäeva vahemik võimaldab indeksist otsida

efektiivsemalt kui funktsioon veeru ümber.



Täielik järjestus ja korrektne kursor väldivad

ridade kordumist ja vahelejätmist.



Koondpäring vähendab andmebaasipäringute arvu.

