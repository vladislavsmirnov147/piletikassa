\# Ülesanne 5 - funktsioonid ja emulaatorid



\## MÕÕDETUD: viis käivitust, kaks sündmust, kaks isendit



&#x20;   ilma idempotentsuseta oleks   2 + 2 + 2 + 3 + 3 = 12

&#x20;   märgiga samas tehingus        5, märke 2, ühendusi 2



Proovijooksu tegelik väljund:



&#x20;   viis käivitust, kaks eri sündmust, kaks isendit: müüdud kohti 5 (ilma idempotentsuseta oleks 12); märke 2; ühendusi 2



| Näitaja | Tulemus |

|---|---:|

| Käivituste arv | 5 |

| Erinevate sündmuste arv | 2 |

| Päästiku isendite arv | 2 |

| Kohti ilma idempotentsuseta (arvutus) | 12 |

| Tegelik müüdud kohtade arv | 5 |

| Märgidokumentide arv | 2 |

| Ühenduse loomise funktsiooni kutsed | 2 |



Sama sündmus võib jõuda funktsioonini

rohkem kui üks kord.



Minu lahenduses töödeldakse iga

sündmust ainult ühe korra.



Korduv käivitus ei suurenda

müüdud kohtade loendurit.



\## MÕÕDETUD: tsüklivalvur



&#x20;   kuulab ja kirjutab sündmused    päästikut EI SÜNNI



Proovijooksus kontrolliti olukorda,

kus päästik kuulab events kollektsiooni

ja kirjutab samasse kollektsiooni.



Funktsioon makeTrigger() keeldus

sellise päästiku loomisest.



Veateade sisaldas teksti:



&#x20;   LÕPUTU TSÜKKEL



| Kuulatav tee | Kirjutamise tee | Tsükli oht |

|---|---|---|

| events/{id} | events/{id} | Jah |

| orders/{id} | events/{id} | Ei |

| events/{id}/seats/{seatId} | events/{id} | Ei |

| events/{id}/seats/{seatId} | events/s1/seats/r1 | Jah |



Funktsioon isCycle() võrdleb

kuulatavat ja kirjutatavat teed.



Arvesse võetakse ka alamkollektsioone.



See on lihtsustatud tsüklivalvur.



Mitme erineva funktsiooni kaudu

tekkivaid kaudseid tsükleid

see lahendus veel ei tuvasta.



\## Mis emulaatoris on teisiti



| Omadus | Emulaator | Päris pilvekeskkond |

|---|---|---|

| Komposiitindeksid | Ei nõua neid samamoodi | Vajalikud vastavate päringute jaoks |

| Kvoodid ja hinnad | Tegelikku arveldust ei ole | Lugemised, kirjutamised ja kutsed võivad maksta |

| Külmkäivitus | Kohalikult juhitud isendid | Platvorm võib luua uusi isendeid |



Komposiitindeksite erinevust

märkasin juba C10 Ex4 ülesandes.



Kohalik päring töötas ka olukorras,

kus pilvekeskkonnas võib olla

vajalik täiendav indeks.



Emulaatoris ei teki tegelikku

Firebase'i teenuste arvet.



Minu katses loodi kaks päästiku

isendit ja tehti viis käivitust.



Ühenduse loomise funktsiooni

kutsuti ainult kaks korda.



See näitab ühenduse korduskasutamist

ühe isendi sees.



Pilvekeskkonnas võib platvorm

luua uue isendi pärast jõudeolekut

või suurema koormuse korral.



Tegelikku pilve külmkäivituse

kestust millisekundites ei mõõdetud.



\## HTTP-päästik ja andmebaasi päästik



| Omadus | HTTP-päästik | Andmebaasi päästik |

|---|---|---|

| Käivitamine | HTTP-päring | Andmebaasi sündmus |

| Algataja | Klient või teine teenus | Andmete muutumine |

| Vastus | HTTP-vastus | Taustal tehtud töö |

| Sobiv kasutus | Maksed ja väline äriloogika | Loendurid ja andmete töötlemine |

