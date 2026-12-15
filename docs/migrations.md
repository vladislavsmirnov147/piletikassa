\# Ülesanne 5 - migratsioonid ja tagasipööramine



\## MÕÕDETUD: idempotentsus



&#x20;   esimene jooks   rakendas 2

&#x20;   teine jooks     rakendas 0, jättis 2 vahele



Proovijooksu tegelik väljund:



&#x20;   esimene jooks: rakendatud 2;

&#x20;   TEINE jooks samade failidega:

&#x20;   rakendatud 0, vahele jäetud 2



Migratsioonide kontrollimiseks

kasutasin MySQL-i andmebaasi

piletikassa\_deploy.



Esimesel käivitamisel rakendati

kaks migratsiooni.



| Number | Migratsioon |

|---|---|

| 1 | Algne skeem |

| 2 | Telefoni veeru lisamine |



Esimene migratsioon lõi tabelid

customer ja orders.



Teine migratsioon lisas

customer tabelisse veeru phone.



Teisel käivitamisel ei rakendatud

ühtegi migratsiooni uuesti.



See näitab migratsioonide

idempotentsust.



Juurutamist saab korrata

ilma juba rakendatud migratsioone

uuesti käivitamata.



\## Migratsioonide kolm reeglit



1\. Migratsioonid on failis ja hoidlas.

2\. Migratsioonid on järjestatud ja rakendatakse üks kord.

3\. Migratsioonide olek on andmebaasis kirjas.



Minu lahenduses kasutatakse

tabelit schema\_version.



See sisaldab migratsiooni numbrit,

nime ja rakendamise aega.



Enne migratsiooni rakendamist

kontrollitakse, kas vastav number

on juba andmebaasis olemas.



See seostub C09 Ex1 ülesandes

kasutatud migratsioonide mustriga.



\## MÕÕDETUD: laiendav vs ahendav



&#x20;   ADD COLUMN NULL

&#x20;       vana kood WORKS

&#x20;       uus kood WORKS



&#x20;   RENAME COLUMN

&#x20;       vana kood ER\_BAD\_FIELD\_ERROR



Proovijooksu tegelik väljund:



&#x20;   pärast LAIENDAVAT migratsiooni:

&#x20;   vana kood WORKS, uus kood WORKS



&#x20;   pärast veeru ÜMBERNIMETAMIST:

&#x20;   vana kood ER\_BAD\_FIELD\_ERROR



Laiendava migratsiooni puhul

lisatakse andmebaasi uus veerg

ilma vana struktuuri eemaldamata.



Katsetuses kasutatud käsk:



&#x20;   ALTER TABLE customer

&#x20;   ADD COLUMN phone VARCHAR(30) NULL;



Vana kood kasutas päringut:



&#x20;   SELECT name, email FROM customer;



Uus kood kasutas päringut:



&#x20;   SELECT name, email, phone FROM customer;



Mõlemad päringud töötasid

pärast migratsiooni rakendamist.



See võimaldab vanal ja uuel

rakenduse versioonil korraga töötada.



\## Ahendav migratsioon



Katsetuses nimetati email

veerg ümber email\_address veeruks.



&#x20;   ALTER TABLE customer

&#x20;   RENAME COLUMN email TO email\_address;



Pärast seda ei töötanud

vana koodi päring enam.



MySQL tagastas vea:



&#x20;   ER\_BAD\_FIELD\_ERROR



Vana kood otsis veergu email,

mida andmebaasis enam ei olnud.



Pärast veeru nime taastamist

töötas vana päring uuesti.



See näitab, miks veeru

ümbernimetamine on juurutamise

ajal ohtlik.



\## Migratsioonide ohutus



| Muudatus | Juurutuse ajal ohutu | Põhjus |

|---|---|---|

| ADD COLUMN NULL | Jah | Vana kood saab edasi töötada |

| ADD COLUMN NOT NULL ilma DEFAULT-ita | Ei | Vana kood ei anna uuele veerule väärtust |

| CREATE TABLE | Üldjuhul jah | Olemasolev struktuur säilib |

| RENAME COLUMN | Ei | Vana veeru nimi kaob |

| DROP COLUMN | Ei | Vana kood võib veergu vajada |

| DROP TABLE | Ei | Vana kood võib tabelit vajada |



Funktsioon isSafeDuringDeploy()

kontrollib SQL-käsu võimalikku

mõju vana koodi tööle.



Funktsioon tagastab otsuse

ja ohtliku muudatuse põhjused.



Tegemist on lihtsustatud

SQL-käskude kontrolliga.



