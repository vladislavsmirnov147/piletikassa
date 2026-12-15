\# Ülesanne 3 - konteiner ja korratav ehitus



\## MÕÕDETUD: kujutise suurus



Käivitasin konteinerite kontrollimiseks

faili check-container.js.



Kõik 25 kontrolli õnnestusid.



Ülesande näidismõõtmised:



&#x20;   naiivne (node:22, npm install)     1690 MB

&#x20;   mitmeastmeline (alpine, üks fail)   239 MB



Näidismõõtmiste põhjal on

mitmeastmeline kujutis ligikaudu

7,1 korda väiksem.



Kujutise suuruse vähenemine:



&#x20;   1690 - 239 = 1451 MB



See tähendab ligikaudu 85,9%

väiksemat kujutist.



Mitmeastmelise ehituse puhul

ei ole lõplikus kujutises vaja

kõiki ehitamiseks kasutatud tööriistu.



\## Naiivse Dockerfile'i neli puudust



Minu lahenduses on kirjeldatud

neli peamist probleemi:



1\. Suur baaskujutis sisaldab liigseid tööriistu.

2\. Koodi kopeerimine enne paigaldamist tühistab vahemälu.

3\. npm install võib muuta lukustusfaili.

4\. Lõppkujutis sisaldab arendussõltuvusi.



Naiivne lahendus on lihtne,

kuid selle kujutis on suurem

ja ehitus vähem korratav.



\## Mitmeastmeline ehitus



Minu Dockerfile kasutab kahte astet.



Esimeses astmes paigaldatakse

sõltuvused ja ehitatakse rakendus.



&#x20;   FROM node:22 AS build

&#x20;   WORKDIR /app

&#x20;   COPY package.json package-lock.json ./

&#x20;   RUN npm ci

&#x20;   COPY server.js ./

&#x20;   RUN npm run build



Teises astmes kasutatakse

ainult ehituse tulemust.



&#x20;   FROM node:22-alpine

&#x20;   WORKDIR /app

&#x20;   ENV NODE\_ENV=production

&#x20;   COPY --from=build /app/dist/server.cjs ./server.cjs

&#x20;   USER node

&#x20;   EXPOSE 3000

&#x20;   CMD \["node", "server.cjs"]



Lõplik kujutis sisaldab

rakenduse käitamiseks vajalikku

keskkonda ja ehitatud faili.



Rakendus töötab node kasutajana,

mitte root kasutajana.



See vähendab liigsete õigustega

seotud turvariske.



\## Dockerfile'ide võrdlus



| Omadus | Naiivne | Mitmeastmeline |

|---|---|---|

| Baaskujutis | node:22 | node:22-alpine |

| Sõltuvused | npm install | npm ci |

| Kihtide järjekord | Kood enne sõltuvusi | Sõltuvused enne koodi |

| Lõplik sisu | Kood ja sõltuvused | Ehitatud server.cjs |

| Kasutaja | root | node |

| Keskkond | Vaikimisi | production |



Mitmeastmeline ehitus aitab

vähendada kujutise suurust

ning eraldada ehitamise

rakenduse käitamisest.



\## MÕÕDETUD: vahemälu



Ülesande näidismõõtmised:



&#x20;   esimene ehitus                  15 845 ms

&#x20;   pärast ÜHE koodirea muutust      4 037 ms

&#x20;   npm ci kiht teisel ehitusel      CACHED



Näidismõõtmiste põhjal:



&#x20;   15 845 - 4037 = 11 808 ms



Teine ehitus on ligikaudu

3,9 korda kiirem.



Docker kasutab varasemate

ehituste kihte uuesti,

kui nende sisend ei ole muutunud.



Minu lahenduses kopeeritakse

package.json ja package-lock.json

enne rakenduse lähtekoodi.



Seetõttu ei pea ühe koodirea

muutmisel kõiki sõltuvusi

uuesti paigaldama.



\## Kihtide järjekord



Funktsioon layerOrder()

kontrollib Dockerfile'i

käskude järjekorda.



Vale järjekord:



&#x20;   COPY . .

