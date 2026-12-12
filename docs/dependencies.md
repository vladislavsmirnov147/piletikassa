\# Ülesanne 5 - sõltuvused, logi ja AI-kood



\## MÕÕDETUD: npm audit selle puu peal



&#x20;   pakette kokku    724

&#x20;   nõrkusi           15

&#x20;   raskeid            2

&#x20;   suhe             2,1 %



Käivitasin npm auditi oma Piletikassa projektis.



Tulemus näitas, et projektis on kokku 724

paketti ja 15 teadaolevat nõrkust.

Neist kaks kuuluvad raskete nõrkuste hulka.



Nõrkuste arvu ja pakettide arvu suhe

on ligikaudu 2,1%.



See suhe ei näita otseselt haavatavate

pakettide osakaalu, vaid auditi nõrkuste

arvu suhet sõltuvuste koguarvu.



| Näitaja | Tulemus |

|---|---:|

| Pakettide arv | 724 |

| Nõrkuste arv | 15 |

| Rasked nõrkused | 2 |

| Suhe | 2,1% |

| breaksBuild | true |



Minu projekti tulemus erineb loengus

toodud näitest, sest sõltuvuste koosseis

ja teadaolevad nõrkused võivad muutuda.



\## Logi puhastaja



&#x20;   password               -> \[eemaldatud]

&#x20;   request.authorization  -> \[eemaldatud]

&#x20;   userId, request.path   -> jäid alles



Logi peab aitama probleeme uurida,

kuid ei tohi avaldada kasutaja saladusi.



Funktsioon scrubForLog() puhastab ka

pesastatud objektid ja massiivid.



| Väli | Tulemus |

|---|---|

| password | \[eemaldatud] |

| email | \[eemaldatud] |

| request.authorization | \[eemaldatud] |

| userId | k1 |

| request.path | /api/orders |

| PASSWORD | \[eemaldatud] |



Kasutaja identifikaator jääb alles,

sest see aitab sündmusi omavahel seostada.



E-posti aadressi ega parooli ei ole

selleks vaja logisse kirjutada.



Lisaks kontrollitakse väljade nimesid

suur- ja väiketähtedest sõltumatult.



Puhastaja käsitleb ka ringviiteid ega

muuda algset objekti.



Puhastamine põhineb väljade nimedel.

See ei taga vabateksti sisse kirjutatud

saladuste automaatset tuvastamist.



\## Versioonivahemikud



| Versioon | Tähendus |

|---|---|

| ^5.2.1 | Vähemalt 5.2.1, kuid alla 6.0.0 |

| \~5.2.1 | Vähemalt 5.2.1, kuid alla 5.3.0 |

| 5.2.1 | Täpselt määratud versioon |

| \* | Piiramata versioonivalik |



Versioonivahemik määrab, milliseid

paketi versioone võib paigaldada.



Liiga lai vahemik võib tuua projekti

ootamatuid muudatusi.



\## npm install ja npm ci



| Käsk | Kasutamine |

|---|---|

| npm install | Arendamisel, võib lukustusfaili uuendada |

| npm ci | Ehitamisel, kasutab olemasolevat lukustusfaili |



Arendamisel võib sõltuvusi teadlikult muuta.

Ehitamisel peab sõltuvuste valik olema

võimalikult korratav.



\## Node.js sisseehitatud tööriistad



| Sisseehitatud tööriist | Võimalik alternatiiv välisele paketile |

|---|---|

| node --test | Eraldi testimisteek |

| node --watch | nodemon |

| node --env-file | dotenv |

| node:crypto | Krüptograafilised teegid |

| fetch | axios |



Kui vajalik funktsioon on juba Node.js-is

olemas, ei ole alati vaja uut paketti lisada.



node:crypto kasutamisel tuleb siiski valida

õige algoritm ja turvalised parameetrid.



Väiksem sõltuvuste arv tähendab ka

väiksemat võimalikku rünnakupinda.



\## Tarneahel: kuus ohumärki



| Ohumärk | Miks see on oluline |

|---|---|

| Tüpo-skvottimine | Sarnase nimega pakett võib kasutajat eksitada |

| Väga uus pakett | Puudub pikk kasutusajalugu |

| postinstall | Kood käivitatakse paigaldaja õigustega |

| Hoidla puudub | Lähtekoodi on raskem kontrollida |

| Vähe allalaadimisi | Paketi kohta on vähem kasutuskogemust |

| Hüljatud pakett | Turvaparandused võivad puududa |



Funktsioon gradePackage() kontrollib

paketi kohta antud informatsiooni.



Õppeülesandes kasutasin järgmisi piire:



\- Uus pakett: vanus alla 30 päeva.

\- Vähe kasutajaid: alla 1000 allalaadimise nädalas.

\- Hüljatud pakett: viimasest väljalaskest

&#x20; vähemalt 24 kuud.



Need on minu valitud kontrollipiirid,

mitte universaalsed turvareeglid.



\## MÕÕDETUD: paketi hindamine



| Katse | Tulemus |

|---|---|

| Pika ajalooga testpakett | OK |

| Uus pakett koos postinstall-skriptiga, hoidlata ja väheste kasutajatega | 4 leidu |

| Viimasest väljalaskest 40 kuud | abandoned |



Ohumärk ei tähenda automaatselt,

et pakett on pahatahtlik.



See tähendab, et enne paigaldamist

tuleb paketti põhjalikumalt kontrollida.



\## Auditi hindamine



Funktsioon readAudit() loeb auditi

