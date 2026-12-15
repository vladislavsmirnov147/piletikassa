\# Ülesanne 5 - serverita ja servaarvutus



\## ARVUTATUD: sama miljon kutset, sama 200 ms



&#x20;   128 MB     25 000 GB-s

&#x20;   512 MB    100 000 GB-s — neli korda rohkem, sama töö



Proovijooksu tegelik väljund:



&#x20;   sama miljon kutset, sama 200 ms: 128 MB -> 25000 GB-s, 512 MB -> 100000 GB-s (4 korda rohkem)



Funktsiooni maksumus sõltub

käivituste arvust, kasutatud

mälust ja täitmise ajast.



Sama töö tegemisel võib suurem

mälumaht suurendada arvutusressursi

kasutamise maksumust.



\## MÕÕDETUD: paljas Node protsess



&#x20;   36 ms — ja see on PÕRAND, mitte päris külmkäivitus



Minu arvutis mõõdeti tühja

Node.js protsessi käivitamist

viis korda.



Tulemuseks võeti viie mõõtmise

mediaan.



Proovijooksu tegelik väljund:



&#x20;   MÕÕDETUD: paljas Node’i protsess käivitub 36 ms — ja see on PÕRAND, mitte päris külmkäivitus (sinna lisandub platvorm ja sinu paketid)



Pilvefunktsiooni külmkäivitusele

lisandub platvormi ettevalmistamine,

sõltuvuste laadimine ja rakenduse

algseadistamine.



\## ARVUTATUD: kolm edasi-tagasi käiku



&#x20;   Dublini kaudu   60,0 ms

&#x20;   servast          0,9 ms

&#x20;   vahe            59,1 ms enne esimest koodirida



Proovijooksu tegelik väljund:



&#x20;   3 edasi-tagasi käiku: Dublini kaudu 60 ms, servast 0.9 ms — vahe 59.1 ms



Arvutamiseks kasutasin esimese

ülesande RTT mudelit.



Serva kauguseks võeti 30 km.



Dublini minimaalne RTT:



&#x20;   20 ms



Serva minimaalne RTT:



&#x20;   0,3 ms



Kolme edasi-tagasi käigu erinevus:



&#x20;   3 \* (20 - 0,3) = 59,1 ms



Need väärtused on arvutatud

füüsikalise mudeli põhjal.



Serv vähendab võrguviivitust,

kui vajalik töö saab toimuda

kasutaja lähedal.



\## Sidumise kolm liiki



| Sidumine | Ülesanne |

|---|---|

| Trigger | Käivitab funktsiooni |

| Input | Loeb vajalikud sisendandmed |

| Output | Kirjutab funktsiooni tagastatud väärtuse |



Igal funktsioonil on täpselt

üks päästik.



Sisend- ja väljundsidumisi

võib olla mitu.



Sidumised vähendavad vajadust

kirjutada ühenduste loomise

ja andmete edastamise koodi.



\## Sama töö kahel viisil



Proovijooksu tegelik väljund:



&#x20;   sama töö: käsitsi 5 sammu, sidumisega 2



| Käsitsi | Sidumisega |

|---|---|

| Loo ühendus | Kirjelda sidumised |

| Loe sisendandmed | Töötle andmeid ja tagasta väljundid |

| Töötle andmeid | |

| Kirjuta tellimus | |

| Saada sõnum | |



Sidumisega lahenduses jääb

rohkem tähelepanu rakenduse

äriloogikale.



Viie sammu asemel piisab

kahest sammust.



\## ÜKS tagastus, KAKS kirjutust



Funktsioon makeFunction()

modelleerib päästikuid ning

sisend- ja väljundsidumisi.



Piletikassa näites kasutatakse:



&#x20;   trigger: http

&#x20;   inputs: event

&#x20;   outputs: order, message



Sidumisi kokku:



&#x20;   1 + 1 + 2 = 4



Funktsioon tagastab tellimuse

ja sõnumi ühe objektina.



Tellimuse seis:



