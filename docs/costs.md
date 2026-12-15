\# Ülesanne 6 - seire, skaleerimine ja kulud



\## ARVUTATUD: proovivõtt 5%



&#x20;   naiivne loend     5 000       viga 95%

&#x20;   itemCount-iga     100 000     ÕIGE



Proovijooksu tegelik väljund:



&#x20;   100 000 päringut, proovivõtt 5%: salvestatud 5000; naiivne loend 5000, itemCount-iga 100000



Proovivõtt võimaldab vähendada

seireandmete hulka ja nende

säilitamisega seotud kulusid.



Kui salvestatakse ainult 5%

päringutest, jääb 100 000

päringust alles 5000 kirjet.



Iga salvestatud kirje esindab

sellisel juhul 20 sündmust.



&#x20;   itemCount = 100 / 5 = 20



Õige loendi arvutamine:



&#x20;   5000 \* 20 = 100 000



Naiivse loendi viga:



&#x20;   (100 000 - 5000) / 100 000 \* 100 = 95%



\## Proovivõtu võrdlus



| Proovivõtt | Salvestatud | itemCount | Taastatud loend | Naiivse loendi viga |

|---:|---:|---:|---:|---:|

| 5% | 5 000 | 20 | 100 000 | 95% |

| 10% | 10 000 | 10 | 100 000 | 90% |

| 50% | 50 000 | 2 | 100 000 | 50% |

| 100% | 100 000 | 1 | 100 000 | 0% |



Funktsioon sampling() arvutab

salvestatud kirjete arvu,

itemCount väärtuse ning

korrigeeritud loendi.



Funktsioon countingError()

arvutab naiivse loendi vea

protsentides.



Tegeliku juhusliku proovivõtu

korral on korrigeeritud loend

hinnang tegelikule sündmuste arvule.



Minu arvutusmudelis kasutatakse

kindlat proovivõtu protsenti.



\## Proovivõtu reegel



Tavaliste päringute puhul

võib kasutada proovivõttu.



Vead ja hoiatused hoian

täies mahus.



See võimaldab säilitada

olulist teavet rakenduse

rikete ja turvaintsidentide kohta.



\## KONTROLLITUD: automaatskaleerimise reegel



&#x20;   jahtumiseta, min 1, maksimumita    4 viga

&#x20;   jahtumisega, min 2, max 4          0 viga, kuni 48,00 EUR kuus

&#x20;   sama, aga max 6                    1 viga: 60 ühendust > 50

&#x20;   eksemplare                         1/s -> 2, 500/s -> 6



Proovijooksu tegelik väljund:



&#x20;   reegel ilma jahtumise ja piirideta: 4 viga; jahtumise ja piiridega: 0; sama max 6-ga: 1



Funktsioon reviewScaleRule()

kontrollib automaatskaleerimise

reegleid enne nende kasutamist.



Kontrollimisel kasutatud tingimused:



&#x20;   eksemplari käivitusaeg: 3 minutit

&#x20;   ühendusi ühe eksemplari kohta: 10

&#x20;   andmebaasi ühenduste piir: 50



\## Kolme reegli võrdlus



| Parameeter | Halb reegel | Sobiv reegel | Liiga suur maksimum |

|---|---:|---:|---:|

| Miinimum | 1 | 2 | 2 |

| Maksimum | Puudub | 4 | 6 |

| Välja-skaleerimise jahtumine | 0 min | 5 min | 5 min |

| Sisse-skaleerimise jahtumine | 0 min | 10 min | 10 min |

| Andmebaasi ühendused maksimumil | Piiramata | 40 | 60 |

| Tuvastatud vead | 4 | 0 | 1 |



Halva reegli puhul tuvastati

neli probleemi:



\- Jahtumine on lühem kui käivitusaeg.

\- Sisse-skaleerimine ei ole aeglasem.

\- Üks eksemplar tähendab rikke korral seisakut.

\- Maksimumi puudumisel võib arve kasvada.



Sobiva reegli puhul ei tuvastatud

ühtegi probleemi.



Kuue eksemplari puhul ületatakse

andmebaasi ühenduste piir.



&#x20;   6 \* 10 = 60 ühendust



&#x20;   60 > 50



Seetõttu ei saa rakendust

piiramatult skaleerida ilma

andmebaasi võimekust arvestamata.



\## Jahtumise tähtsus



Jahtumine määrab aja, mille jooksul

ei tehta kohe uut skaleerimisotsust.



Kui uus eksemplar käivitub

kolme minutiga, peab

välja-skaleerimise jahtumine

olema vähemalt kolm minutit.



Vastasel juhul võib platvorm

lisada uusi eksemplare enne,

kui eelmised on tööle hakanud.



