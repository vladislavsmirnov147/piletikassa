\# Ülesanne 1 - keskkonnad ja majutuse valik



\## MÕÕDETUD: sama viga, sama kood



| Keskkond | Virna jälg vastuses |

|---|---|

| Development | SEES |

| Production | VÄLJAS |



Kontrollisin Expressi käitumist kahes

erinevas keskkonnas.



Mõlemas keskkonnas kasutati sama koodi

ja tekitati sama viga.



Arenduskeskkonnas sisaldas vastus

veateadet ja virna jälge.



Tootmiskeskkonnas oli vastus lühem

ning virna jälge kliendile ei saadetud.



Express muudab oma käitumist vastavalt

keskkonna seadistusele.



\## Kolm keskkonda



| Omadus | Development | Test | Production |

|---|---|---|---|

| Eesmärk | Arendamine | Testimine | Kasutajate teenindamine |

| Vahemälu | Väljas | Väljas | Sees |

| Veateated | Teade ja virn | Teade ja virn | Ainult vea ID |

| Logitase | debug | warn | info |

| Andmebaas | Arendusbaas | Testbaas | Tootmisbaas |

| Andmed | Näidisandmed | Testandmed | Tegelikud andmed |



Kõigis kolmes keskkonnas kasutatakse

sama rakenduse koodi.



Erinevused tulevad seadistusest.



Tootmiskeskkonnas ei tohi kasutajale

näidata sisemisi veateateid.



\## NODE\_ENV mõju



NODE\_ENV mõjutab ka kasutatavate

teekide käitumist.



Minu lahenduses on kirjeldatud

kolm näidet:



\- Express peidab tootmises virna jälje.

\- Express kasutab tootmises mallide vahemälu.

\- npm võib tootmises jätta arendussõltuvused paigaldamata.



Rakenduse enda seadistus tuleb

ENVIRONMENTS objektist.



Nii ei pea erinevate keskkondade jaoks

kirjutama eraldi rakendusi.



\## Keskkonnamuutujad



Funktsioon readEnvConfig() loeb

rakenduse seadistuse.



| Muutuja | Otstarve |

|---|---|

| NODE\_ENV | Keskkonna valik |

| PORT | Serveri port |

| DB\_URL | Andmebaasi ühendus |

| SESSION\_SECRET | Seansi saladus |

| DB\_POOL | Ühenduskogumi suurus |

| LOG\_LEVEL | Logimise tase |



Kohustuslikud väärtused on DB\_URL

ja SESSION\_SECRET.



Kui vajalik väärtus puudub,

katkestatakse rakenduse käivitamine.



Tundmatu NODE\_ENV väärtuse korral

tagastatakse RangeError.



\## Vaikeväärtus



&#x20;   PORT, LOG\_LEVEL       lubatud

&#x20;   SESSION\_SECRET        EI OLE lubatud



| Muutuja | Vaikeväärtus |

|---|---|

| PORT | 3000 |

| LOG\_LEVEL | Vastavalt keskkonnale |

| NODE\_ENV | development |

| DB\_POOL | 10 |

| SESSION\_SECRET | Ei ole lubatud |

| DB\_PASSWORD | Ei ole lubatud |

| API\_KEY | Ei ole lubatud |



Saladustele ei määra ma vaikeväärtusi.



Puuduv saladus peab põhjustama vea,

mitte ebaturvalise käivitamise.



Funktsioon isAllowedDefault()

eristab lubatud seadistusi saladustest.



\## MÕÕDETUD: üheksast tööst jääb sinule



&#x20;   PaaS    2

&#x20;   VPS     9

&#x20;   serv    1



&#x20;   PaaS võtab ära 7 tööd üheksast.



Funktsioon jobsForYou() tagastab

majutuse valikuga seotud ülesanded

ja nende arvu.



\## Üheksa majutusega seotud tööd



| Töö | VPS | PaaS | Serv |

|---|---|---|---|

| Operatsioonisüsteemi uuendused | Mina | Platvorm | Platvorm |

| Käituskeskkonna uuendused | Mina | Platvorm | Platvorm |

| HTTPS | Mina | Platvorm | Platvorm |

| Tulemüür | Mina | Platvorm | Platvorm |

| Taaskäivitamine | Mina | Platvorm | Platvorm |

| Skaleerimine | Mina | Platvorm | Platvorm |

| Juurutamine | Mina | Platvorm | Platvorm |

| Varundamine | Mina | Mina | Platvorm |

| Rakenduse haldamine | Mina | Mina | Mina |

| Kokku minu töid | 9 | 2 | 1 |



Tabel kirjeldab ülesandes kasutatud

majutuse vastutusmudelit.



Tegeliku teenuse puhul sõltub

vastutuse jaotus valitud platvormist

ja teenuseplaanist.



Andmete kaitse ja rakenduse

turvalisus jäävad minu vastutuseks.



\## Majutuse võrdlus



| Omadus | VPS | PaaS | Serv |

|---|---|---|---|

