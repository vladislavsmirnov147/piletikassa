\# Ülesanne 6 - HTTPS, pöördproxy ja väljalase



\## MÕÕDETUD: sama päring läbi päris nginxi



&#x20;   trust proxy SEES

&#x20;       ip 203.0.113.7

&#x20;       protokoll https



&#x20;   trust proxy VÄLJAS

&#x20;       ip pöördproxy aadress

&#x20;       protokoll http



Katsetuses kasutasin Dockeris töötavat

nginxi ja kahte Expressi rakendust.



Esimeses rakenduses oli trust proxy

sisse lülitatud.



Teises rakenduses oli trust proxy

välja lülitatud.



| Kontroll | Trust proxy sees | Trust proxy väljas |

|---|---|---|

| Kliendi IP | 203.0.113.7 | Pöördproxy IP |

| Protokoll | https | http |

| X-Forwarded-For | Jõudis kohale | Jõudis kohale |

| X-Content-Type-Options | nosniff | nosniff |



Mõlemale rakendusele edastati

samad päised.



Erinevus tekkis selles,

kuidas Express neid tõlgendas.



Kui trust proxy oli välja lülitatud,

nägi rakendus kliendi asemel

pöördproxy aadressi.



Katsetuses kasutati näidis-IP-aadressi

ja edastatud HTTPS-protokolli päist.



\## Pöördproxy seadistuse kontroll



Proovijooksu tulemus:



&#x20;   vigane seadistus: puudu 4

&#x20;   korrektne seadistus: puudu 0



Funktsioon auditProxy()

kontrollib nelja olulist nõuet.



| Nõue | Puudumise tagajärg |

|---|---|

| HTTP -> HTTPS | Kasutaja võib jääda krüpteerimata ühendusele |

| Host | Rakendus võib kasutada vale domeeni |

| X-Forwarded-For | Kliendi IP tuvastamine ei tööta õigesti |

| X-Forwarded-Proto | Rakendus võib arvata, et ühendus kasutab HTTP-d |



Korrektse seadistuse näide:



&#x20;   server {

&#x20;       listen 80;

&#x20;       server\_name piletikassa.ee;

&#x20;       return 301 https://$host$request\_uri;

&#x20;   }



&#x20;   server {

&#x20;       listen 443 ssl;

&#x20;       server\_name piletikassa.ee;



&#x20;       ssl\_certificate /etc/letsencrypt/live/piletikassa.ee/fullchain.pem;

&#x20;       ssl\_certificate\_key /etc/letsencrypt/live/piletikassa.ee/privkey.pem;



&#x20;       location / {

&#x20;           proxy\_pass http://127.0.0.1:3000;

&#x20;           proxy\_set\_header Host $host;

&#x20;           proxy\_set\_header X-Forwarded-For $proxy\_add\_x\_forwarded\_for;

&#x20;           proxy\_set\_header X-Forwarded-Proto $scheme;

&#x20;       }

&#x20;   }



See on Piletikassa HTTPS-seadistuse näide.



Pöördproxy võtab kasutaja päringu vastu

ja edastab selle rakendusserverile.



Node.js ei pea selles lahenduses

ise TLS-ühendust haldama.



\## Trust proxy ja sageduspiirang



Expressi seadistus:



&#x20;   app.set('trust proxy', 1);



See sobib olukorda, kus rakenduse ees

on üks usaldatud pöördproxy

ja rakendus ei ole otse avalikult ligipääsetav.



Ilma selle seadistuseta võib rakendus

näha kõiki kasutajaid ühelt IP-aadressilt.



Sellisel juhul võib ühe kasutaja

liigne päringute arv põhjustada

ka teiste kasutajate blokeerimise.



See seostub C12 Ex4 ülesandes

käsitletud sageduspiiranguga.



Funktsioon visibleIp()

modelleerib kliendi IP tuvastamist.



Kui usaldatud proxy puudub,

kasutatakse ühenduse IP-aadressi.



Ühe usaldatud proxy mudelis

kasutatakse X-Forwarded-For

viimast aadressi.



Näiteks:



&#x20;   203.0.113.66, 198.51.100.4



Tulemus:



&#x20;   198.51.100.4



Nii ei usaldata automaatselt

kliendi enda lisatud esimest aadressi.



Tootmises peab trust proxy seadistus

vastama tegelikule võrgu ülesehitusele.



\## MÕÕDETUD: väljalaskekontroll



&#x20;   kõik seitse täidetud       LUBATUD

&#x20;   varukoopia ja seire puudu EI



Puuduvad punktid:



&#x20;   backup

&#x20;   monitoring



Funktsioon check()

kontrollib kõiki seitset tingimust.



Kui vähemalt üks tingimus

on täitmata, väljalase peatatakse.



\## Väljalaske kontrollnimekiri



| Punkt | Kontrollküsimus | Seos kursusega |

|---|---|---|

| tests | Kas kõik automaatsed testid on läbitud? | C12 Ex6, C15 Ex4 |

| secrets | Kas saladused on hoidlast ja kujutisest väljas? | C12 Ex4, C15 Ex4 |

