\# Ülesanne 1 - mudelid, piirkonnad ja vastutus



\## Sinu kihte kaheksast



&#x20;   IaaS 5   PaaS 3   FaaS 3   SaaS 2

&#x20;   ANDMED ja ligipääs: SINU omad kõigis neljas



Proovijooksu tegelik väljund:



&#x20;   sinu kihte: IaaS 5, PaaS 3, FaaS 3, SaaS 2 — ANDMED ja ligipääs sinu omad kõigis: JAH



Pilveteenuse mudel määrab,

milliste süsteemi kihtide eest

vastutan mina ja milliste eest

vastutab teenusepakkuja.



\## Jagatud vastutus



| Kiht | IaaS | PaaS | FaaS | SaaS |

|---|---|---|---|---|

| Riistvara | Pakkuja | Pakkuja | Pakkuja | Pakkuja |

| Võrk | Pakkuja | Pakkuja | Pakkuja | Pakkuja |

| Virtualiseerimine | Pakkuja | Pakkuja | Pakkuja | Pakkuja |

| Operatsioonisüsteem | Mina | Pakkuja | Pakkuja | Pakkuja |

| Käituskeskkond | Mina | Pakkuja | Pakkuja | Pakkuja |

| Rakendus | Mina | Mina | Mina | Pakkuja |

| Andmed | Mina | Mina | Mina | Mina |

| Ligipääs | Mina | Mina | Mina | Mina |

| Minu kihte kokku | 5 | 3 | 3 | 2 |



Funktsioon whoManages() määrab,

kelle vastutusalasse kiht kuulub.



Funktsioon yourLayers() loendab

minu vastutusele jäävad kihid.



Andmed ja ligipääs jäävad minu

vastutusele kõigis neljas mudelis.



\## Pilveteenuste mudelite võrdlus



| Mudel | Näide | Minu kihte | Mis kaob minu õlult |

|---|---|---:|---|

| IaaS | Azure Virtual Machines | 5 | Füüsiline riistvara, võrk ja virtualiseerimine |

| PaaS | Azure App Service | 3 | Lisaks operatsioonisüsteem ja käituskeskkond |

| PaaS | Azure Database for MySQL | 3 | Andmebaasiserveri infrastruktuuri haldamine |

| FaaS | Azure Functions | 3 | Serveri ja käituskeskkonna haldamine |

| SaaS | Microsoft 365 | 2 | Rakenduse tehniline haldamine |

| SaaS | Google Workspace | 2 | Rakenduse paigaldamine ja uuendamine |



Kihtide arv põhineb ülesandes

kasutatud lihtsustatud kaheksa

kihi vastutusmudelil.



Tegelik vastutus sõltub ka

konkreetsest teenusest ja selle

seadistusest.



\## Sobiva mudeli valimine



Funktsioon suitableModel() aitab

valida rakendusele sobiva mudeli.



| Vajadus | Sobiv mudel |

|---|---|

| Oma operatsioonisüsteemi haldamine | IaaS |

| Püsiv WebSocket-ühendus | PaaS |

| Harva käivitatav funktsioon | FaaS |

| Valmis rakenduse kasutamine | SaaS |



Piletikassa püsiva serveri jaoks

sobib PaaS.



Harva käivitatavate taustatööde

jaoks võib kasutada FaaS-i.



Nii ei pea kogu rakendus kasutama

ainult ühte pilveteenuse mudelit.



\## MÕÕDETUD ja ARVUTATUD kõrvuti



&#x20;   kohalik edasi-tagasi        0,75 ms    MÕÕDETUD

&#x20;   Tallinn - Gävle             4,4 ms     arvutatud MIINIMUM

&#x20;   Tallinn - Amsterdam         14,6 ms

&#x20;   Tallinn - Dublin            20,0 ms

&#x20;   Tallinn - Virginia          72,4 ms

&#x20;   Tallinn - Singapur          92,7 ms



Proovijooksu tegelik väljund:



&#x20;   MÕÕDETUD kohalik edasi-tagasi: 0.75 ms

&#x20;   FÜÜSIKA miinimum Dublinini 20 ms, Singapurini 92.7 ms



Kohalik edasi-tagasi käik mõõdeti

minu arvutis HTTP-päringutega.