Sisse-skaleerimine peab olema

aeglasem, et vältida eksemplaride

pidevat lisamist ja eemaldamist.



Minu sobivas reeglis on

välja-skaleerimise jahtumine

5 minutit ja sisse-skaleerimise

jahtumine 10 minutit.



\## Maksimum on ka kulupiir



Proovijooksu tegelik väljund:



&#x20;   maksimum 4 eksemplari, 0,40 EUR päevas: kuni 48 EUR kuus



Funktsioon maxMonthCost()

arvutab eksemplaride maksimaalse

kulu 30 päeva jooksul.



Arvutus:



&#x20;   4 \* 0,40 \* 30 = 48,00 EUR



| Eksemplare | Päevane kulu | Kuu kulu |

|---:|---:|---:|

| 1 | 0,40 EUR | 12,00 EUR |

| 2 | 0,80 EUR | 24,00 EUR |

| 4 | 1,60 EUR | 48,00 EUR |

| 6 | 2,40 EUR | 72,00 EUR |



Maksimum piirab eksemplaride

arvu ja nende arvutuslikku kulu.



See ei piira automaatselt

andmebaasi, salvestusruumi

ega võrguliikluse kulusid.



\## Vertikaalne ja horisontaalne skaleerimine



| Omadus | Vertikaalne | Horisontaalne |

|---|---|---|

| Põhimõte | Võimsam eksemplar | Rohkem eksemplare |

| Mille vastu aitab | Üks aeglane päring | Palju samaaegseid päringuid |

| Piirang | Ühe masina maksimaalne võimsus | Rakendus peab olema OLEKUTA |

| Töökindlus | Ühe eksemplari rike võib teenuse peatada | Teised eksemplarid saavad tööd jätkata |

| Maksumus | Suurema masina hind | Eksemplaride arv korda ühe hind |

| Näide | Suurem App Service plaan | Automaatskaleerimine |



Vertikaalse skaleerimise puhul

suurendatakse ühe eksemplari

protsessori- ja mäluressursse.



Horisontaalse skaleerimise puhul

lisatakse uusi eksemplare.



Piletikassa puhul on oluline,

et mitu eksemplari saaksid

kasutada samu andmeid.



\## Horisontaalse skaleerimise takistused



Proovijooksu tegelik väljund:



&#x20;   takistusi: mälus seanss ja kettal failid -> 2; olekuta rakendus -> 0



Funktsioon doesScale()

kontrollib kahte takistust.



| Takistus | Probleem | Lahendus |

|---|---|---|

| Seansid mälus | Teine eksemplar ei tunne kasutaja seanssi | Ühine seansihoidla |

| Failid kohalikul kettal | Teine eksemplar ei leia faili | Objektihoidla |



Mõlema takistuse olemasolul:



&#x20;   scales: false

&#x20;   takistusi: 2



Olekuta rakenduse mudelis:



&#x20;   scales: true

&#x20;   takistusi: 0



See seostub C08 olekuta serveri

ja C11 seansside ülesannetega.



C14 Ex4 objektihoidla võimaldab

faile hoida väljaspool üksiku

eksemplari kohalikku ketast.



Ka muud jagatud olekud tuleb

enne tegelikku skaleerimist

eraldi üle kontrollida.



\## Kleepuva seansi neli hinda



Kleepuv seanss suunab kasutaja

päringud samale eksemplarile.



Minu lahenduses on kirjeldatud

neli puudust:



1\. Kasutaja sõltub ühest eksemplarist.

2\. Päringud ei jaotu ühtlaselt.

3\. Taaskäivitus logib välja KÕIK selle eksemplari kasutajad.

4\. Automaatskaleerimine ei jaga mälus olevaid seansse.



Kleepuv seanss võib ajutiselt

peita rakenduse olekuga seotud

probleemi.



See ei kõrvalda probleemi põhjust.



\## Üks eksemplar ei ole piisav



Proovijooksu tegelik väljund:



&#x20;   eksemplare: 1 päring/s -> 2, 500 päringut/s -> 6



Funktsioon instancesNeeded()

arvutab vajalike eksemplaride arvu.



Minu mudelis teenindab üks

eksemplar 100 päringut sekundis.



Valem:



&#x20;   max(2, ceil(päringuid sekundis / ühe eksemplari võimekus) + 1)



| Päringuid sekundis | Vajalikud eksemplarid | Koos varuga |

|---:|---:|---:|

| 1 | 1 | 2 |

| 100 | 1 | 2 |

| 200 | 2 | 3 |

| 500 | 5 | 6 |



Ka väga väikese päringute arvu

korral on töökindluse jaoks

vaja vähemalt kahte eksemplari.



Kolm põhjust:



\- Eksemplari ootamatu rike.