Ka laiendav muudatus võib

suure tabeli puhul põhjustada

lukustamist või jõudlusprobleeme.



\## Laienda-ahenda: neli sammu



Minu lahenduses koosneb

EXPAND\_CONTRACT neljast sammust.



\### 1. Laienda skeemi



Lisa uus veerg vana veergu

eemaldamata.



&#x20;   email

&#x20;   email\_address



Mõlemad veerud on olemas.



\### 2. Esimene juurutus



Juuruta ühilduv rakenduse versioon.



Täida uus veerg olemasolevate

andmete põhjal.



Uued muudatused kirjutatakse

vajaduse korral mõlemasse veergu.



\### 3. Teine juurutus



Juuruta rakenduse versioon,

mis kasutab ainult uut veergu.



Kontrolli, et vana rakenduse

versioon enam ei tööta.



\### 4. Kolmas juurutus



Eemalda vana veerg alles siis,

kui ükski töötav rakenduse

versioon seda enam ei vaja.



&#x20;   DROP COLUMN email



Nii saab andmebaasi struktuuri

muuta järk-järgult.



Laienda enne koodi,

ahenda pärast vana koodi kadumist.



\## MÕÕDETUD: tagasipööramine



&#x20;   telefon = 5123456

&#x20;       -> tagasi

&#x20;       -> uuesti

&#x20;       -> telefon = null



&#x20;   struktuur tuli tagasi, ANDMED MITTE



Proovijooksu tegelik väljund:



&#x20;   veerg tagasi pööratud ja uuesti

&#x20;   lisatud: telefon = null



Enne migratsiooni tagasipööramist

oli kliendi telefoninumber

andmebaasis olemas.



&#x20;   phone = 5123456



Tagasipööramise käigus eemaldati

phone veerg.



&#x20;   ALTER TABLE customer

&#x20;   DROP COLUMN phone;



Seejärel rakendati migratsioon

uuesti.



&#x20;   ALTER TABLE customer

&#x20;   ADD COLUMN phone VARCHAR(30) NULL;



Veerg oli jälle olemas,

kuid varasem telefoninumber

ei taastunud.



&#x20;   phone = null



\## Tagasipööramise tulemused



| Etapp | Veerg phone | Väärtus |

|---|---|---|

| Enne tagasipööramist | Olemas | 5123456 |

| Pärast tagasipööramist | Puudub | Andmed eemaldatud |

| Pärast uut migratsiooni | Olemas | NULL |



Katsetus näitab erinevust

struktuuri taastamise ja

andmete taastamise vahel.



SQL-käsk võib taastada veeru,

kuid ei taasta automaatselt

varem kustutatud väärtusi.



\## Migratsiooni tagasitee



Funktsioon rollback()

kasutab migratsiooni down osa.



Tagasipööramise sammud:



1\. Kontrolli tagasitee olemasolu.

2\. Kontrolli rakendatud migratsioone.

3\. Käivita down osa SQL-käsud.

4\. Eemalda migratsiooni kirje tabelist schema\_version.

5\. Kirjuta tegevus logisse.



Pärast tagasipööramist saab

sama migratsiooni uuesti rakendada.



Kui migratsioonil puudub

down osa, tagastatakse viga:



&#x20;   Migratsioonil ei ole tagasiteed



Minu lahenduses ei saa vanemat

migratsiooni tagasi pöörata,

kui uuemad migratsioonid

on veel rakendatud.



See aitab säilitada

migratsioonide õiget järjekorda.



\## Tagasipööramise liigid



| Liik | Tähendus |

|---|---|

| FULL | Migratsiooni struktuurne tagasitee on olemas |

| PARTIAL | Struktuur taastub, kuid andmed ei taastu |

| NONE | Tagasitee puudub |



Funktsioon rollbackKind()

määrab migratsiooni tagasitee liigi.



Näiteks veeru kustutamine,

mille down osa lisab veeru tagasi,

on PARTIAL.



Kui down osa puudub,

on tulemus NONE.



Laiendava migratsiooni puhul

annab kontroll tulemuseks FULL.



See ei tähenda, et hiljem

uude veergu kirjutatud andmed

oleksid automaatselt kaitstud.



\## Koodi ja migratsiooni järjekord



Funktsioon deployOrder()

määrab juurutamise järjekorra.



Laiendava migratsiooni korral:



&#x20;   migration -> new code



Ahendava migratsiooni korral:



&#x20;   new code -> migration



Kui vaja on nii laiendavat

kui ka ahendavat muudatust:



&#x20;   expand migration