&#x20;   pending



Sõnum:



&#x20;   pilet ostetud



Puuduva väljundi väärtuseks

määratakse null.



Päästikuta funktsiooni loomisel

tagastatakse RangeError.



Sidumine ei taga automaatselt

idempotentsust ega mitme väljundi

aatomilist kirjutamist.



\## GB-sekundite arvutamine



Funktsioon gbSeconds() arvutab

kasutatud arvutusressursi hulga.



Valem:



&#x20;   GB-s = kutsete arv \* aeg sekundites \* mälu GB-des



Ülesandes kasutatud arvestusmudelis

ümardatakse täitmise aeg ülespoole

100 millisekundi kaupa.



Mälu ümardatakse ülespoole

128 MB kaupa.



| Tegelik väärtus | Arvestatav väärtus |

|---|---|

| 10 ms | 100 ms |

| 100 ms | 100 ms |

| 128 MB | 128 MB |

| 130 MB | 256 MB |

| 512 MB | 512 MB |



Ümardamine mõjutab arvutatud

ressursikasutust ja maksumust.



\## Tasuta kvoot ja hind



Tarbimisplaani arvutusmudel:



| Näitaja | Väärtus |

|---|---:|

| Tasuta kutseid kuus | 1 000 000 |

| Tasuta GB-sekundeid kuus | 400 000 |

| Miljon lisakutset | 0,20 USD |

| Üks täiendav GB-s | 0,000016 USD |



Funktsioon costPerMonth()

arvutab eraldi kutsete ja

GB-sekundite kvoodi ületamise.



Tasuta kvoodi piires on

arvutuslik maksumus null.



\## Väike rakendus



&#x20;   kutseid: 200 000

&#x20;   täitmise aeg: 120 ms

&#x20;   mälu: 128 MB



Pärast aja ümardamist:



&#x20;   200 000 \* 0,2 \* 0,125 = 5 000 GB-s



Mõlemad näitajad mahuvad

tasuta kvoodi sisse.



&#x20;   freeInside: true

&#x20;   usd: 0



Väikese koormusega rakenduse

jaoks võib tarbimisplaan olla

kulude poolest sobiv lahendus.



\## Suurem rakendus



Proovijooksu tegelik väljund:



&#x20;   viis miljonit kutset 300 ms 512 MB: 750000 GB-s, üle kvoodi 350000 GB-s, arve 6.4 USD



Arvutus:



&#x20;   5 000 000 \* 0,3 \* 0,5 = 750 000 GB-s



Tasuta kvoodi ületamine:



&#x20;   kutsed: 4 000 000

&#x20;   GB-s: 350 000



Kutsete maksumus:



&#x20;   4 \* 0,20 = 0,80 USD



Arvutusressursi maksumus:



&#x20;   350 000 \* 0,000016 = 5,60 USD



Kokku:



&#x20;   0,80 + 5,60 = 6,40 USD



\## Koormuse ja maksumuse võrdlus



| Kutseid | Aeg | Mälu | GB-s | Hind |

|---:|---:|---:|---:|---:|

| 200 000 | 120 ms | 128 MB | 5 000 | 0 USD |

| 1 000 000 | 200 ms | 128 MB | 25 000 | 0 USD |

| 1 000 000 | 200 ms | 512 MB | 100 000 | 0 USD |

| 5 000 000 | 300 ms | 512 MB | 750 000 | 6,40 USD |



Neli korda suurem mälumaht

tähendab sama täitmisaja korral

neli korda rohkem GB-sekundeid.



Tasuta kvoodi tõttu ei tähenda

see alati neli korda suuremat arvet.



Hinnad põhinevad ülesandes

kasutatud arvutusmudelil.



Tegelik pilveteenuse arve sõltub

teenusepakkuja hinnakirjast,

piirkonnast ja lisateenustest.



\## Külmkäivituse vähendamine



| Lahendus | Mõju | Lisakulu |

|---|---|---|

| Always Ready | Vähemalt üks isend on valmis | Püsikulu |

