\# Ülesanne 3 - repositoorium ja CRUD läbi API



\## MÕÕDETUD: kus on piir 404 ja 200 vahel



&#x20;   findById(999999)                 -> null    404

&#x20;   update(999999, {price: 1})       -> null    404

&#x20;   update(id, {price: sama})        -> objekt  200

&#x20;   update(id, {password\_hash: "x"}) -> objekt, väli EI jõudnud SQL-i

&#x20;   remove(id) teist korda           -> false   404



HTTP olekukoodid näitavad, kuidas API peaks repositooriumi

tulemusi tõlgendama. Katsed tehti repositooriumi meetoditega.



\## DECIMAL on sõne, kuni sina ta arvuks teed



&#x20;   "24.00" + 2 -> "24.002"

&#x20;   24 + 2      -> 26



&#x20;   price enne rowToEvent-i  -> "24.00" (string)

&#x20;   price pärast rowToEvent-i -> 24 (number)



Teisendust kontrollisin typeof-i abil näidisrea peal.



\## MÕÕDETUD: olemasoleva rea muutmine



&#x20;   Sama price uuesti       -> objekt: true

&#x20;   price                   -> 19.5

&#x20;   Tundmatu password\_hash  -> objekt: true

&#x20;   password\_hash objektis  -> false

&#x20;   seat\_count sisendis     -> seatCount jäi 40



Sama väärtusega uuendamine ei tähenda, et rida puudub.

Olemasoleva sündmuse muutmisel tagastatakse terve objekt.



Tundmatud väljad jäetakse vahele. SQL-i veerunimed

valitakse lubatud väljade nimekirjast, mitte kasutaja sisendist.



\## MÕÕDETUD: kustutamine



&#x20;   remove(id) esimene kord -> true

&#x20;   remove(id) teine kord   -> false



Esimesel korral leiti ja kustutati sündmus.

Teisel korral sündmust enam ei olnud.



\## Viie välja teisendamine



| Kuju baasis | Kuju rakenduses | Miks |

|---|---|---|

| price (DECIMAL) | price (number) | Arvutused arvudega |

| starts\_at | startsAt | JavaScripti camelCase |

| seat\_count | seatCount | JavaScripti camelCase |

| venue\_name | venue.name | Seotud andmed ühes objektis |

| venue\_city (päringu alias) | venue.city | Ühtne objekti struktuur |



Praeguses andmeskeemis puudub venue.city veerg.

Repositoorium kasutab venue\_city ajutise väärtusena

toimumiskoha nime. See ei ole tegelik linna nimi.

Tegeliku linna salvestamiseks oleks vaja uut migratsiooni.



\## Miks peab teisendus olema ühes kohas?



Kui iga repositooriumi meetod teisendaks andmebaasi

rea ise, võiksid meetodid tagastada erineva kujuga objekte.



Näiteks võiks findAll() tagastada hinna sõnena,

aga findById() arvuna. See tekitaks rakenduses vigu.



rowToEvent() tagab, et kõik sündmused tagastatakse

ühesuguse struktuuri ja andmetüüpidega.



\## Miks price teisendatakse repositooriumis, mitte kliendis?



Andmebaasi DECIMAL-väärtus võib mysql2 kaudu tulla sõnena.



Repositoorium teisendab selle arvuks enne andmete

edastamist teenusele või kliendile.



Nii ei pea iga klient teadma andmebaasi sisemist

andmetüüpi ega tegema sama teisendust uuesti.



\## Repositooriumi meetodid



| Meetod | Ülesanne |

|---|---|

| findAll() | Otsing, sorteerimine ja lehekülgedeks jagamine |

| readTotal() | Kirjete koguarv eraldi SQL-päringuga |

| findById(id) | Ühe sündmuse leidmine |

| add(data) | Uue sündmuse lisamine ja terve objekti tagastamine |

| update(id, change) | Lubatud väljade osaline muutmine |

| remove(id) | Sündmuse kustutamine |



Otsing, sorteerimine ja lehekülgedeks jagamine

toimuvad andmebaasis, mitte JavaScripti massiivis.



readTotal() kasutab eraldi COUNT-päringut.



\## SQL-i turvalisus



Päringute väärtused edastatakse parameetritena.



Sorteerimiseks kasutatakse lubatud väljade nimekirja.



update() kasutab rakenduse väljade ja SQL-i veerunimede

kindlat vastavust. Kasutaja ei saa määrata suvalist

SQL-i veerunime.



SQL asub repositooriumis. Teenus kutsub repositooriumi

meetodeid ega pea teadma andmebaasi tabelite struktuuri.



\## Kontrolltestid



&#x20;   node materials/check-repo.js

&#x20;   32 kontrolli OK



&#x20;   node materials/measure-repo.js

&#x20;   Mõõtmised lõpetatud



Kõik 32 etteantud kontrolli läbiti edukalt.



\## Kokkuvõte



Repositoorium eraldab andmebaasi päringud rakenduse

äriloogikast. Andmete teisendamine toimub ühes kohas,

päringud on parameetriseeritud ning CRUD-meetodid

tagastavad ühtlase kujuga tulemusi.

