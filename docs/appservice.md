\# Ülesanne 3 - majutus ja andmebaas pilves



\## Rakenduse seadistamine



PaaS-teenuse kasutamisel asuvad

rakenduse seaded platvormil.



Rakendus loeb vajalikud väärtused

process.env kaudu.



Minu lahenduses kasutatakse kolme

erinevat seadete allikat.



| Allikas | Seadete lugemine |

|---|---|

| Kohalik .env fail | process.env |

| Azure Application Settings | process.env |

| Azure Key Vault | Key Vaulti viide ja process.env |



Rakenduse kood ei pea sõltuma

sellest, kus seaded asuvad.



Saladusi ei hoita lähtekoodis

ega Git-repositooriumis.



\## Puuduv seade katkestab käivituse



Funktsioon readSettings() kontrollib

kõiki nõutud seadistuse võtmeid.



Täieliku seadistuse näide:



&#x20;   DB\_HOST

&#x20;   DB\_USER

&#x20;   DB\_PASSWORD

&#x20;   DB\_NAME



Kui DB\_PASSWORD puudub, on

oodatav veateade:



&#x20;   puuduvad seaded: DB\_PASSWORD — käivitus katkeb



Rakendus peab avastama puuduvad

seaded enne kasutajate päringute

vastuvõtmist.



See aitab vältida olukorda,

kus rakendus käivitub, kuid

andmebaasiga ühendust ei saa.



\## Pesade vahetus



Oodatav tulemus pesamudelis:



&#x20;   eelvaade                 VERSION v1 -> v2

&#x20;   ilma kleepuvateta        4 muutust

&#x20;   tootmises pärast vahetust v2

&#x20;   andmebaas                prod.mysql

&#x20;   keskkond                 prod



Funktsioon swapPreview() näitab,

millised seaded muutuvad

pesade vahetamisel.



Eelvaade võimaldab kontrollida

vahetuse mõju enne selle tegemist.



\## Pesad enne vahetust



| Seade | Production | Staging |

|---|---|---|

| VERSION | v1 | v2 |

| DB\_HOST | prod.mysql | test.mysql |

| DB\_NAME | piletikassa | piletikassa\_test |

| ENVIRONMENT | prod | test |



Production on kasutajatele

mõeldud töötav rakendus.



Staging on uue versiooni

kontrollimise keskkond.



\## Kleepuvad seaded



Minu lahenduses jäävad

järgmised seaded oma pessa:



&#x20;   DB\_HOST

&#x20;   DB\_NAME

&#x20;   DB\_USER

&#x20;   DB\_PASSWORD

&#x20;   ENVIRONMENT



Need väärtused ei tohi

rakenduse versiooniga kaasa liikuda.



Eriti oluline on andmebaasi

ühenduse seadete säilitamine.



\## Pesad pärast vahetust



| Seade | Production | Staging |

|---|---|---|

| VERSION | v2 | v1 |

| DB\_HOST | prod.mysql | test.mysql |

| DB\_NAME | piletikassa | piletikassa\_test |

| ENVIRONMENT | prod | test |



Kleepuvate seadetega muutub

tootmises ainult rakenduse versioon.



Ilma kleepuvate seadeteta

muutuksid kõik neli näites

kasutatud väärtust.



Sellisel juhul hakkaks tootmine

kasutama testandmebaasi.



\## Tagasipööramine



Kui uus versioon ei tööta

ootuspäraselt, saab teha

teise pesade vahetuse.



&#x20;   esimene vahetus: v1 -> v2

&#x20;   teine vahetus:   v2 -> v1



Tagasipööramiseks ei ole vaja

vana versiooni uuesti juurutada.



Azure App Service'i tasuta

astmel juurutuspesasid ei ole.



\## Varundus ja taastamine



Varukoopia võimaldab taastada

andmeid rikke või eksliku

muudatuse korral.



Taastamise põhimõte:



&#x20;   originaal: piletikassa

&#x20;   tõmmis: mysqldump

&#x20;   taastatud baas: piletikassa\_restore



Taastamine toimub UUDE andmebaasi.



Algset andmebaasi ei kirjutata üle.



Azure'i hallatud MySQL-teenuses

loob ajahetke taastamine uue serveri.



\## Varunduse ja taastamise näide



Õppematerjali näidisandmed:



| Näitaja | Näidisväärtus |

|---|---:|

| Tõmmise suurus | 9 kB |

| Tõmmise tegemise aeg | 398 ms |

| Taastamise aeg | 1414 ms |

| Ridu originaalis | 12 |

| Ridu taastatud baasis | 12 |



Need väärtused kirjeldavad

varundamise ja taastamise näidet.



Taastamise kontrollimiseks

võrreldakse kohtade tabeli

ridade arvu enne ja pärast

taastamist.



&#x20;   SELECT COUNT(\*) FROM seat;



Oodatav tulemus:



&#x20;   originaali ridade arv = taastatud ridade arv

&#x20;   originaal jääb PUUTUMATA



Pärast taastatud andmebaasi

kontrollimist eemaldatakse

ajutine taastatud andmebaas.



Ridade arvu võrdlemine on

esmane taastamise kontroll.



Põhjalikum kontroll peab hõlmama

ka andmete sisu ja tabelite struktuuri.



\## Tulemüür, sama võõras aadress 185.20.7.9



Oodatav tulemus:



&#x20;   kitsas reeglistik    KEELATUD

&#x20;   kõik lubatud         LUBATUD