&#x20;   RUN npm install



Õige järjekord:



&#x20;   COPY package.json package-lock.json ./

&#x20;   RUN npm ci

&#x20;   COPY server.js ./



Harvem muutuvad failid

peavad olema varasemates kihtides.



Sagedamini muutuv lähtekood

kopeeritakse hiljem.



\## ARVUTATUD: vahemälu võit



Funktsioon buildTime()

arvutab ehituse kestuse

ja vahemäluga säästetud aja.



Arvutusmudelis:



&#x20;   sõltuvuste paigaldamine: 40 sekundit

&#x20;   koodi kopeerimine: 2 sekundit



| Olukord | Ehitusaeg |

|---|---:|

| Vale kihtide järjekord | 42 s |

| Õige kihtide järjekord | 2 s |

| Säästetud aeg | 40 s |



Õige kihtide järjekord

vähendab selles mudelis

ehitusaega ligikaudu 95%.



See on arvutuslik võrdlus,

mitte tegeliku Docker-ehituse kestus.



\## MÕÕDETUD: ehituse kontekst



Ülesande näidismõõtmised:



&#x20;   ilma .dockerignore-ta   3813 kB, 7 faili

&#x20;   temaga                    83 kB, 4 faili



Näidismõõtmiste põhjal:



&#x20;   3813 - 83 = 3730 kB



Ehituse kontekst on ligikaudu

46 korda väiksem.



Ehituse kontekst tähendab faile,

mis saadetakse Dockerile

ehitamiseks.



Kõiki projekti faile ei ole

ehitamiseks vaja.



\## .dockerignore



Minu lahenduses kasutatakse

järgmisi välistusi:



&#x20;   node\_modules

&#x20;   .git

&#x20;   \*.log

&#x20;   .env

&#x20;   .env.\*

&#x20;   dist

&#x20;   coverage



| Fail või kaust | Välistamise põhjus |

|---|---|

| node\_modules | Sõltuvused paigaldatakse konteineris |

| .git | Git-ajalugu ei ole käitamiseks vajalik |

| \*.log | Logid võivad sisaldada tundlikke andmeid |

| .env | Võib sisaldada saladusi |

| .env.\* | Keskkonnapõhised saladused |

| dist | Ehituse tulemus luuakse uuesti |

| coverage | Testimise aruanded ei ole vajalikud |



Funktsioon contextSize()

arvutab ehituse konteksti

jäävate failide suuruse

ja välistatud failide mahu.



Väiksem kontekst aitab

vähendada ehitamiseks

saadetavate andmete hulka.



Saladuste välistamine aitab

vältida nende sattumist kujutisse.



\## npm ci ja npm install



| Omadus | npm install | npm ci |

|---|---|---|

| Lukustusfail kohustuslik | Ei | Jah |

| Võib muuta lukustusfaili | Jah | Ei |

| Puhas paigaldamine | Ei ole tagatud | Jah |

| Korratav sõltuvuste paigaldus | Ei ole tagatud | Jah |

| Arenduseks | Sobib | Sobib |

| CI/CD ehituseks | Ei ole eelistatud | Eelistatud |



npm install sobib sõltuvuste

lisamiseks ja muutmiseks.



npm ci kasutab lukustusfailis

määratud sõltuvuste versioone.



Kui package.json ja lukustusfail

ei ole omavahel kooskõlas,

lõpeb npm ci veaga.



See aitab vältida ootamatuid

sõltuvuste muudatusi ehitamisel.



\## Korratav ehitus



Funktsioon isRepeatable()

kontrollib lukustusfaili

olemasolu ja paigalduskäsku.



| Lukustusfail | Käsk | Korratav |

|---|---|---|

| Olemas | npm ci | Jah |

| Olemas | npm install | Ei ole tagatud |

| Puudub | npm install | Ei |

| Puudub | npm ci | Ei |



Korratav ehitus tähendab,

et sama lähtekoodi ja

fikseeritud sõltuvuste põhjal

saab rakenduse uuesti ehitada.



Minu lahenduses kontrollitakse

