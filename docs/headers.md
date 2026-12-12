\# Ülesanne 4 - turvapäised, sageduspiirang ja saladused



\## MÕÕDETUD kahe serveri pealt



&#x20;   X-Powered-By      haavatav "Express", parandatud null

&#x20;   nosniff           haavatav puudub, parandatud olemas

&#x20;   kuues vale parool haavatav 401, parandatud 429



Haavatav server avaldas X-Powered-By päise kaudu,

millist tarkvara ta kasutab. Parandatud server

seda informatsiooni enam ei avaldanud.



Parandatud server tagastas ka kõik kuus

nõutud turvapäist.



Kuuenda vale parooli korral vastas haavatav

server endiselt 401, kuid parandatud server

tagastas 429 ehk Too Many Requests.



\## Kolm piiri, mitte üks



&#x20;   sirvimine       300 / 1 min    IP kaupa

&#x20;   sisselogimine     5 / 15 min   IP + KASUTAJANIMI

&#x20;   ost              10 / 1 min    sessiooni kaupa



Erinevad tegevused vajavad erinevaid piiranguid.

Sirvimisel teeb kasutaja tavaliselt palju päringuid,

aga sisselogimisel ei ole nii palju katseid vaja.



Üks ühine piirang oleks kas liiga range

või ei pakuks piisavat kaitset.



Sisselogimise piirang kasutab IP-aadressi ja

kasutajanime kombinatsiooni. Ostude piirang

on seotud kasutaja sessiooniga.



\## Lukk kasvab, aga tal on LAGI



&#x20;   5 katset  -> 1 min

&#x20;   7 katset  -> 4 min

&#x20;   50 katset -> 60 min



| Ebaõnnestunud katsed | Lukustamise aeg |

|---|---|

| 4 | 0 min |

| 5 | 1 min |

| 6 | 2 min |

| 7 | 4 min |

| 50 | 60 min |



Lukustamise aeg kasvab pärast viiendat katset,

kuid ei ületa ühte tundi.



Konto lukustamine aitab peatada jõurünnet,

aga liiga pikk lukk võib takistada ka konto

tegelikul omanikul sisse logida.



Seetõttu peab lukustamine olema ajutine.



\## Kuus turvapäist



| Päis | Väärtus | Mille eest kaitseb |

|---|---|---|

| Content-Security-Policy | Piiratud allikad | Lubamatute skriptide ja ressursside laadimine |

| Strict-Transport-Security | max-age=31536000; includeSubDomains | HTTP kasutamine pärast HSTS-i jõustumist |

| X-Content-Type-Options | nosniff | Sisutüübi valesti tõlgendamine |

| Referrer-Policy | strict-origin-when-cross-origin | Täieliku URL-i lekkimine võõrale saidile |

| Permissions-Policy | camera=(), microphone=(), geolocation=() | Kaamera, mikrofoni ja asukoha lubamatu kasutamine |

| X-Frame-Options | DENY | Lehe paigutamine võõrasse raami ehk clickjacking |



Turvapäised annavad brauserile juhised,

kuidas veebilehe sisu turvalisemalt käsitleda.



Server saadab päised, kuid nende reegleid

jõustab brauser.



\## Päiste kontrollimine



Funktsioon securityHeaders() koostab kuue

turvapäise komplekti.



Funktsioon gradeHeaders() kontrollib nii

puuduvaid kui ka üleliigseid päiseid.



| Katse | Tulemus |

|---|---|

| Kõik kuus turvapäist olemas | OK |

| Ainult nosniff olemas | 5 päist puudu |

| X-Powered-By olemas | Üleliigne päis |

| Parandatud serveri päised | Kõik kuus olemas |



X-Powered-By ja Server ei peaks avaldama

rakenduse kohta tarbetut tehnilist informatsiooni.



Päiste hindamisel ei sõltu tulemus sellest,

kas päise nimi on kirjutatud suurte või

väikeste tähtedega.



Hindaja kontrollib päiste olemasolu,

mitte kõiki võimalikke väärtusi.



\## MÕÕDETUD: libisev aken



Katsetasin piirangut kolm päringut minutis.



&#x20;   esimene päring  -> lubatud

&#x20;   teine päring    -> lubatud

&#x20;   kolmas päring   -> lubatud

&#x20;   neljas päring   -> keelatud