Funktsioon ipToNumber() teisendab

IPv4-aadressi arvuliseks väärtuseks.



Funktsioon ipAllowed() kontrollib,

kas aadress jääb lubatud vahemikku.



Kui ükski reegel ei sobi,

on ligipääs vaikimisi keelatud.



\## Tulemüüri reeglid



| Reegel | Mida see tegelikult teeb |

|---|---|

| 90.190.10.0 - 90.190.10.255 | Lubab kontori IP-aadresside vahemiku |

| 20.50.1.7 - 20.50.1.7 | Lubab ühe kindla rakenduse IP-aadressi |

| 0.0.0.0 - 255.255.255.255 | Lubab kõik IPv4-aadressid |

| Luba Azure'i teenused | Lubab ühendust proovida ka teistel Azure'i klientidel |

| Sobiv reegel puudub | Keelab ligipääsu vaikimisi |

| Privaatne otspunkt | Võimaldab kasutada privaatset võrguühendust |



Kõiki aadresse lubav reegel

ei kaitse andmebaasi võõraste

ühenduskatsete eest.



Tulemüüri läbimine ei tähenda

veel edukat autentimist.



Andmebaasi kasutamiseks on

endiselt vaja vastavaid õigusi.



\## Tulemüüri kontrolljuhtumid



| IP-aadress | Reeglistik | Oodatav tulemus |

|---|---|---|

| 90.190.10.42 | Kitsas | ALLOWED |

| 20.50.1.7 | Kitsas | ALLOWED |

| 185.20.7.9 | Kitsas | DENIED |

| 185.20.7.9 | Kõik lubatud | ALLOWED |

| 90.190.10 | Vigane aadress | RangeError |



Minu lahendus kontrollib ka

IP-aadresside kuju ja väärtusi.



IPv4-aadress peab koosnema

neljast arvust vahemikus 0–255.



Samuti kontrollitakse, et

vahemiku algus ei oleks

suurem kui selle lõpp.



\## Privaatne otspunkt



Andmebaasi kaitsmiseks eelistan

privaatset võrguühendust.



Privaatse otspunkti kasutamisel

saab rakendus andmebaasiga

suhelda privaatse võrgu kaudu.



Avalik ligipääs tuleb eraldi

välja lülitada.



Sellise lahenduse puhul ei ole

andmebaas avalikus võrgus.



\## Kolm olulist selgitust



\### 1. Miks kleepuvad seaded on olemas?



Production ja staging kasutavad

erinevaid andmebaase ning

erinevaid keskkonnaseadeid.



Rakenduse versiooni vahetamisel

ei tohi need seaded kaasa liikuda.



Vastasel juhul võib tootmises

olev rakendus hakata kirjutama

testandmebaasi.



Kleepuvad seaded võimaldavad

vahetada rakenduse versiooni,

säilitades õige keskkonna.



\### 2. Miks taastamine loob uue serveri?



Olemasoleva andmebaasi

ülekirjutamine võib põhjustada

täiendavat andmekadu.



Uude serverisse taastamine

võimaldab kontrollida taastatud

andmeid enne nende kasutamist.



Algne andmebaas jääb alles.



See annab võimaluse võrrelda

andmeid ja vajadusel valida,

millist andmebaasi kasutada.



\### 3. Miks luba Azure'i teenused laseb sisse ka võõra?



Azure'i teenuseid kasutavad

paljud erinevad kliendid.



Azure'i teenuste lubamine

ei tähenda ainult minu

rakenduse lubamist.



Ka teiste klientide teenused

võivad proovida andmebaasiga

ühendust luua.



Seetõttu eelistan privaatset

otspunkti, piiratud võrguühendust

ja korrektset autentimist.



\## Lahenduse funktsioonid



| Funktsioon või konstant | Ülesanne |

|---|---|

| readSettings | Nõutud seadete kontrollimine |

| SETTINGS\_PLACE | Seadete allikate kirjeldamine |

| SLOTS | Juurutuspesade kirjeldamine |

| STICKY | Keskkonnaga seotud seadete säilitamine |

| swapPreview | Vahetuse eelvaate koostamine |

| ipToNumber | IP-aadressi teisendamine arvuks |

| ipAllowed | Tulemüüri reeglite kontrollimine |

| AZURE\_RULE\_TRAP | Liiga laia Azure'i reegli selgitamine |

| REAL\_FIX | Privaatse võrguühenduse kirjeldamine |

| BACKUP | Varunduse ja taastamise põhimõtted |



\## Kontrollimine



&#x20;   node materials/check-hosting.js



Kontrollfail sisaldab 27 kontrolli.



Kontrollitakse seadete lugemist,

pesade vahetust, tagasipööramist,

tulemüüri ning andmebaasi

varundamist ja taastamist.



\## Kokkuvõte



Selle ülesande käigus õppisin,

kuidas pilvekeskkonnas rakenduse

seadeid ja juurutuspesasid hallata.



Koostasin lahenduse, mis võimaldab

enne pesade vahetamist kontrollida

seadete muutumist.



Kleepuvad seaded aitavad hoida

tootmis- ja testkeskkonna lahus.



Samuti realiseerisin IPv4-aadresside

ja tulemüüri reeglite kontrollimise.



Piletikassa jaoks on oluline,

et andmebaasi ühendused oleksid

piiratud ning saladused kaitstud.



Varundamisel tuleb säilitada

algne andmebaas ja kontrollida

taastatud andmete terviklikkust.