sõltuvuste paigaldamise korratavust.



Täielikuks korratavuseks tuleb

fikseerida ka baaskujutise digest

ja muud ehituskeskkonna sisendid.



\## Kolm olulist selgitust



\### 1. Miks sõltuvused kopeeritakse enne lähtekoodi?



Sõltuvused muutuvad tavaliselt

harvem kui rakenduse lähtekood.



Kui kopeerin kogu lähtekoodi

enne npm ci käsku, võib iga

koodimuudatus tühistada

sõltuvuste paigaldamise kihi.



Õige järjekord võimaldab

seda kihti uuesti kasutada.



Nii muutub järgmine ehitus

kiiremaks.



\### 2. Miks mitmeastmeline kujutis on väiksem?



Rakenduse ehitamiseks võib

vaja minna tööriistu ja

arendussõltuvusi.



Rakenduse käitamiseks ei ole

kõiki neid tööriistu vaja.



Mitmeastmelise ehituse puhul

jäävad ehitamiseks kasutatud

tööriistad esimesse astmesse.



Lõplikku kujutisse kopeeritakse

ainult vajalik ehituse tulemus.



See vähendab kujutise suurust

ja võimalikke turvariske.



\### 3. Miks npm ci on CI/CD jaoks parem?



npm ci kasutab lukustusfailis

määratud sõltuvusi.



See ei uuenda lukustusfaili

ega vali tahtlikult uusi versioone.



Nii saab erinevates keskkondades

kasutada samu sõltuvusi.



See aitab vältida olukorda,

kus rakendus töötab minu arvutis,

kuid serveris enam ei tööta.



\## Piletikassa konteiner



Piletikassa puhul kasutaksin

mitmeastmelist Dockerfile'i.



Rakenduse seadistus ja saladused

tulevad keskkonnamuutujatest.



Andmebaasi paroolid ja seansi

saladused ei kuulu kujutisse.



Rakenduse kujutis peab olema

võimalikult väike ning sisaldama

ainult käitamiseks vajalikku.



See seostub C15 Ex1 ülesandega,

kus eristasin arendus- ja

tootmiskeskkonda.



Samuti seostub see C15 Ex2

juurutamise ja tagasipööramisega.



Eelmise kujutise kasutamine

võimaldab taastada rakenduse

varasema versiooni.



\## Täiendavad kontrollid



Minu lahenduses kontrollitakse

ehitusaegade ja failisuuruste

sisendväärtusi.



Negatiivsed väärtused

ei ole lubatud.



Konteiner töötab node kasutajana.



Ehituse kontekstist jäetakse

välja saladusi sisaldavad failid.



\## MÕÕDETUD: proovijooks



&#x20;   node materials/check-container.js



&#x20;   25 kontrolli OK



| Kontrollide rühm | Tulemus |

|---|---|

| Naiivne Dockerfile | OK |

| Mitmeastmeline Dockerfile | OK |

| Kihtide järjekord | OK |

| Vahemälu arvutamine | OK |

| Ehituse kontekst | OK |

| .dockerignore | OK |

| npm ci ja npm install | OK |

| Korratav ehitus | OK |

| Docker-ehitus | OK |

| Kõik kontrollid | 25/25 |



Kõik 25 kontrolli õnnestusid.



Dokumentatsioonis toodud täpsed

kujutiste suurused, ehitusajad

ja konteksti mahud on ülesande

näidismõõtmised.



\## Kokkuvõte



Selle ülesande käigus õppisin,

kuidas konteiner aitab muuta

rakenduse juurutamise korratavaks.



Mitmeastmeline ehitus vähendab

lõpliku kujutise suurust.



Õige kihtide järjekord võimaldab

kasutada ehituse vahemälu.



.dockerignore vähendab ehituse

konteksti ja aitab kaitsta saladusi.



npm ci võimaldab paigaldada

lukustusfailis määratud sõltuvused.



Piletikassa jaoks on oluline,

et sama rakenduse versiooni

saaks kasutada erinevates

keskkondades.



Kõik 25 kontrolli on läbitud.

