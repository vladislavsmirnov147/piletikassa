\# Ülesanne 6 - konto elutsükkel



\## MÕÕDETUD: parooli vahetus



&#x20;   vale vana parool -> 403, midagi ei muutunud

&#x20;   õige vana parool -> ok, KÕIK teised sessioonid tapetud



&#x20;   vale vana parool:

&#x20;       sessioonide kustutamise kutseid -> 0

&#x20;       uue sessiooni loomise kutseid  -> 0



&#x20;   õige vana parool:

&#x20;       kustutatud sessioone -> 3 (simuleeritud)

&#x20;       uus sessioon         -> uus-sessioon

&#x20;       uus parool kehtib    -> true

&#x20;       vana parool kehtib   -> false



&#x20;   olematu kasutaja -> 404



Parooli vahetamisel kontrollin kõigepealt

kasutaja vana parooli.



Kui vana parool on vale, ei muudeta parooliräsi

ega kasutaja sessioone.



Õige parooli korral salvestatakse uus räsi,

vanad sessioonid kustutatakse ja kasutajale

luuakse uus sessioon.



Kasutaja saab jätkata rakenduse kasutamist,

kuid vanad sessioonid enam ei kehti.



\## MÕÕDETUD: taastamine



&#x20;   taastamismärgi pikkus   -> vähemalt 43 märki

&#x20;   esimene lunastamine    -> ok

&#x20;   teine lunastamine      -> false

&#x20;   aegunud märk           -> expired

&#x20;   taastamismärgi eluiga  -> 10 minutit

&#x20;   sisselogimislingi eluiga -> 15 minutit

&#x20;   tühistatud taotlusi     -> 2

&#x20;   mõlemad vanad märgid   -> false



Parooli taastamiseks kasutan Ülesandes 4

loodud makeStore hoidlat.



Uut märgihoidlat ei ole vaja kirjutada,

sest ühekordsus, räsimine ja aegumine

on juba olemas.



Taastamismärk luuakse 32 juhuslikust baidist.



Hoidlas säilitatakse märgi SHA-256 räsi,

mitte märki ennast.



| Omadus | Sisselogimislink | Taastamislink |

|---|---|---|

| Eluiga | 15 minutit | 10 minutit |

| Ühekordne | Jah | Jah |

| Hoidlas | SHA-256 räsi | SHA-256 räsi |

| Eesmärk | Sisselogimine | Konto taastamine |



Taastamislink kehtib lühemat aega,

sest selle abil saab muuta konto parooli.



Uus taastamistaotlus muudab eelmise märgi

kehtetuks.



revokeOld tühistab allesjäänud kehtiva märgi

ja tagastab arvestatud aegumata taotluste arvu.



Vastus kasutajale on alati sama:



&#x20;   Kui konto on olemas, saadame taastamislingi.



Nii ei saa vastuse põhjal teada,

kas konkreetne konto on registreeritud.



\## MÕÕDETUD: TOTP



&#x20;   koodi pikkus          -> 6 numbrit

&#x20;   sama ajaaken          -> sama kood

&#x20;   järgmine ajaaken      -> teine kood

&#x20;   teine saladus         -> teine kood



| Kontroll | Tulemus |

|---|---|

| Praeguse ajaakna kood | Lubatud |

| Eelmise ajaakna kood | Lubatud |

| Üle-eelmise ajaakna kood | Keelatud |

| Vale kood | Keelatud |



TOTP kasutab jagatud saladust ja kellaaega.



Koodi arvutamiseks kasutan HMAC-SHA1

algoritmi ja 30-sekundilist ajavahemikku.



Server lubab praeguse, eelmise ja järgmise

ajaakna koodi.



See aitab olukorras, kus kasutaja seadme

ja serveri kellad ei ole täpselt sünkroonis.



\## MÕÕDETUD: TOTP korduskasutus



&#x20;   värske kood, k1       -> isUsed: false

&#x20;   pärast markUsed       -> isUsed: true

&#x20;   sama kood, k2         -> isUsed: false