| Turvakontroll | Enne serveripoolset toimingut | Pärast andmebaasi sündmust |

| Peamine risk | Tarbetud kutsed ja lisatasu | Korduvad sündmused ja lõputud tsüklid |



HTTP-funktsioon sobib toimingutele,

mida turvareeglid ise teha ei saa.



Näiteks saab HTTP-funktsioon

suhelda makseteenusega.



Andmebaasi päästik reageerib

juba toimunud muudatusele.



Kui klient saab andmeid ise

turvaliselt lugeda, ei ole vaja

iga lugemise jaoks eraldi

HTTP-funktsiooni käivitada.



See tekitaks lisatööd ja võimalikke

täiendavaid kulusid.



\## Päästiku piirang



Päästik käivitub PÄRAST kirjutamist.



See tähendab, et dokument on

päästiku käivitumise ajaks

juba andmebaasi salvestatud.



Päästik ei saa algset keelatud

kirjutamist enam ennetada.



Ennetamine on turvareeglite töö.



Päästik sobib näiteks loenduri

uuendamiseks või faili töötlemiseks.



\## Idempotentsus



Firebase'i sündmuste töötlemisel

võib sama sündmus korduda.



Seetõttu peab funktsioon arvestama,

et üks sündmus võib käivitada

töötluse mitu korda.



Idempotentsus tähendab siin,

et sama sündmuse korduv töötlemine

ei muuda lõpptulemust.



Minu lahenduses kasutatakse

märgidokumentide kollektsiooni:



&#x20;   processedEvents



Iga töödeldud sündmuse tunnus

salvestatakse eraldi dokumenti.



Enne töö alustamist kontrollitakse,

kas vastav märgidokument on olemas.



Kui sündmus on juba töödeldud,

tagastatakse:



&#x20;   done: false

&#x20;   reason: juba nähtud



Märgidokument asub andmebaasis,

mitte ainult funktsiooni mälus.



Seetõttu töötab kaitse ka kahe

erineva päästiku isendi korral.



\## Märk ja töö samas tehingus



Funktsioon applyOnce() kasutab

Firestore'i tehingut.



Tehingu sammud:



1\. Loe sündmuse märgidokument.

2\. Kui märk on olemas, lõpeta töö.

3\. Kui märki ei ole, tee vajalik töö.

4\. Salvesta märgidokument.

5\. Kinnita tehing tervikuna.



Märgidokumendi loomine ja loenduri

muutmine toimuvad samas tehingus.



Kui töö ebaõnnestub, ei salvestata

ka märgidokumenti.



Nii saab järgmine käivitus

sama sündmust uuesti töödelda.



\## MÕÕDETUD: tehingu veatee



| Katse | Tulemus |

|---|---|

| Töö ebaõnnestub kohe | Märki ei jää |

| Sama sündmuse kordus | Töö õnnestub |

| Asünkroonne töö ebaõnnestub | Märki ei jää |

| Kaks samaaegset kutset | Ainult üks teeb töö ära |



Asünkroonse töö lõpetamist

oodatakse await abil.



Kui töö käigus tekib viga,

jõuab see tehinguni.



See võimaldab kogu tehingu

korrektselt katkestada.



Idempotentsuse kaitse kehtib

samas Firestore'i tehingus

tehtud andmebaasitoimingutele.



Välise makse või e-kirja saatmise

jaoks on vaja täiendavat kaitset.



\## Atomaarne loendur



Loenduri muutmiseks kasutatakse:



&#x20;   FieldValue.increment()



Tavaline lugemine, liitmine ja

tagasikirjutamine võib samaaegsete

toimingute korral kaotada muudatusi.



Atomaarse increment toimingu puhul

teeb liitmise andmebaas ise.



Minu katses olid kaks erinevat

sündmust:



&#x20;   e-1: 2 kohta

&#x20;   e-2: 3 kohta



Õige lõpptulemus:



&#x20;   2 + 3 = 5



Korduvate sündmuste arvestamisel

oleks ilma kaitseta tulemus 12.



Tegelik loendur näitas 5.