\- Rakenduse uuendamine ja taaskäivitamine.

\- Platvormi hooldus.



Need põhjused ei sõltu

päringute arvust.



500 päringu teenindamiseks

vajalikud kuus eksemplari

ületavad praeguse andmebaasi

ühenduste piiri.



Enne sellist skaleerimist tuleb

vähendada ühenduskogumi suurust

või suurendada andmebaasi võimekust.



\## ARVUTATUD: kuu kulu 44,10 EUR (väljuvast liiklusest 16,20)



Proovijooksu tegelik väljund:



&#x20;   kuu kulu: teenused 27.00 + hoidla 0.9 + väljuv liiklus 16.2 = 44.1 EUR



Funktsioon spendPerMonth()

arvutab teenuste, hoidla

ja väljuva liikluse maksumuse.



Arvutusmudelis kasutatud hinnad:



&#x20;   App Service: 0,40 EUR päevas

&#x20;   Andmebaas: 0,50 EUR päevas

&#x20;   Hoidla: 0,018 EUR GB kohta kuus

&#x20;   Väljuv liiklus: 0,081 EUR GB kohta

&#x20;   Tasuta väljuv liiklus: 100 GB kuus



\## Kuu kulude jaotus



| Teenus | Arvutus | Kuu kulu |

|---|---|---:|

| App Service | 0,40 \* 30 | 12,00 EUR |

| Andmebaas | 0,50 \* 30 | 15,00 EUR |

| Hoidla | 50 \* 0,018 | 0,90 EUR |

| Väljuv liiklus | (300 - 100) \* 0,081 | 16,20 EUR |

| Kokku | 12 + 15 + 0,90 + 16,20 | 44,10 EUR |



Esimesed 100 GB väljuvat

liiklust on kasutatud

arvutusmudelis tasuta.



300 GB liikluse korral

arvestatakse tasu 200 GB eest.



&#x20;   200 \* 0,081 = 16,20 EUR



Väljuv liiklus moodustab

ligikaudu 36,7% kogu kulust.



\## Kulu koos väljuva liiklusega ja ilma



| Väljuv liiklus | Liikluse hind | Kuu kogukulu |

|---:|---:|---:|

| 0 GB | 0,00 EUR | 27,90 EUR |

| 90 GB | 0,00 EUR | 27,90 EUR |

| 100 GB | 0,00 EUR | 27,90 EUR |

| 300 GB | 16,20 EUR | 44,10 EUR |



Tasulise väljuva liikluseta

on kuu kulu 27,90 EUR.



300 GB liikluse korral

on kuu kulu 44,10 EUR.



Erinevus:



&#x20;   44,10 - 27,90 = 16,20 EUR



Hinnad põhinevad ülesandes

kasutatud arvutusmudelil.



Tegelik pilveteenuse maksumus

sõltub piirkonnast, teenuse

plaanist ja hinnakirjast.



\## Eelarve hoiatus



Azure'i eelarve võimaldab

jälgida kulude suurenemist

ja saata hoiatusi.



Eelarve hoiatus EI PEATA

automaatselt teenust.



| Võimalus | Tulemus |

|---|---|

| Eelarve hoiatus | Saadab teavituse |

| Eksemplaride maksimum | Piirab eksemplaride arvu |

| Ressursside kasutamise piiramine | Vähendab võimalikku kulu |

| Automaatne peatamine | Võib peatada valitud ressursi |

| Tudengikonto krediit | Piir vastavalt konto tingimustele |



Tegelik kulude piiramine vajab

eraldi reegleid ja tegevusi.



Piletikassa puhul jälgiksin

nii teenuste maksumust kui

ka andmebaasi ja väljuva

liikluse kasutamist.



\## Kolm olulist selgitust



\### 1. Miks proovivõtuga loend valetab?



Proovivõtu korral ei salvestata

kõiki sündmusi.



Kui loendan ainult salvestatud

kirjeid, saan tegelikust

sündmuste arvust väiksema tulemuse.



Minu arvutuses jäi 100 000

päringust alles 5000 kirjet.



Naiivse loendi viga oli 95%.



Iga alles jäänud kirje esindas

20 sündmust.



itemCount väärtusega korrutamisel

sain arvutusmudelis tagasi

100 000 sündmust.



Seetõttu tuleb seireandmete

loendamisel arvestada proovivõtu

kaaluga.



\### 2. Miks proovivõtt jätab vead puutumata?



Vead ja hoiatused sisaldavad

olulist teavet rakenduse

töökindluse kohta.



Harva esinev viga võib olla

väga tõsine.



Kui vead eemaldatakse juhuslikult

proovivõtu käigus, võib oluline

probleem jääda märkamata.



