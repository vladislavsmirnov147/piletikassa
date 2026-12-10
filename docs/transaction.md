\# Ülesanne 5 - tehing: sada ostjat, üks koht



\## MÕÕDETUD: 100 samaaegset ostu, 1 vaba koht



| kood | indeks | piletit | keeldus | viset |

|---|---|---:|---:|---:|

| buyWRONG | on | 1 | 0 | 99 |

| buyWRONG | EI OLE | 100 | 0 | 0 |

| buy (FOR UPDATE) | on | 1 | 99 | 0 |



\## FOR UPDATE ei muuda ühtki VÄLIST arvu



lukuga -> teine tehing saab ER\_LOCK\_NOWAIT



lukuta -> teine tehing saab rea kätte (õpetaja võrdluskatse)



lahtine tehing 300 ms -> teine ostja ootas 305 ms



Minu mõõtmisel sai ainult üks ostja pileti.

Ülejäänud 99 ostjat said korrektse ärilise vastuse:

"koht on müüdud".



FOR UPDATE lukustab koha enne pileti kontrollimist

ja kirjutamist. Unikaalne indeks kaitseb andmeid

ka siis, kui rakenduse koodis on viga.



\## Unikaalse indeksi eemaldamine



Indeksi uq\_ticket\_seat otsene eemaldamine põhjustas

vea ER\_DROP\_INDEX\_FK, sest võõrvõti vajab indeksit.



Kõigepealt lisati ajutine indeks ix\_temp\_seat.

Seejärel eemaldati unikaalne indeks.



Ilma unikaalse indeksita müüdi üks koht 100 korda.



Pärast katset taastati uq\_ticket\_seat ja eemaldati

ajutine indeks ix\_temp\_seat.



\## Mida nägid buyWRONG-i 99 ostjat?



Kui unikaalne indeks oli alles, õnnestus ainult

ühel ostjal pilet saada.



Ülejäänud 99 ostjat said ER\_DUP\_ENTRY erindi,

mitte korrektse ärilise keeldumise.



Kui erindit ei töödelda, võib kasutaja saada

HTTP 500 vastuse.



translateError muudab duplikaadi HTTP 409

vastuseks ja tuvastab välja seat.



Andmebaasi piirang kaitses andmeid, kuid vale

rakenduse kood ei taganud head kasutajakogemust.



\## Lukustuse ooteaeg



| Mõõdik | Tulemus |

|---|---:|

| Esimese tehingu ooteaeg | 300 ms |

| Teise ostja tegelik ooteaeg | 305 ms |

| innodb\_lock\_wait\_timeout | 50 s |



Kui esimene tehing hoiab lukku kauem kui

innodb\_lock\_wait\_timeout, võib teine ostja saada

ER\_LOCK\_WAIT\_TIMEOUT vea.



Minu andmebaasis on piirang 50 sekundit.



translateError käsitleb seda korratava veana

HTTP 503 vastusega.



Rakendus peab ebaõnnestunud tehingu tagasi

veeretama ja ühenduse vabastama.



50 sekundi ületamise katset eraldi ei tehtud.

Piirangu väärtus loeti andmebaasist.



\## MÕÕDETUD: vastassuunas ostud



Viis kohapaari osteti korraga mõlemast suunast.



| Mõõdik | Tulemus |

|---|---:|

| lock\_deadlocks enne | 1 |

| lock\_deadlocks pärast | 1 |

| Uued ummikseisud | 0 |

| Õnnestunud ostud | 5 |

| Keeldumised | 5 |

| Erindid | 0 |

| Müüdud piletid | 10 |



orderLocks eemaldab korduvad ID-d ja järjestab

kohad kasvavas järjekorras.



Kõik tehingud lukustavad kohad samas järjekorras.

Seetõttu ei tekkinud selles katses ummikseisu.



buyMany ostab mitu kohta ühe tehinguna.

Kui üks koht on juba müüdud, ei müüda ka teisi

sama ostu kohti.



Ummikseisu korral korratakse tervet tehingut,

mitte ainult ühte SQL-lauset.



\## MÕÕDETUD: kuus andmebaasi veakoodi



| Veakood | Vea põhjustanud SQL-lause | HTTP | kind | retryable |

|---|---|---:|---|---|

| ER\_DUP\_ENTRY | INSERT INTO ticket (order\_id, seat\_id) VALUES (?, ?) | 409 | duplicate | false |

| ER\_NO\_REFERENCED\_ROW\_2 | INSERT INTO orders (user\_id, state) VALUES (?, ?) | 422 | missing\_reference | false |

| ER\_ROW\_IS\_REFERENCED\_2 | DELETE FROM user WHERE id = ? | 409 | referenced | false |

| ER\_CHECK\_CONSTRAINT\_VIOLATED | UPDATE event SET seat\_count = 0 | 422 | constraint | false |

| ER\_DATA\_TOO\_LONG | UPDATE orders SET state = ? WHERE id = ? | 422 | too\_long | false |

| ER\_BAD\_FIELD\_ERROR | SELECT nonexistent\_column FROM ticket | 500 | unknown | false |



Kõik kuus viga kutsuti esile failiga

materials/measure-transaction.js.



Duplikaadi korral tagastas translateError

lisaks field: seat.



Puuduva viite katses kasutati olematut kasutaja ID-d.



Liiga pika väärtuse katses kasutati 100 märgi

pikkust väärtust orders.state veerus.



Tundmatu veakood ER\_BAD\_FIELD\_ERROR sai

vaikimisi HTTP 500 vastuse.



Katsete käigus tehtud muudatused veeretati tagasi.



\## Mis kuulub tehingusse?



| Tehingu sees | Tehingust väljas |

|---|---|

| SELECT ... FOR UPDATE | HTTP-päring |

| INSERT | Makseteenuse päring |

| UPDATE | E-kirja saatmine |

| DELETE | Kasutaja sisendi ootamine |

| COMMIT või ROLLBACK | Andmete valideerimine |



Tehing peab olema võimalikult lühike.



Välise teenuse vastuse ootamine tehingu sees

pikendab lukustuse kestust ja sunnib teisi

ostjaid ootama.



Ühendus vabastatakse finally-plokis ka vea korral.



\## Kontrollimine



node materials/check-transaction.js



Tulemus: 35 kontrolli OK



node materials/measure-transaction.js



Tulemus: kuus andmebaasi viga mõõdetud,

viis kohapaari müüdud, null uut ummikseisu.



\## Kokkuvõte



Unikaalne indeks kaitseb andmete terviklikkust.



Tehing tagab, et kõik vajalikud muudatused

õnnestuvad koos või veeretatakse tagasi.



FOR UPDATE võimaldab samaaegseid oste

turvaliselt järjestada.



translateError muudab andmebaasi vead

arusaadavateks vastusteks.



Lukkude ühesugune järjekord vähendab

ummikseisude tekkimise võimalust.