| Premium | Eelsoojendatud isendid | Püsikulu |

| Dedicated ja Always On | Töötav käituskeskkond | Püsikulu |

| Väiksem pakett | Vähem sõltuvusi ja kiirem laadimine | Ei nõua eraldi tasulist plaani |



Minu mõõdetud 36 ms kirjeldab

ainult kohaliku Node.js protsessi

käivitamise aega.



Väiksem sõltuvuste arv võib

vähendada rakenduse alglaadimise

aega.



See seostub ka C12 ülesandega,

kus käsitlesin sõltuvuste

vajalikkust ja turvalisust.



\## Node ja serv kõrvuti



| Omadus | Node.js | Edge Runtime |

|---|---|---|

| Käituskeskkond | Node.js protsess | V8-isolaat |

| Käivitusaeg | Protsessi ja pakettide laadimine | Tavaliselt millisekundid |

| Failisüsteem | fs on kasutatav | Tavaline fs puudub |

| Võrguühendus | TCP net-pesad | Piiratud võrgu-API-d |

| Protsessorimahukas töö | Sobib paremini | Piiratud täitmisaeg |

| Asukoht | Valitud pilvepiirkond | Kasutaja lähedal |



Servaarvutus ei ole lihtsalt

väiksem Node.js server.



See on erinev käituskeskkond,

millel on teistsugused võimalused

ja piirangud.



Tabel kirjeldab ülesandes

kasutatud serva mudelit.



Konkreetsed võimalused sõltuvad

valitud teenusepakkujast.



\## Serva andmehoidlad



| Teenus | Otstarve |

|---|---|

| R2 | Objektide ja failide hoidmine |

| D1 | SQLite-põhine andmebaas |

| KV | Hajutatud võtme-väärtuse hoidla |



R2 oluline eelis on tavapärase

väljundliikluse tasu puudumine.



D1 võimaldab kasutada

SQLite-põhist andmebaasi.



KV sobib sageli loetavate

võtme-väärtuse andmete hoidmiseks.



Andmehoidla valikul tuleb

arvestada ka andmete asukoha,

järjepidevuse ja ligipääsuga.



\## Sobiva käitusaja valimine



Funktsioon suitableRuntime()

aitab valida töö jaoks sobiva

käituskeskkonna.



| Vajadus | Valitud lahendus |

|---|---|

| Failisüsteemi kasutamine | Node — App Service or Functions |

| 400 ms protsessoriaega | Node — App Service or Functions |

| 5 ms töö, kasutajad üle maailma | edge — V8 isolate near the user |

| 5 ms töö, 0,2 päringut sekundis | Functions on consumption plan |

| Püsiv tavapärane serverikoormus | App Service |



Minu otsustusreeglis välistavad

failisüsteemi vajadus, toored

TCP-ühendused ja pikk protsessoriaeg

servaarvutuse.



Protsessoriaja piiriks valisin

õppemudelis 50 ms.



See on minu lahenduse otsustusreegel,

mitte kõigi servaplatvormide

universaalne tehniline piirang.



\## Kolm olulist selgitust



\### 1. Miks sidumine ei tee idempotentsust?



Sidumine aitab lugeda ja

kirjutada andmeid väiksema

koodihulgaga.



See ei kontrolli automaatselt,

kas sama sündmus on juba

varem töödeldud.



Kui funktsioon käivitatakse

sama sündmuse tõttu kaks korda,

võib ka väljund tekkida kaks korda.



Piletikassa puhul võib see

põhjustada korduva tellimuse

või vale müüdud kohtade arvu.



Seetõttu tuleb kasutada

sündmuse unikaalset tunnust

ja vajadusel andmebaasitehingut.



See seostub C13 Ex5 ülesandega,

kus kasutasin idempotentsuse

tagamiseks sündmuse märki.



\### 2. Miks tarbimisplaan on korraga odav ja aeglane?



Tarbimisplaanis ei pea

väikese koormuse korral hoidma

serverit pidevalt töös.