\## Ühenduse loomine ja korduskasutamine



Funktsioon makeTrigger() saab

ühenduse loomise funktsiooni connect.



Päästiku loomisel ühendust

veel ei looda.



Ühendus luuakse laisalt

esimese kutse ajal.



Järgmised sama isendi kutsed

kasutavad olemasolevat ühendust.



| Olukord | Ühenduse loomine |

|---|---|

| Päästiku loomine | Ei |

| Isendi esimene kutse | Jah |

| Sama isendi järgmine kutse | Ei |

| Teise isendi esimene kutse | Jah |



Minu katses kasutati kahte isendit.



Viis käivitust põhjustasid kokku

kaks connect-funktsiooni kutset.



See mõõtmine näitab ühenduse

loomise loogika korduskasutamist.



Füüsiliste võrguühenduste arvu

eraldi ei mõõdetud.



\## Külmkäivitus



Külmkäivitus toimub siis, kui

platvorm peab funktsiooni jaoks

uue isendi käivitama.



Külmkäivitust võivad pikendada:



\- Suur sõltuvuste puu.

\- Raske töö mooduli laadimisel.

\- Aeglane väliste ühenduste loomine.



Külmkäivituse mõju vähendamiseks

saab kasutada väiksemat sõltuvuste

hulka ja laiska ühenduse loomist.



Soe isend saab olemasolevat

ühendust uuesti kasutada.



Platvorm ei garanteeri, et sama

isend jääb alati tööle.



\## Kuus Firebase'i emulaatorit



| Emulaator | Port | Ülesanne |

|---|---:|---|

| Auth | 9099 | Autentimine |

| Firestore | 8085 | Dokumendiandmebaas |

| Storage | 9199 | Failide hoidla |

| Functions | 5001 | Funktsioonide käivitamine |

| Hosting | 5000 | Veebirakenduse majutus |

| UI | 4000 | Emulaatorite kasutajaliides |



Praeguses proovijooksus töötasid

Auth, Firestore ja Storage.



Functions, Hosting ja UI

ei olnud selle katse jaoks vajalikud.



Päästikut kutsuti otse JavaScripti

kaudu ning andmebaasitoimingud

tehti päris Firestore'i emulaatoris.



\## Firebase'i konfiguratsioon



Funktsioon makeFirebaseJson()

koostab konfiguratsiooni

EMULATORS pordinimekirja põhjal.



Konfiguratsioon sisaldab:



\- Kuue emulaatori porte.

\- Firestore'i reeglifaili.

\- Storage'i reeglifaili.

\- Functions lähtekausta.

\- Hosting avalikku kausta.

\- SPA ümberkirjutust.



Täielik konfiguratsioon

salvestatakse faili firebase.full.json.



Olemasolev firebase.json jääb

praeguse töötava emulaatorikomplekti

jaoks muutmata.



| Teenus | Töötav konfiguratsioon | Täielik konfiguratsioon |

|---|---|---|

| Auth | 9099 | 9099 |

| Firestore | 8085 | 8085 |

| Storage | 9199 | 9199 |

| Functions | Ei käivitatud | 5001 |

| Hosting | Ei käivitatud | 5000 |

| UI | Keelatud | 4000 |



Kolme töötava teenuse pordid

vastavad täieliku konfiguratsiooni

pordinimekirjale.



Täieliku komplekti käivitamiseks

on vaja ka vastavaid reeglifaile,

lähtekausta ja majutatavaid faile.



Kõigi kuue emulaatori ühist

käivitamist selles katses ei tehtud.



\## Andmete eksport ja import



Emulaatori andmeid saab salvestada

ning hiljem uuesti kasutada.



Andmete eksportimise käsk:



&#x20;   firebase emulators:export ./emulator-data



Andmete importimise käsk:



&#x20;   firebase emulators:start --import=./emulator-data



Andmete automaatse salvestamise näide:



&#x20;   firebase emulators:start --import=./emulator-data --export-on-exit=./emulator-data



Need käsud võimaldavad säilitada

kohaliku arenduskeskkonna andmeid.