| https | Kas HTTPS, sertifikaat ja pöördproxy töötavad? | C15 Ex6 |

| migration | Kas migratsioonid on kontrollitud ja ühilduvad? | C15 Ex5 |

| backup | Kas varukoopiast on andmed prooviks TAASTATUD? | C09, C15 Ex5 |

| rollback | Kas eelmisele versioonile tagasipööramine töötab? | C15 Ex2, C15 Ex5 |

| monitoring | Kas seire, logid ja teavitused töötavad? | C14 Ex6 |



Kontrollnimekiri ei ole ainult raport.



See toimib väljalaske väravana.



Katsetuses lubati väljalase,

kui kõik seitse tingimust olid täidetud.



Kui varukoopia taastamise kontroll

ja seire puudusid, väljalaset ei lubatud.



Kontroll tagastab ka puuduvate

tingimuste nimekirja.



Katsetus kontrollib väljalaske

otsustusloogikat.



\## Sertifikaat



Ülesandes kasutatud sertifikaadi mudel:



&#x20;   kehtivus: 90 päeva

&#x20;   uuendamine: 30 päeva enne aegumist



Funktsioon certificateState()

kontrollib sertifikaadi olekut.



| Päevi jäänud | Olek | Tegevus |

|---:|---|---|

| 60 | ok | Sertifikaat kehtib |

| 30 | renew | Alusta uuendamist |

| 25 | renew | Uuenda sertifikaati |

| 0 | EXPIRED | Sertifikaat on aegunud |



Proovijooks kinnitas:



&#x20;   60 päeva -> korras

&#x20;   25 päeva -> uuenda

&#x20;   0 päeva  -> sait EI AVANE brauseris tavapäraselt



Sertifikaadi automaatne uuendamine

peab olema kontrollitud.



Certboti uuendamise proovikäsk:



&#x20;   certbot renew --dry-run



See võimaldab kontrollida

uuendamise protsessi.



Sertifikaadi oleku kontroll

on minu lahenduses modelleeritud.



\## Let's Encrypt ja tasuline sertifikaat



| Omadus | Let's Encrypt | Tasuline sertifikaat |

|---|---|---|

| Hind | Tasuta | Sõltub teenusepakkujast |

| Kehtivus | Ülesande mudelis 90 päeva | Sõltub sertifikaadist ja kehtivatest nõuetest |

| Uuendamine | Automatiseeritav | Automatiseeritav või käsitsi |

| Krüpteerimine | TLS | TLS |

| Identiteedi kontroll | Domeeni kontroll ehk DV | DV, OV või EV |

| Klienditugi | Dokumentatsioon ja kogukond | Võib sisaldada lepingulist tuge |



Tasuline sertifikaat ei tähenda

automaatselt tugevamat krüpteerimist.



Piletikassa jaoks sobib

Let's Encrypti sertifikaat,

kui domeeni kontroll ja automaatne

uuendamine on õigesti seadistatud.



Oluline on jälgida sertifikaadi

kehtivust ja uuendamise toimimist.



\## Kolm serverit



Sõna server võib tähendada

kolme erineva vastutusega süsteemi.



Minu lahenduses on need:



&#x20;   webServer

&#x20;   appServer

&#x20;   dbServer



\### Veebiserver



Veebiserveri ülesanded:



\- TLS-ühenduse lõpetamine.

\- HTTP-päringute suunamine HTTPS-ile.

\- Turvapäiste lisamine.

\- Päringute edastamine rakendusele.

\- Staatiliste failide teenindamine.



Piletikassa puhul täidab

seda rolli nginx.



\### Rakendusserver



Rakendusserveri ülesanded:



\- Marsruudid ja ärireeglid.

\- Autentimine.

\- Autoriseerimine.

\- Sisendi valideerimine.

\- Sessioonide haldamine.



Piletikassa puhul täidab

seda rolli Node.js koos Expressiga.



\### Andmebaasiserver



Andmebaasiserveri ülesanded:



\- Andmete säilitamine.

\- Võõrvõtmed ja unikaalsus.

\- Tehingud.

\- Indeksid.

\- Andmete terviklikkus.



Piletikassa puhul saab seda

rolli täita MySQL.



\## Serverite vastutuse kontroll



| Ülesanne | Vastutav server |

|---|---|

| security headers | webServer |

| HTTP -> HTTPS redirect | webServer |

| routes and business rules | appServer |

| authentication | appServer |

| foreign keys and uniqueness | dbServer |

| transactions | dbServer |



Funktsioon whoOwns()

tagastab ülesande eest vastutava serveri.



Tundmatu ülesande puhul

tagastatakse RangeError.



Minu mudelis ei ole ühtegi

ülesannet korraga kahe serveri nimekirjas.



Tegelikus süsteemis võivad

mõned kaitsemeetmed paikneda

mitmes kihis.



\## MÕÕDETUD: turvapäis



Katsetuses lisas nginx päise:



&#x20;   X-Content-Type-Options: nosniff



Expressi rakendus seda päist

ise ei lisanud.



See näitab, et veebiserver

saab täita osa turvaülesannetest

rakendusserverist sõltumatult.



