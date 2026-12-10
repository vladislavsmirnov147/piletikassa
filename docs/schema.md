\# Ülesanne 1 - andmeskeem, piirangud ja migratsioonid



\## MÕÕDETUD: proovisin igat piirangut RIKKUDA



&#x20;   sama e-post kaks korda          -> ER\_DUP\_ENTRY

&#x20;   sündmus olematus toimumiskohas  -> ER\_NO\_REFERENCED\_ROW\_2

&#x20;   sündmus, millel on 0 kohta       -> ER\_CHECK\_CONSTRAINT\_VIOLATED

&#x20;   SAMA KOHT KAKS KORDA MÜÜDUD      -> ER\_DUP\_ENTRY

&#x20;   kasutaja kustutamine, kellel ost -> ER\_ROW\_IS\_REFERENCED\_2



\### Täiendavad piirangute kontrollid



&#x20;   sama toimumiskoht kaks korda    -> ER\_DUP\_ENTRY

&#x20;   sündmus olematu korraldajaga    -> ER\_NO\_REFERENCED\_ROW\_2

&#x20;   negatiivne hind                 -> ER\_CHECK\_CONSTRAINT\_VIOLATED

&#x20;   sama istekoht kaks korda        -> ER\_DUP\_ENTRY

&#x20;   koht olematul sündmusel         -> ER\_NO\_REFERENCED\_ROW\_2

&#x20;   tellimus olematu kasutajaga     -> ER\_NO\_REFERENCED\_ROW\_2

&#x20;   pilet olematu tellimusega        -> ER\_NO\_REFERENCED\_ROW\_2

&#x20;   pilet olematu kohaga             -> ER\_NO\_REFERENCED\_ROW\_2

&#x20;   müüdud koha kustutamine          -> ER\_ROW\_IS\_REFERENCED\_2

&#x20;   tellimuse kustutamine piletiga   -> ER\_ROW\_IS\_REFERENCED\_2

&#x20;   sama koha korduv broneerimine    -> ER\_DUP\_ENTRY

&#x20;   olematu koha broneerimine        -> ER\_NO\_REFERENCED\_ROW\_2

&#x20;   broneering olematu kasutajaga    -> ER\_NO\_REFERENCED\_ROW\_2



\### PRIMARY KEY



| Veerg | Mõõdetud veakood |

|---|---|

| user.id | ER\_DUP\_ENTRY |

| venue.id | ER\_DUP\_ENTRY |

| event.id | ER\_DUP\_ENTRY |

| seat.id | ER\_DUP\_ENTRY |

| orders.id | ER\_DUP\_ENTRY |

| ticket.id | ER\_DUP\_ENTRY |

| hold.id | ER\_DUP\_ENTRY |

| schema\_version.v | ER\_DUP\_ENTRY |



Kõigis kaheksas tabelis proovisin lisada olemasoleva

primaarvõtmega rea. Andmebaas lükkas lisamise tagasi.



\### NOT NULL



| Tabel | Kontrollitud veerud | Mõõdetud veakood |

|---|---|---|

| user | email, name, password\_hash | ER\_BAD\_NULL\_ERROR |

| venue | name | ER\_BAD\_NULL\_ERROR |

| event | venue\_id, organizer\_id, name, starts\_at, seat\_count, price | ER\_BAD\_NULL\_ERROR |

| seat | event\_id, row\_no, seat\_no | ER\_BAD\_NULL\_ERROR |

| orders | user\_id, state | ER\_BAD\_NULL\_ERROR |

| ticket | order\_id, seat\_id | ER\_BAD\_NULL\_ERROR |

| hold | seat\_id, user\_id, expires\_at | ER\_BAD\_NULL\_ERROR |

| schema\_version | v, name | ER\_BAD\_NULL\_ERROR |



Kõigis 22 kontrollitud veerus lükkas andmebaas

NULL-väärtuse tagasi.



AUTO\_INCREMENT veerge kontrollisin primaarvõtmete

unikaalsuse kaudu.



\## Migratsioonid ja seeme on korratavad



&#x20;   migrate() kaks korda  -> jooksutatud \[1, 2], siis \[]

&#x20;   teine seeme           -> duplikaate 0

&#x20;   3. rida kustutatud    -> seeme tõi ta tagasi, kohti 12



\### Migratsioonide mõõdetud tulemused



| Käivitamine | Enne | Pärast | Jooksutatud migratsioonid |

|---|---:|---:|---|

| Esimene migrate() | 0 | 2 | \[1, 2] |

| Teine migrate() | 2 | 2 | \[] |



Esimesel käivitamisel rakendati mõlemad migratsioonid.

Teisel käivitamisel ei rakendatud ühtegi migratsiooni,

sest nende versioonid olid juba tabelis schema\_version.



\### Seemneandmete mõõdetud tulemused



| Tegevus | user | venue | event | seat |

|---|---:|---:|---:|---:|

| Esimene seed() | 1 | 1 | 1 | 12 |

| Teine seed() | 1 | 1 | 1 | 12 |

| Kolmas rida kustutatud | 1 | 1 | 1 | 8 |

| Kolmas seed() | 1 | 1 | 1 | 12 |



Seemneandmed sisaldavad korraldajat

organizer@piletikassa.ee, ühte toimumiskohta,