JSON-väljundist pakettide arvu,

nõrkuste arvu ja raskete nõrkuste arvu.



Rasketeks loetakse high ja critical

tasemega nõrkused.



| Auditi tulemus | Ehituse otsus |

|---|---|

| Ainult info või low | Ei peatu |

| Moderate | Ei peatu |

| High | Peatub |

| Critical | Peatub |



Õpetaja fikseeritud testaruandes oli

814 paketti ja 14 moderate nõrkust.



&#x20;   pakette kokku    814

&#x20;   nõrkusi           14

&#x20;   raskeid            0

&#x20;   suhe             1,7 %

&#x20;   breaksBuild    false



See on fikseeritud testandmestik,

mitte minu projekti tegelik audit.



Minu projekti auditis oli 724 paketti,

15 nõrkust ja kaks rasket nõrkust.



Seetõttu tagastab hindaja breaksBuild=true.



Funktsioon määrab ehituse peatamise otsuse.

Eraldi CI-ehituse automaatset peatamist

selles ülesandes ei seadistatud.



\## AI-koodi ülevaatus: kuus kohta



| Kontrollitav koht | Mida kontrollida |

|---|---|

| SQL ja käsurida | Kas sisendit kasutatakse turvaliselt, ilma stringide liitmiseta? |

| HTML-väljund | Kas kasutatakse textContent-i või turvaliselt töödeldud HTML-i? |

| Ligipääsuõigused | Kas kontrollitakse rolli ja objekti omanikku? |

| Veakäsitlus | Kas vead käsitletakse, mitte ei neelata alla? |

| Paketinimi | Kas pakett on päriselt olemas ja usaldusväärne? |

| Saladused | Kas saladused asuvad väljaspool lähtekoodi? |



AI-ga genereeritud kood võib näida

korrektne, kuid sisaldada turvavigu.



Seetõttu tuleb seda kontrollida

samamoodi nagu inimese kirjutatud koodi.



\## Mis ei kuulu AI viipa?



\- Paroolid ja API-võtmed.

\- Privaatsed võtmed ja ühendusstringid.

\- Klientide isikuandmed.

\- Päris andmebaasi väljavõtted.

\- Konfidentsiaalne lähtekood.

\- Parandamata turvaaukude üksikasjad.



Viipades tuleb kasutada väljamõeldud

või anonüümseks muudetud näidisandmeid.



\## MÕÕDETUD: AI-koodi kontroll



Funktsioon reviewPoints() otsib

lähtekoodist võimalikke probleemseid mustreid.



| Muster | Kandidaate |

|---|---:|

| innerHTML omistamine | 1 |

| Käsurea stringide liitmine | 1 |

| Tühi catch-plokk | 1 |

| Kokku | 3 |



Turvalise textContent-i näite puhul

oli kandidaatide arv 0.



Funktsioon tagastab ka rea numbri,

et kontrollitavat kohta oleks lihtsam leida.



&#x20;   KANDIDAADID, mitte kinnitatud leiud.

&#x20;   Vajalik käsitsi ülevaatus.



\## Kolm olulist selgitust



\### 1. Miks lukustusfail käib gitti?



package-lock.json salvestab sõltuvuste

täpsed versioonid ja nende seosed.



See aitab erinevates keskkondades

kasutada sama sõltuvuste koosseisu.



Ilma lukustusfailita võivad arendaja

ja ehituskeskkond saada erinevad versioonid.



Lukustusfail ei taga siiski, et kõik

sõltuvused on turvalised.



\### 2. Miks ehitus ei tohi iga hoiatuse peal peatuda?



Kõik nõrkused ei ole sama raskusega.



Kui ehitus peatuks iga väikese hoiatuse

korral, muutuks arendamine keeruliseks.



Selles ülesandes peatab ehituse otsuse

high või critical tasemega nõrkus.



Madalamate tasemetega nõrkusi tuleb

samuti uurida ja võimalusel parandada.



Minu projekti kaks rasket nõrkust

vajavad eraldi ülevaatamist.



\### 3. Miks muster annab KANDIDAADID?



Mustripõhine kontroll ei mõista täielikult

programmi käitumist ega andmete päritolu.



Näiteks innerHTML kasutamine ei tähenda

igal juhul automaatselt XSS-i olemasolu.



Samuti võib lihtne muster mõne tegeliku

turvavea leidmata jätta.



Seetõttu annab reviewPoints() kandidaadid,

mida tuleb käsitsi kontrollida.



\## MÕÕDETUD: proovijooks



&#x20;   node materials/check-dependencies.js



&#x20;   npm audit: 724 paketti, 15 nõrkust

&#x20;   neist raskeid 2

&#x20;   suhe 2.1%

&#x20;   28 kontrolli OK



Kõik 28 automaatkontrolli õnnestusid.



Audit käivitati tegeliku Piletikassa

projekti sõltuvuste peal.



Pakettide versioone selle ülesande käigus

automaatselt ei muudetud.



\## Kokkuvõte



Selle ülesande käigus õppisin, et

rakenduse turvalisus ei sõltu ainult

minu enda kirjutatud koodist.



Ka välised paketid, logid ja AI-ga

genereeritud kood võivad sisaldada riske.



Sõltuvusi tuleb kontrollida enne paigaldamist,

logidest tuleb eemaldada tundlikud andmed

ja genereeritud kood tuleb üle vaadata.



Automaatkontrollid aitavad probleeme leida,

kuid lõplik hinnang vajab ka inimese otsust.