&#x20;   teine IP        -> lubatud

&#x20;   61 sekundit hiljem -> jälle lubatud



Libisev aken arvestab iga päringu tegelikku aega.

Vanad päringud eemaldatakse arvestusest,

kui nende aeg jääb aknast välja.



Piirangu ületamisel tagastatakse Retry-After

väärtus sekundites. Klient saab selle põhjal

otsustada, millal uuesti proovida.



Õppeülesandes hoitakse päringute aegu mälus.

Päris rakenduses võiks kasutada ühist

andmehoidlat, näiteks Redist.



\## Saladused ei kuulu gitti



Gitti ei tohi lisada järgmisi andmeid:



1\. .env ja tegelikud keskkonnamuutujad.

2\. Andmebaasi paroolid.

3\. API-võtmed ja ligipääsumärgid.

4\. Privaatsed krüptograafilised võtmed.

5\. Isikuandmetega andmebaasi varukoopiad.



Kui saladus on juba gitti jõudnud, ei piisa

ainult faili kustutamisest. Väärtus võib

endiselt olla nähtav varasemates kommitides.



Lekkinud saladus tuleb kehtetuks muuta

ja asendada uuega.



\## .env.example



Näidisfail peab näitama, milliseid

keskkonnamuutujaid rakendus vajab,

ilma tegelikke saladusi avaldamata.



Proovijooksu näidis:



&#x20;   DB\_HOST=x

&#x20;   DB\_PASSWORD=y



Funktsiooni makeExample() tulemus:



&#x20;   DB\_HOST=x

&#x20;   DB\_PASSWORD=



Tavaline seadistusväärtus jäi alles,

aga parooli väärtus eemaldati.



Kasutasin lubatud muutujate nimekirja.

Kõik ülejäänud väärtused jäetakse tühjaks.



Näites kasutatud väärtused on testandmed,

mitte tegelikud ligipääsuandmed.



\## Puuduv saladus peatab käivitamise



Funktsioon requireSecrets() kontrollib,

kas kõik vajalikud muutujad on olemas.



| Katse | Tulemus |

|---|---|

| Kõik vajalikud väärtused olemas | OK |

| Kohustuslik muutuja puudub | Viga |

| Muutuja väärtus on tühi | Viga |



Veateade nimetab puuduva muutuja,

kuid ei avalda saladuse väärtust.



Rakendus ei tohiks käivituda puuduliku

turvaseadistusega.



\## Miks nosniff on oluline?



Ilma nosniff-päiseta võib brauser proovida

faili sisutüüpi ise ära arvata.



Kasutaja üleslaaditud faili võidakse seetõttu

tõlgendada teisiti, kui server kavatses.



nosniff aitab vältida sellist olukorda,

kuid failide üleslaadimisel tuleb kasutada

ka teisi turvameetmeid.



\## Miks HSTS-i alguses ettevaatlikult seadistada?



HSTS-i reegel jääb brauserisse kehtima

määratud ajaks.



Kui HTTPS ei ole õigesti seadistatud,

võib pikk HSTS-i periood põhjustada

kasutajatele ligipääsuprobleeme.



Seetõttu saab securityHeaders() funktsioonis

määrata ka lühema perioodi, näiteks 300 sekundit.



\## MÕÕDETUD: proovijooks



&#x20;   node materials/check-headers.js



&#x20;   X-Powered-By: haavatav „Express“, parandatud „null“

&#x20;   kuues vale parool: haavatav 401, parandatud 429

&#x20;   33 kontrolli OK



Kõik 33 automaatkontrolli õnnestusid.



HTTP-päiseid ja sisselogimise piirangut

kontrolliti kohalike õppeserverite vastu.



Libisevat akent ja konto lukustamise kestust

kontrolliti automaattestidega.



Päris HTTPS-ühendust, brauseri HSTS-i käitumist

ega hajutatud sageduspiirangut eraldi ei katsetatud.



\## Kokkuvõte



Selle ülesande käigus õppisin, et turvalisus

sõltub ka rakenduse seadistusest.



Turvapäised aitavad brauseril ohtlikku käitumist

piirata. Sageduspiirang vähendab korduvate

päringute ja paroolikatsete mõju.



Saladusi tuleb hoida lähtekoodist eraldi

ning nende olemasolu kontrollida käivitamisel.



Kõik need meetmed täiendavad üksteist.