| Haldamine | Käsitsi | Platvormi abil | Platvormi abil |

| Minu töid | 9 | 2 | 1 |

| Kontroll keskkonna üle | Suur | Piiratud | Väiksem |

| Failisüsteem | Olemas | Sõltub teenusest | Piiratud |

| Skaleerimine | Seadistan ise | Platvormi võimalused | Platvormi võimalused |

| Sobiv kasutus | Serveri haldamise õppimine | Veebirakendus | Lühikesed päringud |



VPS annab rohkem kontrolli,

kuid nõuab rohkem haldustööd.



PaaS võimaldab keskenduda

rakenduse arendamisele.



Servaarvutus sobib töödele,

mis mahuvad selle käituskeskkonna

piirangutesse.



\## Majutuse valimine



Funktsioon adviseHosting()

aitab valida sobiva majutuse.



| Olukord | Valik |

|---|---|

| Serveri haldamise õppimine | VPS |

| Üks arendaja | Serv |

| Üks arendaja, vajalik failisüsteem | PaaS |

| Kolmeliikmeline meeskond | PaaS |



Need valikud põhinevad minu

lahenduse otsustusreeglitel.



Tegeliku rakenduse puhul tuleb

arvestada ka andmebaasi, sõltuvuste,

turvalisuse ja maksumusega.



\## Kolm olulist selgitust



\### 1. Miks peab kõigis keskkondades olema sama kood?



Kui arenduses ja tootmises kasutatakse

erinevat koodi, võivad tekkida vead,

mida testimisel ei avastata.



Sama koodi kasutamisel muutuvad

ainult keskkonnamuutujad ja seadistus.



See muudab juurutamise korratavaks

ning vähendab ootamatuid erinevusi.



\### 2. Miks ei tohi saladusel olla vaikeväärtust?



Vaikeväärtusega saladus võib olla

teistele inimestele teada.



Näiteks võib avalik seansi saladus

võimaldada autentimise kaitset rikkuda.



Kui vajalik saladus puudub,

peab rakendus käivitamisel vea andma.



See on turvalisem kui rakenduse

käivitamine ebaturvalise seadistusega.



\### 3. Miks ei ole VPS alati parim valik?



VPS annab suure kontrolli serveri üle,

kuid kõik üheksa tööd jäävad minu teha.



PaaS võtab õppemudelis enda peale

seitse tööd üheksast.



Väikese meeskonna puhul võimaldab

see kulutada rohkem aega rakenduse

arendamisele.



Kui eesmärk on õppida serveri

haldamist, on VPS sobiv valik.



Majutuse valik sõltub eesmärgist,

mitte ainult hinnast.



\## Piletikassa majutuse valik



Piletikassa põhirakenduse jaoks

eelistan PaaS-lahendust.



Rakendus kasutab Node.js-i,

Expressi ja andmebaasi.



PaaS vähendab serveri haldamise

ja hooldamisega seotud tööd.



Rakenduse äriloogika, kasutajate

õigused, saladused ja andmete kaitse

jäävad minu vastutuseks.



See seostub C14 pilveteenuste

ja jagatud vastutuse teemaga.



\## Täiendavad kontrollid



Minu lahenduses kontrollitakse

kohustuslike seadete olemasolu.



Samuti kontrollitakse pordi

ja ühenduskogumi väärtusi.



Lubatud pordi vahemik on 1–65535.



Tundmatu keskkonna või majutuse

valiku korral tagastatakse RangeError.



Tühjad kohustuslikud väärtused

ei ole lubatud.



\## MÕÕDETUD: proovijooks



&#x20;   node materials/check-environments.js



&#x20;   23 kontrolli OK



| Kontrollide rühm | Tulemus |

|---|---|

| Expressi käitumine arenduses | OK |

| Expressi käitumine tootmises | OK |

| Vastuse pikkuse võrdlus | OK |

| Keskkonnamuutujate lugemine | OK |

| Puuduva saladuse kontroll | OK |

| Vaikeväärtuste kontroll | OK |

| Majutusega seotud tööd | OK |

| Majutuse valimine | OK |

| Kõik kontrollid | 23/23 |



Kõik 23 kontrolli õnnestusid.



Expressi käitumist kontrolliti

kahe kohaliku serveri abil.



Tootmiskeskkonna vastus oli

arenduskeskkonna vastusest lühem.



\## Kokkuvõte



Selle ülesande käigus õppisin,

kuidas eristada arendus-, test-

ja tootmiskeskkonda.



Sama rakenduse kood saab töötada

erinevates keskkondades, kui

seadistus tuleb keskkonnamuutujatest.



Saladustel ei tohi olla

vaikeväärtusi.



Majutuse valikul tuleb arvestada

nii kontrolli kui ka vastutusega.



VPS jätab mulle üheksa tööd,

PaaS kaks ja serv ühe.



Piletikassa jaoks eelistan

lahendust, mis võimaldab keskenduda

rakenduse arendamisele ja turvalisusele.



Kõik 23 kontrolli on läbitud.