Esimesel proovijooksul oli

kohalik RTT 0,74 ms.



Teisel proovijooksul oli

kohalik RTT 0,75 ms.



Piirkondade RTT väärtused

on arvutatud, mitte mõõdetud.



\## RTT arvutamine



Signaali levimise kiirus

optilises kius on arvutuses:



&#x20;   200 000 km/s



RTT tähendab edasi-tagasi käiku.



Seetõttu tuleb vahemaa

korrutada kahega.



Valem:



&#x20;   RTT = 2 \* km / 200000 \* 1000



Dublini näide:



&#x20;   2 \* 2003 / 200000 \* 1000

&#x20;   = 20,03 ms

&#x20;   = 20,0 ms



\## Piirkondade järjestus



| Azure'i piirkond | Asukoht | Vahemaa | Minimaalne RTT | EL |

|---|---|---:|---:|---|

| sweden-central | Gävle | 444 km | 4,4 ms | Jah |

| west-europe | Amsterdam | 1458 km | 14,6 ms | Jah |

| north-europe | Dublin | 2003 km | 20,0 ms | Jah |

| east-us | Virginia | 7239 km | 72,4 ms | Ei |

| southeast-asia | Singapur | 9269 km | 92,7 ms | Ei |



Vahemaad pärinevad failist

materials/regions.js.



Funktsioon regionRtt() arvutab

iga piirkonna minimaalse RTT

ja järjestab piirkonnad vahemaa järgi.



Kõige lähem piirkond Tallinnale

on antud valikus Rootsi.



Tegelik võrgutee võib olla

arvutatud vahemaast pikem.



Lisaks mõjutavad tegelikku

viivitust võrguseadmed,

koormus ja serveri töötlusaeg.



\## Kohaliku ja kaugühenduse võrdlus



&#x20;   20 / 0,75 = 26,67



Dublini teoreetiline minimaalne

RTT on minu kohalikust mõõtmisest

ligikaudu 27 korda suurem.



Proovijooksu väljund:



&#x20;   Dublin on kohalikust vähemalt 27 korda kaugemal — ja seda ei vii alla ükski vahemälu



Vahemälu võib vähendada

kaugpäringute arvu.



See ei saa muuta signaali

levimise füüsikalist kiirust.



\## Tsoon ja piirkond



| Mõiste | Mille eest kaitseb |

|---|---|

| Tsoon | Ühe andmekeskuse või hoone rikke eest |

| Mitu piirkonda | Terve linna või piirkonna rikke eest |



Ühes piirkonnas võib olla

mitu käideldavustsooni.



Tsoonidel on eraldatud elektri-,

jahutus- ja võrguinfrastruktuur.



Mitme tsooni kasutamine aitab

vähendada ühe andmekeskuse

rikke mõju.



Kolm tsooni kaitsevad ühe hoone

rikke eest, mitte piirkonna eest.



Piirkondliku katastroofi korral

võivad kõik sama piirkonna

tsoonid olla mõjutatud.



Sellise riski vähendamiseks

tuleb kasutada mitut piirkonda

ja toimivat taastamisplaani.



\## Isikuandmed piiravad VALIKUT



&#x20;   isikuandmetega   3 piirkonda

&#x20;   ilma nendeta     5 piirkonda



Proovijooksu tegelik väljund:



&#x20;   valikus: isikuandmetega 3 piirkonda, ilma nendeta 5



| Tingimus | Piirkondi | Valitud piirkond |

|---|---:|---|

| Isikuandmetega | 3 | sweden-central |

| Isikuandmeteta | 5 | sweden-central |



Funktsioon isInEurope() kontrollib,

kas piirkond kuulub Euroopa Liitu.



Funktsioon pickRegion() piirab

isikuandmete korral valikut

Euroopa Liidu piirkondadega.



Mõlemal juhul valitakse

kõige lähem piirkond Rootsis.



Valitud piirkond on sama,

kuid lubatud piirkondade arv erineb.



See on ülesandes kasutatud

andmete asukoha piirang.



Tegelikkuses võib isikuandmete

edastamine väljapoole EL-i olla

lubatud täiendavate õiguslike

tingimuste täitmisel.



\## Varukoopiate asukoht



