\# Ülesanne 4 - CI/CD ja saladused



\## MÕÕDETUD: toru



&#x20;   kõik rohelised    6 sammu

&#x20;   punased testid    3 jooksis, 3 JÄI VAHELE



Minu lahenduses koosneb CI/CD toru

kuuest järjestikusest sammust.



| Samm | Roheline toru | Punased testid |

|---|---|---|

| npm ci | OK | OK |

| lint | OK | OK |

| tests (node --test) | OK | VIGA |

| npm audit | OK | Vahele jäetud |

| build | OK | Vahele jäetud |

| deploy | OK | Vahele jäetud |



Funktsioon runPipeline() peatab

toru esimese ebaõnnestunud

sammu juures.



Kui testid ebaõnnestuvad,

ei jõua rakendus juurutamiseni.



Kiired kontrollid paiknevad

toru alguses.



Nii ei kulutata vigase koodi

ehitamiseks tarbetult aega

ega ressursse.



\## Juurutamise värav



Funktsioon doesDeploy()

kontrollib haru, testide tulemust,

keskkonda ja kinnitust.



| Olukord | Juurutamine |

|---|---|

| Arendusharu | Ei |

| Main, punased testid | Ei |

| Main, rohelised testid, staging | Jah |

| Production, kinnitus puudub | Ei |

| Production, kinnitus olemas | Jah |

| Tundmatu keskkond | Ei |



Tootmiskeskkonda juurutamiseks

peavad kõik vajalikud tingimused

olema täidetud.



\## GitHub Actionsi töövoog



Funktsioon checkWorkflow()

kontrollib nelja struktuurset nõuet.



| Nõue | Otstarve |

|---|---|

| needs: build | Juurutus ootab ehitust |

| if | Juurutamine ainult main harust |

| environment: production | Keskkonna kaitse |

| npm ci | Korratav sõltuvuste paigaldamine |



Kontrollisin faili ci-workflow.yml.



Terviklik töövoog läbis kontrolli.



Kui eemaldada needs ja environment,

leitakse kaks viga.



Ilma needs tingimuseta võib

juurutamine alata enne testide

ja ehitamise lõppu.



Keskkonnakaitse võimaldab määrata

kinnitajad ja vajalikud saladused.



Minu kontroll analüüsib töövoo

struktuuri lihtsustatud kujul.



Töövoogu kontrollisin kohaliku

proovijooksuga.



\## MÕÕDETUD: saladus kujutises



&#x20;   ENV-iga kujutis

&#x20;       docker history NÄEB

&#x20;       docker inspect NÄEB



&#x20;   puhas kujutis

&#x20;       docker history EI NÄE

&#x20;       docker inspect EI NÄE



&#x20;   -e käivitusel

&#x20;       rakendus sai saladuse kätte



Katsetuses ehitati kaks Docker-kujutist.



Esimesse kujutisse lisati

testimiseks mõeldud saladus

ENV käsuga.



Teine kujutis ehitati

ilma saladuseta.



| Kontroll | Saladusega kujutis | Puhas kujutis |

|---|---|---|

| docker history | Nähtav | Puudub |

| docker image inspect | Nähtav | Puudub |



Katsetus näitab, et kujutisse

ehitatud saladust on võimalik

hiljem välja lugeda.



Docker-kujutis on jagatav artefakt.



Seetõttu ei tohi sinna lisada

andmebaasi paroole, API võtmeid

ega seansi saladusi.



\## Saladuse andmine käivitamisel



Puhas kujutis käivitati nii,

et vajalikud keskkonnamuutujad

anti konteinerile käivitamisel.



Kontrolliti kahte väärtust:



&#x20;   SESSION\_SECRET

&#x20;   DB\_URL



Rakendus sai mõlemad väärtused kätte.



Saladusi ei olnud vaja

kujutisse sisse ehitada.



Konteineri administraator võib

käivitamisel antud keskkonnamuutujaid

siiski näha.



Seetõttu tuleb piirata ka

ligipääsu töötavale konteinerile.



\## Saladuse koht ja kes teda näeb



| Saladuse koht | Kes seda näeb | Hinnang |

|---|---|---|

| Git-hoidla | Hoidla ja koopiate lugejad | VALE |

| Dockerfile ENV | Kujutise kasutajad | VALE |

| Dockerfile ARG | Ehituse andmete lugejad | VALE |

| Kohalik .env | Failile ligipääsevad kasutajad | Sobib arenduses |

| CI/CD saladuste hoidla | Volitatud töövood ja administraatorid | Sobib |

