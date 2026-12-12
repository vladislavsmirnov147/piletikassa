\# Ülesanne 3 - koondamiskonveier



\## MÕÕDETUD: 2000 dokumenti, sama vastus



Õpetaja näidis:



| konveier           | dokumente | indeksivõtmeid |

|--------------------|-----------|----------------|

| $group enne $match |      2000 |              0 |

| $match enne $group |         0 |            500 |



Mõlemad konveierid on koostatud sama tulemuse saamiseks.

Hea variandi puhul saab MongoDB kasutada indeksit.



Enda mõõtmised jäid tegemata, sest Windowsi turvapoliitika

blokeeris MongoDB käivitamise.



\## $lookup: 2000 sündmust, 200 piletit



&#x20;   ilma indeksita HashJoin \~35 ms  |  indeksiga IndexedLoopJoin \~40 ms



$lookup on MongoDB-s sarnane SQL-i JOIN-iga.

Server ühendab sündmused ja piletid ühe päringu sees.



See ei ole N+1 probleem, sest rakendus ei tee iga

sündmuse kohta eraldi päringut.



Indeks ei tähenda alati kiiremat päringut.

Ühendamise strateegia valib server.



Enda $lookup mõõtmised jäid tegemata.



\## Piirid



&#x20;   dokument  16 MB  |  etapp  100 MB  |  tulemus  KURSOR



Dokumendi piir on 16 MB.

Koondamisetapi tavapärane mälupiir on 100 MB.

Mõned etapid saavad vajadusel kasutada ketast.

Suurt tulemust on mõistlik lugeda kursoriga.



\## Konveier või loendur dokumendis



| olukord | valik |

|---------|-------|

| Vabade kohtade arv sündmuselehel | counter in document |

| Päevane müügiaruanne | pipeline |

| Keskmine hind linnade kaupa | pipeline |

| Müüdud piletite arv igal lugemisel | counter in document |

| Kuu müügiaruanne | pipeline |



Kui sama arvu vajatakse pidevalt, on dokumendis olev

loendur odavam. Loendurit tuleb aga iga muudatuse

korral õigesti uuendada.



Kui koondit vajatakse harva, on mõistlik kasutada

konveierit.



Minu lahenduses on sagedase lugemise piir 100 korda

päevas.



\## Miks $match peab olema esimene?



Kui $match on enne $group-i, saab filter kasutada

algsete dokumentide indeksit.



Halvas variandis rühmitatakse kõigepealt kõik

sündmused ja alles siis valitakse Tartu.



Heas variandis valitakse kõigepealt Tartu sündmused

ja rühmitatakse ainult vajalikud andmed.



Sama vastuse saamiseks tuleb teha vähem tööd.



\## Miks toArray() võib mälu täita?



toArray() loeb kõik tulemused korraga massiivi.

Kui dokumente on palju, võib rakenduse mälu täis saada.



Kursor võimaldab dokumente ükshaaval töödelda.

Seetõttu kasutan aggregateAsStream() funktsioonis

for await ... of tsüklit.



\## Kontrollitud ilma andmebaasita



&#x20;   citySummary: $match -> $group -> $sort -> $project

&#x20;   GOOD\_ORDER: true

&#x20;   BAD\_ORDER: false, $match on 2. etapp

&#x20;   5000 lugemist päevas: counter in document

&#x20;   1 lugemine päevas: pipeline

&#x20;   dokument: 16777216 B

&#x20;   etapp: 104857600 B

&#x20;   tulemus: cursor



\## Kokkuvõte



Sain aru, et konveieri etappide järjekord mõjutab

päringu jõudlust. Sama tulemuse saab erineva hinnaga.



Sageli loetava väärtuse jaoks sobib loendur,

harvem vajatava aruande jaoks konveier.