Kasutatud kood salvestatakse kasutaja kaupa.



Kui kasutaja on koodi juba kasutanud,

peab järgmine sama koodiga katse ebaõnnestuma.



Kasutatud koodi märget hoitakse 90 sekundit,

et vältida korduskasutust lubatud ajaaknas.



Õppelahenduses on isUsed ja markUsed

eraldi funktsioonid.



Päris rakenduses peab kontroll ja kasutatuks

märkimine toimuma atomaarse tegevusena.



\## MÕÕDETUD: avatud suunamine



&#x20;   /orders/42       -> ohutu

&#x20;   https://kuri.ee  -> EI ole ohutu

&#x20;   //kuri.ee        -> EI ole ohutu, kuigi algab kaldkriipsuga

&#x20;   /\\kuri.ee        -> EI ole ohutu (brauser loeb //kuri.ee)



| Tagasitee | Tulemus |

|---|---|

| /orders/42 | Lubatud |

| https://kuri.ee | Keelatud |

| //kuri.ee | Keelatud |

| /\\kuri.ee | Keelatud |



Lubatud on ainult rakendusesisesed teed.



Kontrollin ka kodeeritud teid, et ohtlikku

aadressi ei saaks peita protsendikodeeringuga.



Kui tagasitee ei ole ohutu,

kasutan vaikimisi avalehte.



\## Kliendipoolne kogemus



&#x20;   STATE\_PATH -> GET /api/me



&#x20;   signedIn: true

&#x20;   triedFrom: /orders

&#x20;   -> /orders



&#x20;   signedIn: false

&#x20;   triedFrom: /orders

&#x20;   -> /login?next=%2Forders



&#x20;   signedIn: true

&#x20;   triedFrom: //kuri.ee

&#x20;   -> /



Klient ei saa HttpOnly küpsist JavaScriptiga

lugeda.



Seetõttu küsib klient sisselogimise olekut

serverilt GET /api/me päringuga.



Kui kasutaja ei ole sisse loginud,

suunatakse ta sisselogimislehele.



Pärast edukat sisselogimist saab kasutaja

naasta algsele lehele, kui tagasitee on ohutu.



\## Kustutamine



&#x20;   sessioonid -> ESIMESENA

&#x20;   isikuandmed -> kustuta

&#x20;   ostu summa -> JÄÄB, isikuta



| Andmed | Tegevus | Põhjus |

|---|---|---|

| Sessioonid | Kustutatakse | Konto kasutamine peab kohe lõppema |

| Isikuandmed | Kustutatakse | Neid ei ole enam konto jaoks vaja |

| Parooliräsi ja autentimisandmed | Kustutatakse | Kontole ei tohi enam sisse logida |

| Ostja andmed tellimustes | Anonümiseeritakse | Tehing ei tohi olla seotud kustutatud isikuga |

| Ostu summa ja vajalikud tehinguandmed | Säilitatakse isikuta | Vajalikud tehingute arvestuseks |



\## MÕÕDETUD: kustutamise plaan



&#x20;   hasOrders: true

&#x20;   canFullyDelete: false



&#x20;   hasOrders: false

&#x20;   canFullyDelete: true



Ostudega konto kustutamise järjekord:



1\. Kustuta kõik sessioonid.

2\. Anonümiseeri ostud ja eemalda seos kasutajaga.

3\. Kustuta parooliräsi ja autentimisandmed.

4\. Kustuta kasutaja isikuandmed.

5\. Säilita vajalikud tehinguandmed isikuta.



Ostudeta konto kustutamise järjekord:



1\. Kustuta kõik sessioonid.

2\. Kustuta taastamislingid ja autentimisandmed.

3\. Kustuta kasutaja isikuandmed.

4\. Kustuta kasutajakonto.



Isik ja tehing on kaks erinevat asja.



Konto kustutamine ei tähenda automaatselt,

et kõik tehinguandmed tuleb kustutada.



Päris rakenduses tuleb arvestada ka seadusest

tulenevate andmete säilitamise kohustustega.



Selles ülesandes koostasin kustutamise plaani.

