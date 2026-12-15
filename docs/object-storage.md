\# Ülesanne 4 - objektihoidla ja saladused



\## MÕÕDETUD: anonüümne päring



&#x20;   privaatne konteiner          403

&#x20;   tase blob, fail nime järgi   200

&#x20;   tase blob, LOETELU           403

&#x20;   tase konteiner, LOETELU      200



Proovijooksu tegelik väljund:



&#x20;   ANONÜÜMNE päring: privaatne 403, avalik fail 200,

&#x20;   avaliku konteineri LOETELU 403,

&#x20;   tasemel „konteiner“ loetelu 200



Katsete tegemiseks kasutasin

Azure Blob Storage'i kohalikku

emulaatorit Azurite.



Kõik HTTP vastused saadi

tegelike päringute kaudu.



\## Kolm ligipääsutaset



| Tase | Faili lugemine | Failide loetelu | Anonüümne kirjutamine |

|---|---|---|---|

| Private | Keelatud | Keelatud | Keelatud |

| Blob | Lubatud | Keelatud | Keelatud |

| Container | Lubatud | Lubatud | Keelatud |



Vaikimisi on konteiner privaatne.



Blob-tasemel saab kasutaja faili

kätte, kui ta teab selle aadressi.



Container-tasemel saab kasutaja

vaadata ka failide loetelu.



Sellisel juhul faili nimi

enam ligipääsu eest ei kaitse.



\## Ligipääsutaseme valimine



Funktsioon pickTier() valib

sobiva ligipääsutaseme.



| Piletikassa fail | Sobiv tase |

|---|---|

| Sündmuse avalik kaanepilt | Blob |

| Kasutaja pilet | Private |

| Arve | Private |

| Avalik failikataloog | Container |



Piletid ja arved peavad

olema privaatses konteineris.



Avalikud sündmuste pildid võivad

olla blob-tasemel.



Faili keeruline nimi ei asenda

ligipääsukontrolli.



\## MÕÕDETUD: SAS



&#x20;   kehtiv                       200

&#x20;   tund vana                    403

&#x20;   lugemismärgiga kirjutamine   403

&#x20;   kirjutusmärgiga kirjutamine  201



Proovijooksu tegelik väljund:



&#x20;   SAS: kehtiv 200, TUND AEGA VANA 403;

&#x20;   lugemismärgiga kirjutamine 403,

&#x20;   kirjutusmärgiga 201



SAS ehk Shared Access Signature

võimaldab anda ajutise ligipääsu

kindlale ressursile.



SAS-märgil on määratud

kehtivusaeg ja õigused.



Minu katses avas kehtiv SAS

privaatse faili.



Aegunud SAS ei võimaldanud

enam faili lugeda.



Lugemisõigusega SAS ei lubanud

faili muuta.



Kirjutusõigusega SAS võimaldas

luua uue faili.



\## SAS-i õigused ja kehtivusaeg



Funktsioon makeSasPolicy() määrab

tegevusele vajalikud õigused

ja kehtivusaja.



| Tegevus | Õigused | Kehtivusaeg |

|---|---|---|

| Allalaadimine | r | 5 minutit |

| Tavaline üleslaadimine | cw | 5 minutit |

| Suure faili üleslaadimine | cw | 20 minutit |



Õigus r tähendab lugemist.



Õigus c tähendab loomist.



Õigus w tähendab kirjutamist.



Minu lahenduses saab vähemalt

40 MB suurune üleslaadimine

pikema kehtivusaja.



Kasutan vähima vajaliku

õiguse põhimõtet.



Allalaadimiseks ei ole vaja

kirjutamise ega kustutamise õigust.



\## Kolm ligipääsuviisi



| Ligipääsuviis | Kasutaja | Õiguste ulatus |

|---|---|---|

| Konto võti | Usaldatud server | Salvestuskonto |

| SAS | Ajutise ligipääsuga klient | Kindel ressurss ja õigused |

| Identiteet | Rakendus või teenus | RBAC rolliga määratud õigused |



Konto võtit ei tohi

kliendile mitte kunagi anda.



SAS võimaldab anda kliendile

piiratud õigused ilma

konto võtit avaldamata.



Hallatud identiteet võimaldab

rakendusel autentida ilma

lähtekoodis oleva saladuseta.



\## Firebase ja Azure'i linkide võrdlus



| Omadus | Firebase getDownloadURL | Azure SAS |

|---|---|---|

| Ligipääs lingiga | Jah | Jah |

| Automaatne aegumine | Ei | Jah |

| Kindel kehtivusaeg | Puudub | Määratav |

| Piiratud tegevusõigused | Allalaadimine | Määratavad |

| Tühistamine | Märgi tühistamine | Sõltub SAS-i liigist |



C13 ülesandes kasutatud

getDownloadURL link ei aegunud

automaatselt.



SAS-märgil on kindel

kehtivuse lõpp.



Piletikassa privaatsete piletite

ja arvete jaoks eelistan

lühikese kehtivusajaga linke.



Enne lingi väljastamist tuleb

kontrollida kasutaja õigusi.