&#x20;       -> new code

&#x20;       -> contract migration



Ahendav migratsioon rakendatakse

alles pärast vana koodi kadumist.



\## Kolm olulist selgitust



\### 1. Miks migratsioon peab olema idempotentne?



Juurutamine võib ebaõnnestuda

või seda võib olla vaja korrata.



Kui sama migratsioon käivitatakse

iga kord uuesti, võib tekkida

duplikaadi või olemasoleva

veeruga seotud viga.



Tabel schema\_version võimaldab

tuvastada juba tehtud migratsioonid.



Minu katsetuses rakendas esimene

jooks kaks migratsiooni.



Teine jooks jättis mõlemad vahele.



\### 2. Miks laiendav migratsioon käib enne koodi?



Juurutamise ajal võivad vana

ja uus rakenduse versioon

korraga töötada.



Kui vajalik uus veerg puudub,

ei saa uus kood seda kasutada.



Kui vana veerg eemaldatakse

liiga vara, ei tööta vana kood.



Seetõttu tuleb kõigepealt

andmebaasi struktuuri laiendada.



Vana struktuur eemaldatakse

alles siis, kui seda enam ei vajata.



\### 3. Miks koodi tagasipööramine ei taasta andmeid?



Git võimaldab taastada

rakenduse varasema versiooni.



Docker võimaldab kasutada

varasemat rakenduse kujutist.



Koodi tagasipööramine

ei tühista migratsiooni.



Andmebaasi struktuur ja andmed

võivad olla juba muutunud.



Minu katsetuses taastati

telefoni veerg, kuid varasem

telefoninumber ei taastunud.



Andmete taastamiseks võib

vaja minna varukoopiat

või eraldi taastamisprotsessi.



\## Piletikassa migratsioonid



Piletikassa sisaldab klientide,

tellimuste ja piletitega

seotud andmeid.



Nende andmete kaotamine

võib mõjutada nii kasutajaid

kui ka korraldajaid.



Seetõttu eelistan Piletikassa

puhul laiendavaid migratsioone

ja järkjärgulist juurutamist.



Enne andmeid eemaldavat

migratsiooni tuleb kontrollida

varukoopiate olemasolu.



Samuti tuleb kontrollida,

et taastamisprotsess töötab.



See seostub C15 Ex2 ülesandes

käsitletud tagasipööramisega

ning C15 Ex4 CI/CD toruga.



\## Täiendavad kontrollid



Minu lahenduses kontrollitakse

migratsiooni tagasitee olemasolu

ja migratsioonide järjekorda.



Rakendamata migratsiooni

tagasipööramisel ei käivitata

tarbetuid SQL-käske.



Tundmatute SQL-muudatuste puhul

nõutakse täiendavat kontrolli.



Tootmiskeskkonnas on lisaks

vajalik kaitse migratsioonide

paralleelse käivitamise eest.



MySQL-i DDL-käsud võivad

teha automaatse COMMIT-i.



Seetõttu ei saa eeldada,

et terve migratsioon on alati

ühe tehinguna tagasi pööratav.



\## MÕÕDETUD: proovijooks



&#x20;   node materials/check-migration.js



&#x20;   24 kontrolli OK



| Kontrollide rühm | Tulemus |

|---|---|

| Esimene migratsioonide jooks | OK |

| Korduv migratsioonide jooks | OK |

| Migratsioonide olek andmebaasis | OK |

| Migratsioonide logimine | OK |

| Laiendav migratsioon | OK |

| Vana ja uue koodi ühilduvus | OK |

| Veeru ümbernimetamine | OK |

| Migratsiooni tagasipööramine | OK |

| Andmete kadumise kontroll | OK |

| Tagasipööramise liigid | OK |

| Juurutamise järjekord | OK |

| Kõik kontrollid | 24/24 |



Kõik 24 kontrolli õnnestusid.



\## Kokkuvõte



Selle ülesande käigus õppisin,

kuidas andmebaasi migratsioonid

mõjutavad rakenduse juurutamist.



Migratsioonid peavad olema

järjestatud ja idempotentsed.



Laiendavad muudatused võimaldavad

vanal ja uuel koodil korraga töötada.



Ahendavad muudatused tuleb

teha pärast vana koodi kadumist.



Kõige olulisem järeldus on,

et struktuuri taastamine

ei tähenda andmete taastamist.



Piletikassa puhul on oluline

säilitada kasutajate ja

tellimustega seotud andmed

ka rakenduse uuendamise ajal.



Kõik 24 kontrolli on läbitud.