Varukoopia võib sisaldada

samu isikuandmeid nagu

põhiandmebaas.



Seetõttu tuleb kontrollida

nii põhiandmete kui ka

varukoopiate asukohta.



Varukoopia asukoht on sama

juriidiline küsimus nagu

põhiandmete asukoht.



Piletikassa puhul tuleb arvestada

kasutajate, tellimuste ja

muude isikuandmete kaitsega.



\## Kolm olulist selgitust



\### 1. Miks PaaS ja FaaS on sama vastutus?



Mõlemas mudelis jäävad minu

vastutusele rakenduse kood,

andmed ja ligipääs.



Teenusepakkuja haldab

operatsioonisüsteemi ja

käituskeskkonda.



Peamine erinevus on rakenduse

käivitamise viisis ja elueas.



PaaS sobib pikalt töötavale

serverirakendusele.



FaaS sobib sündmuste põhjal

käivitatavatele funktsioonidele.



Ka arveldamise põhimõtted

võivad olla erinevad.



\### 2. Miks kolm tsooni ei ole katastroofitaluvus?



Kolm tsooni võivad asuda

samas geograafilises piirkonnas.



Ühe tsooni rikke korral

saavad teised tsoonid

teenuse tööd jätkata,

kui rakendus on vastavalt seadistatud.



Terve piirkonna katastroof

võib mõjutada kõiki kolme tsooni.



Seetõttu on piirkondliku rikke

vastu vaja mitut piirkonda,

andmete taastamise võimalust

ja läbimõeldud arhitektuuri.



\### 3. Miks isikuandmed piiravad VALIKUT, mitte vastust?



Minu katses oli ilma isikuandmeteta

võimalik valida viie piirkonna vahel.



Isikuandmetega jäi valikusse

ainult kolm EL-i piirkonda.



Mõlemal juhul oli kõige lähem

piirkond sweden-central.



Seega jäi lõplik vastus samaks,

kuigi lubatud valik muutus.



See näitab, et andmekaitse nõue

mõjutab otsustusprotsessi ka siis,

kui lõpptulemus ei muutu.



\## Täiendavad kontrollid



Minu lahenduses kontrollitakse

ka vigaseid sisendandmeid.



Tundmatu mudeli, kihi või piirkonna

korral tagastatakse RangeError.



Negatiivne või vigane vahemaa

ei ole RTT arvutamisel lubatud.



Piirkondade andmeid kasutatakse

otse failist materials/regions.js.



Nii ei pea samu vahemaid

mitmes failis eraldi hoidma.



\## MÕÕDETUD: proovijooks



&#x20;   node materials/check-models.js



&#x20;   29 kontrolli OK



| Kontrollide rühm | Tulemus |

|---|---|

| Jagatud vastutus | OK |

| Kihtide loendamine | OK |

| Pilvemudeli valimine | OK |

| Kohaliku RTT mõõtmine | OK |

| Piirkondade RTT arvutamine | OK |

| Tsoonid ja piirkonnad | OK |

| Isikuandmete piirangud | OK |

| Varukoopiate asukoht | OK |

| Kõik kontrollid | 29/29 |



Esimesel proovijooksul õnnestus

28 kontrolli 29-st.



Üks kontroll puudutas piirkondliku

rikke kaitse kirjeldust.



Pärast sõnastuse täpsustamist

õnnestusid kõik 29 kontrolli.



Azure'i ressursse selles ülesandes

ei loodud.



Kohalik RTT mõõdeti tegelikult,

kuid piirkondade RTT väärtused

saadi arvutamise teel.



\## Kokkuvõte



Selle ülesande käigus õppisin,

kuidas pilveteenuse mudel mõjutab

minu vastutust rakenduse eest.



Sain aru, et pilveteenuse kasutamine

ei vabasta mind vastutusest

andmete ja ligipääsu eest.



Samuti õppisin eristama

käideldavustsooni ja piirkonda.



Minu mõõdetud kohalik RTT

oli 0,75 ms.



Arvutused näitasid, et piirkonna

geograafiline asukoht mõjutab

võrgu minimaalset viivitust.



Piletikassa jaoks tuleb piirkonna

valimisel arvestada nii jõudluse,

töökindluse kui ka andmekaitsega.