Teenuse isendite arv võib

väheneda nullini.



See aitab vähendada kulusid,

kui päringuid tuleb harva.



Järgmise päringu saabumisel

võib olla vaja luua uus isend

ja laadida rakenduse sõltuvused.



Sellest tekib külmkäivitus.



Minu arvutis võttis palja

Node.js protsessi käivitamine

36 ms.



Pilves lisandub sellele

platvormi ja rakenduse

ettevalmistamise aeg.



Seega võib väiksem püsikulu

tähendada suuremat viivitust

esimese päringu korral.



\### 3. Miks serv ei lahenda andmete asukohta?



Servaarvutus võimaldab käivitada

koodi kasutaja lähedal.



Minu arvutuses vähenes kolme

edasi-tagasi käigu teoreetiline

viivitus 59,1 ms võrra.



Kui andmebaas asub endiselt

Dublinis, peab servafunktsioon

vajadusel sinna päringu saatma.



Sellisel juhul jääb alles

andmebaasi kaugusest tulenev

võrguviivitus.



Samuti ei muuda serv automaatselt

isikuandmete töötlemise asukohta

lubatavaks.



Andmete asukohta ja kaitset

tuleb eraldi kontrollida.



Serv toob koodi kasutaja juurde,

aga andmed jäävad sinna,

kus nad on.



\## Piletikassa jaoks sobiv lahendus



Piletikassa põhilise serveri

jaoks sobib Node.js App Service.



Harva käivitatavaid taustatöid

saab teha serverita funktsioonidega.



Näiteks:



\- tellimuse kinnituse saatmine;

\- aegunud broneeringute eemaldamine;

\- aruannete koostamine.



Servaarvutust saab kasutada

lühikeste päringute töötlemiseks,

vahemälu kasutamiseks ja

avalike vastuste edastamiseks.



Piletite ostmisel peab säilima

andmebaasi tehingute korrektsus.



\## Täiendavad kontrollid



Minu lahenduses kontrollitakse

kutsete arvu, täitmise aega

ja mälumahtu.



Vigaste või negatiivsete

arvutusandmete korral

tagastatakse RangeError.



Arvutustes eristatakse

tasuta kutsete kvooti ja

tasuta GB-sekundite kvooti.



Puuduvad väljundsidumiste

väärtused määratakse nulliks.



\## MÕÕDETUD: proovijooks



&#x20;   node materials/check-serverless.js



&#x20;   29 kontrolli OK



| Kontrollide rühm | Tulemus |

|---|---|

| Sidumiste liigid | OK |

| Sisend- ja väljundsidumised | OK |

| GB-sekundite arvutamine | OK |

| Tasuta kvoot | OK |

| Maksumuse arvutamine | OK |

| Aja ja mälu ümardamine | OK |

| Node.js protsessi käivitamine | OK |

| Käitusaja valimine | OK |

| Serva latentsivõidu arvutamine | OK |

| Kõik kontrollid | 29/29 |



Kõik 29 kontrolli õnnestusid

esimesel proovijooksul.



Sidumiste käitumist kontrollisin

kohalikus mudelis.



Node.js protsessi käivitamise aeg

mõõdeti tegelikult minu arvutis.



Pilveteenuse maksumus ja serva

latentsivõit saadi arvutamise teel.



\## Kokkuvõte



Selle ülesande käigus õppisin,

kuidas serverita funktsioonid

ja sidumised töötavad.



Sain aru, kuidas mälu ja

täitmise aeg mõjutavad

arvutusressursi maksumust.



Minu mõõdetud Node.js protsessi

käivitamise aeg oli 36 ms.



Viie miljoni kutse arvutuslik

maksumus oli 6,40 USD kuus.



Servaarvutuse teoreetiline võit

kolme edasi-tagasi käigu puhul

oli 59,1 ms.



Piletikassa jaoks tuleb valida

käituskeskkond vastavalt töö

iseloomule, andmete asukohale,

jõudlusele ja maksumusele.