Ärireeglid jäävad rakendusse.



Andmete terviklikkust kaitsevad

andmebaasi piirangud ja tehingud.



\## Kolm olulist selgitust



\### 1. Miks trust proxy puudumine lõhub sageduspiirangu?



Kui rakendus ei usalda

pöördproxy edastatud päiseid,

näeb ta ühenduse lähteaadressina

pöördproxy IP-aadressi.



Kõik kasutajad võivad seetõttu

sattuda sama sageduspiirangu alla.



Ühe kasutaja tegevus võib

mõjutada teisi kasutajaid.



Samuti võib rakendus arvata,

et HTTPS-päring kasutab HTTP-d.



See võib mõjutada Secure-küpsiste

kasutamist ja ümbersuunamist.



\### 2. Miks varukoopia tegemisest ei piisa?



Varukoopia olemasolu ei tõesta,

et andmeid saab taastada.



Varukoopia võib olla vigane,

puudulik või aegunud.



Seetõttu tuleb enne olulist

väljalaset kontrollida ka taastamist.



Piletikassa puhul on see eriti oluline,

sest tellimuste ja piletite andmeid

ei saa alati uuesti luua.



\### 3. Miks väljalaskekontroll peab olema värav?



Kontrollnimekiri peab takistama

ettevalmistamata rakenduse

tootmiskeskkonda jõudmist.



Kui testid on katki,

varukoopia taastamine kontrollimata

või seire puudub,

ei tohi väljalaset lubada.



Minu lahenduses peatavad

kaks täitmata tingimust väljalaske.



See aitab vähendada

tootmiskeskkonna rikete riski.



\## Kes saab teada, kui rakendus täna öösel kukub?



Rakenduse töökindlus ei sõltu

ainult edukast juurutamisest.



Vaja on ka töötavat seiret.



Piletikassa puhul jälgiksin:



\- Rakenduse kättesaadavust.

\- HTTP 5xx vigade arvu.

\- Päringute vastamisaega.

\- Andmebaasi ühendusi.

\- Sertifikaadi aegumist.

\- Ressursside kasutust.

\- Ebaõnnestunud piletioste.



Kui rakendus muutub kättesaamatuks,

peab seiresüsteem saatma

vastutavale inimesele teavituse.



Teavitus peab sisaldama piisavalt

infot probleemi tuvastamiseks.



Kasutaja ei peaks olema esimene,

kes rakenduse rikkest teada annab.



See seostub C14 Ex6 ülesandes

käsitletud seire ja skaleerimisega.



\## Täiendavad kontrollid



Minu lahenduses käsitletakse

ka vigast sertifikaadi päevade arvu.



Väljalase lubatakse ainult siis,

kui kõik tingimused on selgelt

väärtusega true kinnitatud.



Puuduvat väärtust ei loeta

täidetud tingimuseks.



Nginxi seadistuse kontroll

on lihtsustatud struktuurne kontroll.



Tootmises tuleb lisaks kasutada

nginxi enda seadistuse kontrolli

ja tegelikke HTTPS-päringuid.



\## MÕÕDETUD: proovijooks



&#x20;   node materials/check-release.js



&#x20;   33 kontrolli OK



| Kontrollide rühm | Tulemus |

|---|---|

| Pöördproxy seadistus | OK |

| HTTP ümbersuunamise nõue | OK |

| Edastuspäised | OK |

| Päris nginx Dockeris | OK |

| Trust proxy | OK |

| Kliendi IP tuvastamine | OK |

| Protokolli tuvastamine | OK |

| Turvapäis | OK |

| Sertifikaadi oleku mudel | OK |

| Väljalaskekontroll | OK |

| Kolme serveri vastutus | OK |

| Kõik kontrollid | 33/33 |



Kõik 33 kontrolli õnnestusid.



\## C15 kokkuvõte



| Ülesanne | Kontrollid |

|---|---:|

| Ex1 - Keskkonnad ja majutuse valik | 23/23 |

| Ex2 - Strateegiad ja Git-põhine juurutus | 27/27 |

| Ex3 - Konteiner ja korratav ehitus | 25/25 |

| Ex4 - CI/CD ja saladused | 33/33 |

| Ex5 - Migratsioonid ja tagasipööramine | 24/24 |

| Ex6 - HTTPS, pöördproxy ja väljalase | 33/33 |

| Kokku | 165/165 |



Selle kontrolltöö käigus õppisin,

kuidas rakendust ette valmistada

turvaliseks ja korratavaks juurutamiseks.



Olulised osad on keskkondade eraldamine,

juurutamise strateegia,

Docker-kujutised, CI/CD,

saladuste haldamine ja migratsioonid.



HTTPS ja pöördproxy aitavad

kaitsta kasutaja ühendust.



Väljalaskekontroll aitab vältida

ettevalmistamata rakenduse avaldamist.



Seire ja teavitused aitavad

probleemidele kiiresti reageerida.



Piletikassa peab olema mitte ainult

töötav, vaid ka turvaline,

hallatav ja taastatav.



Kõik 165 automaatset kontrolli

on edukalt läbitud.