Eksportimise ja importimise

tegelikku proovijooksu ei tehtud.



\## Blaze-plaan ja kulud



Cloud Functions kasutamine

päris Firebase'i pilvekeskkonnas

vajab Blaze-plaani.



Blaze-plaan nõuab arvelduskonto

ja maksevahendi lisamist.



Õppematerjali järgi on tasuta

kvoodi näide kaks miljonit

funktsiooni kutset kuus.



Tegelikud hinnad ja kvoodid

sõltuvad teenusest ning selle

kehtivatest tingimustest.



Kohalik emulaator ei vaja

pangakaarti ega pilve arvelduskontot.



Kõige ohtlikum viga on

lõputu käivituste tsükkel.



Kui funktsioon kirjutab dokumenti,

mis käivitab sama funktsiooni,

võib töötlus pidevalt korduda.



Eelarve hoiatus aitab kulusid märgata,

kuid ei peata teenust automaatselt.



\## Kolm olulist selgitust



\### 1. Miks päästik ei saa halba kirjutust ära hoida?



Andmebaasi päästik käivitub alles

pärast andmete salvestamist.



Selleks ajaks on kirjutamine

juba toimunud.



Keelatud kirjutamist tuleb

takistada enne salvestamist.



Selle ülesande täidavad

Firestore'i turvareeglid.



Päästik saab tegeleda juba

toimunud sündmuse tagajärgedega.



\### 2. Miks viis käivitust lõid kaks ühendust, mitte viis?



Minu lahenduses luuakse ühendus

alles päästiku esimesel kutsel.



Ühendus jääb sama isendi

järgmiste kutsete jaoks alles.



Proovijooksus kasutati kahte isendit.



Mõlemad kutsusid connect-funktsiooni

ühe korra.



Seetõttu oli viie käivituse peale

kokku ainult kaks ühenduse

loomise funktsiooni kutset.



See vähendab korduvat tööd.



\### 3. Miks lõputu tsükkel on kõige kallim?



Iga funktsiooni käivitus võib

kasutada arvutusressursse ning

teha andmebaasi toiminguid.



Kui funktsioon käivitab iseenda

uuesti, võib kutsete arv kiiresti

kasvada.



Pilvekeskkonnas võivad suureneda

nii funktsioonide kui ka

andmebaasi kasutamise kulud.



Minu lahenduses kontrollitakse

kuulatavat ja kirjutatavat teed

enne päästiku loomist.



Otsese tsükli ohu korral

päästikut ei looda.



\## MÕÕDETUD: proovijooks



&#x20;   node materials/check-functions.js



&#x20;   41 kontrolli OK



| Kontrollide rühm | Tulemus |

|---|---|

| Päästikute kirjeldused | OK |

| Idempotentsus | OK |

| Atomaarne loendur | OK |

| Samaaegsed käivitused | OK |

| Tehingu veatee | OK |

| Asünkroonne veatee | OK |

| Ühenduse korduskasutamine | OK |

| Tsüklivalvur | OK |

| Emulaatorite konfiguratsioon | OK |

| Kõik kontrollid | 41/41 |



Kõik 41 kontrolli õnnestusid

esimesel proovijooksul.



Katse toimus kohalikus

Firebase'i keskkonnas.



Päris Cloud Functionit pilve

ei juurutatud.



\## Kokkuvõte



Selle ülesande käigus õppisin,

et pilvefunktsioon võib sama

sündmuse peale käivituda mitu korda.



Seetõttu peab funktsioon olema

idempotentne.



Märgidokumendi ja atomaarse

loenduri kasutamine samas tehingus

aitas vältida korduvat arvestamist.



Minu katses oli õige tulemus

viis müüdud kohta, mitte kaksteist.



Samuti õppisin, et ühendust

ei ole vaja iga kutse jaoks

uuesti luua.



Emulaator võimaldab kontrollida

funktsiooni loogikat ilma

päris pilvekuludeta.



Samas ei asenda kohalik katse

täielikult tootmiskeskkonna

jõudluse ja kulude kontrollimist.