ühte sündmust ja 12 istekohta.



Istekohti on kolm rida, igas reas neli kohta.



Teine seed() ei tekitanud duplikaate.

Pärast kolmanda rea kustutamist jäi alles kaheksa kohta.

Kolmas seed() taastas neli puuduvat kohta.



\## Võõrvõtmed ja ON DELETE



| Veerg | Viidatud veerg | ON DELETE | Mõõdetud tulemus |

|---|---|---|---|

| event.venue\_id | venue.id | RESTRICT | ER\_ROW\_IS\_REFERENCED\_2 |

| event.organizer\_id | user.id | RESTRICT | ER\_ROW\_IS\_REFERENCED\_2 |

| seat.event\_id | event.id | CASCADE | 12 -> 0 |

| orders.user\_id | user.id | RESTRICT | ER\_ROW\_IS\_REFERENCED\_2 |

| ticket.order\_id | orders.id | RESTRICT | ER\_ROW\_IS\_REFERENCED\_2 |

| ticket.seat\_id | seat.id | RESTRICT | ER\_ROW\_IS\_REFERENCED\_2 |

| hold.seat\_id | seat.id | CASCADE | 1 -> 0 |

| hold.user\_id | user.id | RESTRICT | ER\_ROW\_IS\_REFERENCED\_2 |



Kõiki kaheksat võõrvõtit kontrollisin vanema rea

kustutamisega.



CASCADE kontrollid tegin transaktsioonides.

Pärast mõõtmist taastasin andmed ROLLBACK käsuga.



\## Mida kaitseb kohtade CASCADE ja korraldaja RESTRICT?



\### Kohtade CASCADE



Sündmuse kustutamisel kustutatakse automaatselt

selle sündmusega seotud istekohad, kui teised

piirangud kustutamist ei takista.



See väldib istekohtade jäämist andmebaasi ilma

sündmuseta.



Mõõdetud tulemus: kohtade arv vähenes 12-lt nullini.



Istekoha kustutamisel kustutatakse ka sellega seotud

ajutine broneering.



Mõõdetud tulemus: broneeringute arv vähenes ühelt nullini.



Müüdud istekohta kaitseb ticket.seat\_id RESTRICT.



\### Korraldaja RESTRICT



Korraldajat ei saa kustutada, kui temaga on seotud

vähemalt üks sündmus.



See kaitseb andmete terviklikkust ja väldib

sündmuste jäämist ilma korraldajata.



Mõõdetud tulemus: ER\_ROW\_IS\_REFERENCED\_2.



\## Mis juhtub, kui muuta juba jooksnud migratsiooni 1?



Vanas andmebaasis ei rakendata migratsiooni 1 muudatusi,

sest selle versioon on juba tabelis schema\_version.



Uues tühjas andmebaasis käivitatakse migratsioon 1

muudetud kujul.



Seetõttu võivad vana ja uue andmebaasi skeemid erineda,

kuigi migratsioonide versiooninumbrid on samad.



Juba jooksnud migratsioone ei tohiks muuta.

Andmeskeemi muutmiseks tuleb lisada uus migratsioon,

näiteks migratsioon 3.



\## Andmeskeem



| Tabel | Otstarve |

|---|---|

| user | Kasutajad ja korraldajad |

| venue | Sündmuste toimumiskohad |

| event | Sündmused |

| seat | Istekohad |

| orders | Tellimused |

| ticket | Müüdud piletid |

| hold | Ajutised broneeringud |

| schema\_version | Migratsioonide versioonid |



Migratsioon 1 loob kuus põhitabelit koos piirangutega.



Migratsioon 2 lisab tabeli hold: koht, ostja ja tähtaeg.



Indeks ix\_event\_starts\_at aitab otsida sündmusi

algusaja järgi.



Unikaalsuspiirang uq\_ticket\_seat takistab sama

istekoha mitmekordset müümist.



Andmeskeem asub failis db/migrations.js.

Eraldi schema.sql faili ei ole.



\## Andmebaasi seadistamine



Docker-konteineri asemel kasutasin kohalikku

MySQL Community Server 8.4.13 serverit.



| Seadistus | Väärtus |

|---|---|

| MySQL versioon | 8.4.13 |

| Host | 127.0.0.1 |

| Port | 3309 |

| Andmebaas | piletikassa |

| Sõltuvus | mysql2 |



Andmebaasi versiooni kontrollisin päringuga

SELECT VERSION().



\## Testimine



Õpetaja kontrollskript:



&#x20;   node materials/check-migrations.js



Mõõdetud tulemus:



&#x20;   23 kontrolli OK



Täiendav kontrollskript:



&#x20;   node materials/measure-schema.js



Mõõdetud lõpptulemus:



&#x20;   Andmebaasi lõppseis: user=1, venue=1, event=1, seat=12

&#x20;   Mõõtmised lõpetatud



Kontrollskriptid lähtestavad õppeandmebaasi tabelid.



\## Kokkuvõte



Andmeskeem on kirjeldatud kahe nummerdatud migratsioonina.

Andmebaasi piirangud kaitsevad andmete terviklikkust.



Migratsioonid ja seeme on korratavad.

Puuduvad istekohad taastatakse ilma duplikaatideta.



Õpetaja kõik 23 automaatkontrolli läbiti edukalt.