Andmebaasis päriselt andmeid ei kustutatud.



\## Miks vana parool küsitakse alati?



Kehtiv sessioon ei tõesta, et arvutit

kasutab praegu konto tegelik omanik.



Sessioon võib olla varastatud või kasutaja

võib olla jätnud arvuti lukustamata.



Kui parooli saaks muuta ilma vana paroolita,

võiks teine inimene konto üle võtta.



Vana parooli kontroll annab täiendava

kinnituse enne tundliku tegevuse tegemist.



Pärast parooli vahetamist tuleb vanad

sessioonid kehtetuks muuta.



\## Miks TOTP aken on rünnakuaken?



TOTP kood kehtib piiratud aja jooksul.



Kui server lubab ka eelmise ja järgmise

ajaakna koodi, suureneb aktsepteeritavate

koodide arv.



See parandab kasutusmugavust, kuid annab

ründajale rohkem võimalusi koodi ära arvata

või juba nähtud koodi uuesti kasutada.



Seetõttu peab ajaaken olema võimalikult väike.



Lisaks tuleb piirata katsete arvu ja

takistada kasutatud koodi korduskasutust.



Ajaaken on kompromiss, mitte lahkus.



\## Miks sessioonid kustutatakse ESIMESENA?



Kui konto kustutamise ajal jäävad sessioonid

kehtima, võib kasutaja jätkata päringute

saatmist serverile.



See võib põhjustada olukorra, kus kustutamise

ajal luuakse uusi andmeid või tellimusi.



Sessioonide kustutamine lõpetab olemasoleva

ligipääsu enne ülejäänud andmete eemaldamist.



Seejärel saab eemaldada autentimisandmed,

isikuandmed ja vajadusel anonümiseerida ostud.



Kustutamine on plaan, mitte üks DELETE.



\## Kontrollimise tulemus



&#x20;   parooli vahetus          -> OK

&#x20;   vana parooli kontroll    -> OK

&#x20;   sessioonide kustutamine  -> OK

&#x20;   uue sessiooni loomine    -> OK

&#x20;   konto taastamine         -> OK

&#x20;   märgi aegumine           -> OK

&#x20;   märgi ühekordsus         -> OK

&#x20;   TOTP                     -> OK

&#x20;   TOTP ajaaken             -> OK

&#x20;   TOTP korduskasutus       -> OK

&#x20;   kliendi olek             -> OK

&#x20;   avatud suunamise kaitse  -> OK

&#x20;   konto kustutamise plaan  -> OK



&#x20;   41 kontrolli OK

&#x20;   41/41 (100%)



Kontrollimiseks kasutasin õpetaja antud

check-lifecycle.js faili.



Proovijooksus kasutati simuleeritud sessioone,

mälus olevaid hoidlaid ja kontrollitavat kella.



Paroolide räsimine ja TOTP arvutamine

toimusid päriselt.



E-kirjade saatmist, päris HTTP serverit,

andmebaasi kustutamist ega atomaarseid

andmebaasitehinguid selles ülesandes

ei testitud.



\## C11 kokkuvõte



| Ülesanne | Kontrollid | Tulemus |

|---|---|---|

| Ex1 - Paroolid ja sisselogimine | 27/27 | OK |

| Ex2 - Sessioonid ja küpsised | 32/32 | OK |

| Ex3 - JWT ja väline autentimine | 36/36 | OK |

| Ex4 - Maagiline link ja passkey | 26/26 | OK |

| Ex5 - Vahevara, rollid ja IDOR | 36/36 | OK |

| Ex6 - Konto elutsükkel | 41/41 | OK |

| Kokku | 198/198 | 100% |



Autentimine ja autoriseerimine moodustavad

ühe tervikliku turvasüsteemi.



Turvalisus ei lõppe eduka sisselogimisega.



Piletikassas tuleb kaitsta kasutaja kontot

alates registreerimisest kuni konto

kustutamiseni.



Paroolid, sessioonid, õigused, taastamine

ja teine tegur peavad töötama koos.