| Käivituskeskkond | Rakendus ja volitatud administraatorid | ÕIGE |



Saladustele tuleb anda ainult

vajalik ligipääs.



Kohalik .env fail ei tohi

sattuda Git-hoidlasse.



Tootmises eelistan platvormi

saladuste hoidlat ja saladuste

andmist rakendusele käivitamisel.



\## MÕÕDETUD: funktsioonilipud



&#x20;   kanaarilind 10%

&#x20;   sama kasutaja: sama vastus

&#x20;   tähtaeg möödas: 2 lippu



Kontrollisin funktsioonilippude

käitumist 1000 kasutajaga.



Kanaarilinnu lipp jagab kasutajad

püsivalt kahte rühma.



Kontroll kinnitas, et aktiveeritud

kasutajate osakaal vastas

lubatud kontrollvahemikule.



| Funktsioonilipp | Osakaal |

|---|---:|

| new\_checkout | 10% |

| dark\_theme | 100% |

| new\_search | 0% |



Funktsioon flagDecision()

kasutab SHA-256 räsi.



Sama kasutaja ja sama lipu

korral saadakse sama tulemus,

kui lipu seadistus ei muutu.



Math.random() kasutamisel võiks

kasutaja rühm iga päringuga muutuda.



Minu lahenduses sellist

vilkumist ei teki.



Tundmatu lipu korral

tagastatakse RangeError.



\## Funktsioonilippude tähtajad



Igal lipul on omanik

ja eemaldamise tähtaeg.



| Lipp | Omanik | Tähtaeg |

|---|---|---|

| new\_checkout | checkout | 2026-10-01 |

| dark\_theme | frontend | 2026-09-30 |

| new\_search | search | 2026-12-31 |



Funktsioon staleFlags()

leiab tähtaja ületanud lipud.



Kontrollkuupäev:



&#x20;   2026-10-15



Tulemus:



&#x20;   tähtaja ületanud lippe: 2



Mõlemal lipul on määratud omanik.



Unustatud funktsioonilipp

muutub tehniliseks võlaks.



Pärast funktsiooni täielikku

kasutuselevõttu tuleb

mittevajalik lipp eemaldada.



\## Funktsioonilipp ei ole juurutus



Funktsioonilipp võimaldab muuta

juba juurutatud rakenduse käitumist.



Uue funktsiooni aktiveerimiseks

ei ole alati vaja uut juurutust.



Probleemi korral saab funktsiooni

välja lülitada ilma kogu

rakendust tagasi pööramata.



See aitab vähendada vigase

funktsiooni mõju kasutajatele.



Funktsioonilipp ei asenda

autentimist ega õiguste kontrolli.



\## Muster: ENV SESSION\_SECRET ja ARG NPM\_TOKEN leitud, ENV PORT=3000 puutumata



Funktsioon secretsInDockerfile()

otsib võimalikke saladusi

Dockerfile'i käskudest.



| Rida | Käsk | Tulemus |

|---|---|---|

| 1 | FROM node:22-alpine | Ei ole kandidaat |

| 2 | ENV SESSION\_SECRET | Kandidaat |

| 3 | ARG NPM\_TOKEN | Kandidaat |

| 4 | ENV PORT=3000 | Ei ole kandidaat |



Tulemus:



&#x20;   kandidaate: 2

&#x20;   read: 2, 3



Kontroll leidis mõlemad

võimalikud saladused.



Pordi seadistust ei märgitud

saladusena.



Mustri tulemus on kandidaatide

nimekiri, mitte lõplik

turvaanalüüsi tulemus.



Leitud read tuleb käsitsi

üle kontrollida.



\## Saladuse elutsükkel



Minu lahenduses koosneb

saladuse elutsükkel viiest sammust.



1\. Loo saladus.

2\. Hoia seda turvaliselt.

3\. Anna vähim vajalik ligipääs.

4\. Vaheta saladust regulaarselt.

5\. Tühista vana saladus.



Saladuse kasutamine peab olema

kontrollitud kogu selle

elutsükli jooksul.



\## Tegutsemine lekke korral



Funktsioon leakSteps()

kirjeldab tegevusi saladuse

lekkimise korral.



Esimene samm on alati:



&#x20;   vaheta saladus



Seejärel tuleb:



\- Tühistada vana saladus.

\- Kontrollida võimalikku väärkasutust.

\- Uuendada rakenduse seadistust.

\- Kontrollida vana saladuse kehtetust.



Kui saladus lekkis Git-hoidlast,

