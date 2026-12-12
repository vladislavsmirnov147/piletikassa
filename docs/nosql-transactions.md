\# Ülesanne 5 - tehingud ja pakktoimingud



\## 100 samaaegset ostu, 1 vaba koht



Oodatavad tulemused:



| kood               | kohti | loendur | "ok" vastust |

|--------------------|-------|---------|--------------|

| buyWRONG           |     1 |      99 |           99 |

| buySeat (filtris)  |     1 |       1 |            1 |



Vale lahenduse puhul märgitakse üks koht müüduks,

kuid loendurit suurendatakse mitu korda.



Õige lahenduse puhul saab ainult üks ostja

positiivse vastuse.



\## Üksik mongod ei toeta tehinguid – ja veateade eksitab



&#x20;   "add retryWrites=false"  -> ei lahenda probleemi

&#x20;   tegelik parandus         -> --replSet rs0



retryWrites=false ei muuda üksikut MongoDB serverit

replikatsioonikomplektiks.



Tehingute kasutamiseks on vaja replikatsioonikomplekti

ja selle initsialiseerimist.



\## Miks buyWRONG on vale?



Kui mitu ostjat loevad korraga sama vaba kohta,

võivad nad kõik arvata, et koht on saadaval.



Koht märgitakse müüduks, kuid loendurit suurendatakse

mitu korda. Selle tõttu ei vasta loendur tegelikule

müüdud kohtade arvule.



&#x20;   buyWRONG -> loe, siis kirjuta

&#x20;   buySeat  -> tingimus on filtris



\## Miks üks dokument ei vaja tehingut?



MongoDB ühe dokumendi uuendamine on atomaarne.



Funktsioonis buySeat asub tingimus sold: false

otse päringu filtris, mitte if-lauses.



Koha märkimine ja loenduri suurendamine toimuvad

ühe updateOne käsuga.



MySQL-is kasutasin FOR UPDATE lukustamist.

MongoDB puhul piisab siin ühe dokumendi atomaarsusest.



\## Tehing ja tagasiveeretus



Oodatav käitumine:



&#x20;   esimene koht on vaba    -> märgitakse müüduks

&#x20;   teine koht on müüdud    -> visatakse erind

&#x20;   kogu tehing             -> rollback

&#x20;   esimene koht            -> jääb vabaks

&#x20;   uus ostudokument        -> ei teki



Funktsioonis buyInTwoPlaces kasutan withTransaction.



Kui teise koha ostmine ebaõnnestub, tuleb ka esimese

koha muudatus tagasi veeretada.



Ainult ok: false tagastamine ei katkesta tehingut.

Erindi viskamine katkestab tehingu ja põhjustab

tagasiveeretuse.



\## Pakktoiming ei ole tehing



Oodatav käitumine:



&#x20;   esimene kirje  -> sobitub

&#x20;   teine kirje    -> sobitub

&#x20;   kolmas kirje   -> ei sobitu



&#x20;   sobitunud      -> 2

&#x20;   vigu           -> 0

&#x20;   tagasiveeretus -> EI OLE



Funktsioonis batchUpdate kasutan bulkWrite käsku.



Puuduv dokument ei ole updateOne puhul viga.

Esimesed kaks muudatust jäävad alles.



bulkWrite on atomaarne iga dokumendi kohta,

aga mitte dokumentide vahel.



\## Pakk versus tehing



| Omadus          | Pakk (bulkWrite)         | Tehing (withTransaction) |

|-----------------|--------------------------|--------------------------|

| Atomaarsus      | Ühe dokumendi piires     | Kõik või mitte midagi    |

| Tagasiveeretus  | EI OLE                   | ON                       |

| Dokumentide arv | Mitu dokumenti          | Mitu dokumenti           |

| Vea korral      | Osa muudatusi jääb alles | Tehing tühistatakse      |

| Jõudlus         | Vähem võrgupäringuid     | Suurem üldkulu           |

| Kasutus         | Massiline uuendamine    | Seotud andmete muutmine  |



\## CAP



&#x20;   C -> Consistency ehk kooskõla

&#x20;   A -> Availability ehk käideldavus

&#x20;   P -> Partition tolerance ehk võrgupartitsioonide taluvus



P EI OLE valik, sest võrgukatkestus võib alati juhtuda.



Võrgupartitsiooni korral tuleb valida tugeva

kooskõla ja käideldavuse vahel.



\## Miks vabade kohtade arv EI TALU lõppkooskõla?



&#x20;   free seats -> EI TOLERI viivitust

&#x20;   views      -> TOLERIB viivitust



Vabade kohtade arvu põhjal tehakse OTSUS.



Kui ostja näeb aegunud andmeid, võib ta proovida

osta kohta, mis on juba müüdud.



Ostu kinnitamisel tuleb alati kontrollida koha

tegelikku saadavust.



Vaatamiste loendur võib olla ajutiselt ebatäpne,

sest selle põhjal ei kinnitata piletiostu.



\## Kontrollimise tulemus



| Kontroll                   | Tulemus       |

|----------------------------|---------------|

| BATCH\_VS\_TX.batch.rollback | EI OLE        |

| CAP.P                      | EI OLE valik  |

| free seats                 | allows: false |

| free seats põhjus          | OTSUS         |

| views                      | allows: true  |



Andmebaasita kontrollitud tingimused: 5/5.



\## Kokkuvõte



Ühe dokumendi puhul piisab atomaarsest uuendamisest,

kui vajalik tingimus asub päringu filtris.



Mitme seotud dokumendi muutmiseks kasutan tehingut,

mis tagab kõik-või-mitte-midagi põhimõtte.



Pakktoiming sobib suure hulga dokumentide

uuendamiseks, kuid ei taga ühist tagasiveeretust.