Piletikassa puhul võivad sellised

vead olla seotud maksete,

tellimuste või autentimisega.



Seetõttu hoian vead ja hoiatused

täies mahus ning kasutan

proovivõttu tavaliste päringute

seireandmete vähendamiseks.



\### 3. Miks kleepuv seanss ei tee mälus olevast seansist skaleeruvat?



Kleepuv seanss suunab kasutaja

samale eksemplarile.



Seansi andmed jäävad siiski

selle eksemplari mällu.



Kui eksemplar taaskäivitub

või lõpetab töötamise,

kaovad seal olevad seansid.



Teine eksemplar ei saa neid

automaatselt taastada.



Ka uute eksemplaride lisamine

ei jaga olemasolevaid seansse.



Seetõttu tuleb seansid hoida

ühises seansihoidlas, millele

kõigil eksemplaridel on ligipääs.



See võimaldab muuta rakenduse

olekuta rakenduseks.



\## Piletikassa seireplaan



Piletikassa puhul jälgiksin

järgmisi näitajaid:



\- Päringute arv sekundis.

\- Päringute täitmise aeg.

\- HTTP 4xx ja 5xx vastused.

\- Protsessori ja mälu kasutus.

\- Andmebaasi ühenduste arv.

\- Eksemplaride arv.

\- Väljuva liikluse maht.

\- Teenuste igakuine maksumus.



Seireandmed aitavad otsustada,

millal on vaja rakendust

skaleerida või optimeerida.



Logidesse ei tohi kirjutada

paroole, seansimärke ega

muid tundlikke andmeid.



See seostub C12 logimise

ja turvalisuse ülesandega.



\## Katsetuse lõpetamine



Minu põhimõte on, et iga

pilvekatsetus lõpeb

ressursirühma kustutamisega.



Enne kustutamist tuleb säilitada

vajalikud andmed ning kontrollida,

millised ressursid eemaldatakse.



Kustutamise käsu näide:



&#x20;   az group delete --name rg-piletikassa-prod-neu --yes --no-wait



Pärast kustutamise lõpetamist

tuleb kontrollida, et mittevajalikud

ressursid ei oleks enam aktiivsed.



See seostub C14 Ex2 ülesandega.



\## Täiendavad kontrollid



Minu lahenduses kontrollitakse

proovivõtu protsenti,

sündmuste arvu ja kuluandmeid.



Vigaste sisendandmete korral

tagastatakse RangeError.



Samuti kontrollitakse, et

maksimaalne eksemplaride arv

ei oleks väiksem kui minimaalne.



Null sündmuse korral on

loendamise viga null.



Rahalised väärtused ümardatakse

kahe komakohani.



\## MÕÕDETUD: proovijooks



&#x20;   node materials/check-monitoring.js



&#x20;   36 kontrolli OK



| Kontrollide rühm | Tulemus |

|---|---|

| Proovivõtu arvutamine | OK |

| Naiivse loendi viga | OK |

| Automaatskaleerimise reeglid | OK |

| Andmebaasi ühenduste piir | OK |

| Maksimaalne kuu kulu | OK |

| Horisontaalse skaleerimise takistused | OK |

| Kleepuva seansi puudused | OK |

| Eksemplaride arvu arvutamine | OK |

| Eelarve hoiatus | OK |

| Kuu kulude arvutamine | OK |

| Kõik kontrollid | 36/36 |



Esimesel proovijooksul õnnestus

35 kontrolli 36-st.



Parandasin kulupiiri kirjeldust

ning kordasin proovijooksu.



Pärast parandust õnnestusid

kõik 36 kontrolli.



Skaleerimise reegleid kontrollisin

kohalikus mudelis.



Kulud ja eksemplaride arv

saadi arvutamise teel.



\## Kokkuvõte



Selle ülesande käigus õppisin,

kuidas seire, skaleerimine

ja pilveteenuste kulud

on omavahel seotud.



Proovivõtu 5% korral oli

naiivse loendi viga 95%.



itemCount kasutamisel sain

arvutusmudelis õige loendi.



Sobivas automaatskaleerimise

reeglis ei tuvastatud vigu.



Nelja eksemplari maksimaalne

arvutuslik kuu kulu oli 48 EUR.



Teenuste, hoidla ja väljuva

liikluse näidiskulu oli 44,10 EUR.



Sain aru, miks rakendus peab

horisontaalseks skaleerimiseks

olema olekuta.



Piletikassa jaoks on oluline

säilitada töökindlus, jälgida

andmebaasi ühendusi ning

kontrollida pilveteenuste kulusid.



Eelarve hoiatus annab teada

kulude suurenemisest, kuid

ei peata automaatselt teenust.



Kõik 36 kontrolli on läbitud.