ei piisa selle failist kustutamisest.



Kui saladus lekkis Docker-kujutisest,

tuleb ehitada uus puhas kujutis

ja eemaldada vana kasutusest.



Lekkinud saladust tuleb käsitleda

kompromiteeritud väärtusena.



\## Kolm olulist selgitust



\### 1. Miks CI on värav, mitte raport?



CI ülesanne ei ole ainult

testide tulemuste näitamine.



CI peab takistama vigase koodi

jõudmist tootmiskeskkonda.



Kui testid ebaõnnestuvad,

peavad järgnevad sammud peatuma.



Minu lahenduses jäid punaste

testide korral kolm sammu vahele.



Nende hulgas oli ka juurutamine.



Seetõttu toimib CI väravana.



\### 2. Miks ARG on sama halb kui ENV?



ENV väärtus võib jääda

Docker-kujutise seadistusse

ja ehituse ajalukku.



ARG väärtus võib samuti

sattuda ehituse metaandmetesse,

ajalukku või ehituse tulemustesse.



Seetõttu ei ole kumbki

sobiv viis saladuste

turvaliseks edastamiseks.



Kui saladust on vaja ehitamise ajal,

tuleb kasutada selleks mõeldud

BuildKit secret mount lahendust.



Rakenduse käitamiseks vajalikud

saladused tuleb anda käivitamisel.



\### 3. Miks hoidlast lekkinud saladust ei päästa kustutamine?



Git säilitab varasemad kommitid.



Kui saladus eemaldatakse

ainult praegusest failist,

võib see jääda Git-ajalukku.



Samuti võivad teistel inimestel

olla hoidla varasemad koopiad.



Ajaloo puhastamine ei muuda

juba lekkinud saladust turvaliseks.



Lekkinud saladus tuleb vahetada

ja vana väärtus tühistada.



See on ainus usaldusväärne viis

vana saladuse kasutamise peatamiseks.



\## Piletikassa CI/CD



Piletikassa puhul kasutan

järgmist töövoo põhimõtet:



&#x20;   npm ci

&#x20;       -> lint

&#x20;       -> tests

&#x20;       -> npm audit

&#x20;       -> build

&#x20;       -> deploy



Kui mõni kontroll ebaõnnestub,

ei tohi rakendus jõuda tootmisse.



Tootmiskeskkonna saladused

peavad olema eraldi lähtekoodist

ja Docker-kujutisest.



Uute funktsioonide kasutuselevõtul

saab kasutada funktsioonilippe.



Näiteks saab uut ostuprotsessi

esialgu näidata ainult

10 protsendile kasutajatest.



See seostub C15 Ex2 ülesandes

käsitletud kanaarilinnu strateegiaga.



\## Täiendavad kontrollid



Minu lahenduses kontrollitakse

ka tundmatuid keskkondi.



Funktsioonilipud sisaldavad

omanikku ja tähtaega.



Saladuste otsimise funktsioon

tagastab rea numbri, muutuja nime

ja võimaliku probleemi põhjuse.



Saladuse tegelikku väärtust

ei lisata kandidaatide nimekirja.



\## MÕÕDETUD: proovijooks



&#x20;   node materials/check-ci.js



&#x20;   33 kontrolli OK



| Kontrollide rühm | Tulemus |

|---|---|

| CI/CD toru | OK |

| Juurutamise värav | OK |

| Töövoo struktuur | OK |

| Saladus Docker-kujutises | OK |

| Puhas Docker-kujutis | OK |

| Saladus käivitamisel | OK |

| Saladuste kandidaatide otsimine | OK |

| Saladuse elutsükkel | OK |

| Funktsioonilipud | OK |

| Kasutaja püsiv rühm | OK |

| Lipu tähtaeg ja omanik | OK |

| Kõik kontrollid | 33/33 |



Kõik 33 kontrolli õnnestusid.



\## Kokkuvõte



Selle ülesande käigus õppisin,

kuidas CI/CD aitab muuta

juurutamise kontrollitavaks

ja turvalisemaks.



CI peab peatama vigase koodi

enne tootmiskeskkonda jõudmist.



Docker-kujutisse ei tohi

ehitada saladusi.



Lekkinud saladuse puhul

on kõige olulisem selle vahetamine

ja vana väärtuse tühistamine.



Funktsioonilipud võimaldavad

uusi funktsioone järk-järgult

kasutusele võtta.



Piletikassa puhul aitab see

vähendada vigaste väljalasete

mõju kasutajatele.



Kõik 33 kontrolli on läbitud.

