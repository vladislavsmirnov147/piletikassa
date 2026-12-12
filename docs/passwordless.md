\# Ülesanne 4 - paroolideta: link ja passkey



\## MÕÕDETUD: kuus rünnakut passkey vastu



&#x20;   RIKUTUD allkiri                 -> allkiri ei klapi

&#x20;   püügisait (vale lähtekoht)      -> lähtekoht

&#x20;   vale rpId (kuri.ee)             -> rpId ei klapi

&#x20;   TEISE SEADME allkiri            -> allkiri ei klapi

&#x20;   püütud allkiri uue väljakutsega -> väljakutse ei klapi

&#x20;   kloonitud autentija             -> loendur ei kasvanud



Kõik kuus rünnakut lükati tagasi.



Allkirja kontrollimiseks kasutasin päris P-256

võtmepaari ja ECDSA allkirja.



\## Maagiline link



&#x20;   1000 märki       -> kõik erinevad, igaüks 256 bitti

&#x20;   sama märk uuesti -> already used

&#x20;   15 min hiljem    -> expired



&#x20;   märgi pikkus     -> 43 base64url märki

&#x20;   juhuslikud baidid -> 32

&#x20;   räsi algoritm    -> SHA-256

&#x20;   eluiga           -> 900 000 ms

&#x20;   tundmatu märk    -> unknown



Hoidlasse salvestan märgi räsi, mitte märki ennast.



Kui hoidla andmed lekivad, ei saa ründaja

salvestatud räsi otse sisselogimiseks kasutada.



Märk on ühekordne. Pärast esimest kasutamist

ei saa sama märgiga enam sisse logida.



Uue märgi loomisel ja salvestamisel tühistatakse

sama kasutaja varasemad kasutamata märgid.



\## Miks peab maagiline link olema ühekordne?



E-kiri jääb kasutaja postkasti alles ka pärast

sisselogimist.



Kui link töötaks mitu korda, saaks keegi

hiljem sama kirja kaudu kontole sisse logida.



Seetõttu peab link pärast esimest kasutamist

muutuma kehtetuks.



Aegumist kontrollisin ette antud testikellaga,

ilma päriselt 15 minutit ootamata.



\## Kasutajate loendamise vältimine



&#x20;   olemasolev aadress -> sama vastus

&#x20;   puuduv aadress    -> sama vastus



Vastus:



&#x20;   Kui aadress on registreeritud, saadame sisselogimislingi.



Ühtne vastus ei anna ründajale teada,

kas konkreetne e-posti aadress on registreeritud.



\## Passkey registreerimine



&#x20;   võtme tüüp         -> P-256

&#x20;   avalik võti        -> serverile

&#x20;   privaatvõti        -> jääb autentijasse

&#x20;   kasutaja kohal     -> true

&#x20;   kasutaja kontroll  -> true



Registreerimisel kontrollin:



&#x20;   tüüp               -> webauthn.create

&#x20;   väljakutse         -> peab klappima

&#x20;   lähtekoht          -> peab klappima

&#x20;   rpId räsi          -> peab klappima

&#x20;   UP                 -> kasutaja peab olema kohal



Server salvestab avaliku võtme ja loenduri.



Privaatvõti ei lahku autentijast.



\## Passkey sisselogimine



&#x20;   tüüp               -> webauthn.get

&#x20;   allkirja algoritm  -> ECDSA

&#x20;   räsi algoritm      -> SHA-256



Allkirjastatud andmed:



&#x20;   authData + SHA-256(clientDataJSON)



Server kontrollib allkirja registreerimisel

saadud avaliku võtmega.



Kui allkiri ei klapi, siis sisselogimine

ebaõnnestub.



&#x20;   korrektne allkiri  -> true

&#x20;   loendur kasvas     -> true

&#x20;   rikutud allkiri    -> false

&#x20;   teise seadme võti  -> false



\## Miks passkey kaitseb püügisaidi eest?



Passkey on seotud konkreetse domeeniga.



&#x20;   õige lähtekoht -> https://piletikassa.ee

&#x20;   õige rpId      -> piletikassa.ee

&#x20;   vale rpId      -> kuri.ee



Brauser ja autentija seovad võtme domeeniga.



Kui kasutaja satub püügisaidile, ei saa see

kasutada õige domeeni passkey-d.



Parooli puhul võib kasutaja ise kirjutada

oma parooli võltsitud sisselogimisvormi.



Passkey puhul ei ole kasutajal sellist

saladust, mida ta saaks püügisaidile sisestada.



\## Väljakutse ja kordusrünnak



Iga sisselogimise jaoks luuakse uus juhuslik

256-bitine väljakutse.



&#x20;   vana allkiri + uus väljakutse -> väljakutse ei klapi



Varem püütud allkirja ei saa kasutada

uue väljakutsega sisselogimiseks.



Päris rakenduses peab server väljakutse

salvestama ja pärast kasutamist tühistama.



\## Kloonitud autentija



&#x20;   loendur kasvab      -> sisselogimine lubatud

&#x20;   loendur ei kasva    -> võimalik kloon



Proovijooksus oli loenduri väärtus 7.



Kui autentija tagastab sama või väiksema

loenduri väärtuse, lükatakse selles

õppelahenduses sisselogimine tagasi.



Loenduri mittekasvamine võib viidata sellele,

et autentija on kloonitud.



\## Kolme meetodi võrdlus



| Meetod        | Andmeleke                         | Püük                              |

|---------------|-----------------------------------|-----------------------------------|

| Parool        | Räsisid saab proovida ära arvata   | Kasutaja võib parooli ise sisestada |

| Maagiline link| Hoidlas on ainult märgi räsi       | Linki või e-posti saab kuritarvitada|

| Passkey       | Serveris on ainult avalik võti     | Võti on seotud õige domeeniga       |



Parooli puhul sõltub turvalisus ka sellest,

kui tugev ja kordumatu on kasutaja parool.



Maagilise lingi turvalisus sõltub suuresti

kasutaja e-posti konto turvalisusest.



Passkey puhul ei piisa avaliku võtme

varastamisest sisselogimiseks.



\## Milline meetod kellele sobib?



&#x20;   korraldaja                 -> passkey

&#x20;   tavakasutaja, üks seade    -> magic\_link



Korraldajale valin passkey, sest korraldajal

on rohkem õigusi ja tema konto vajab

tugevamat kaitset.



Tavakasutajale, kellel on üks seade ja

turvaline ligipääs e-postile, sobib

maagiline link.



See võimaldab osta pileteid ilma uut

parooli loomata ja meelde jätmata.



Kui e-postist sõltumine ei ole vastuvõetav,

eelistan passkey-d.



\## Kontrollimise tulemus



&#x20;   1000 erinevat märki          -> OK

&#x20;   märgi räsi                   -> OK

&#x20;   ühekordne kasutamine         -> OK

&#x20;   aegumine                     -> OK

&#x20;   juhuslik väljakutse          -> OK

&#x20;   avaliku võtme registreerimine -> OK

&#x20;   päris ECDSA allkiri          -> OK

&#x20;   kuus rünnakut tagasi lükatud -> OK

&#x20;   autentimismeetodi valik      -> OK



&#x20;   26 kontrolli OK

&#x20;   26/26 (100%)



Kontrollimiseks kasutasin õpetaja antud

check-passwordless.js faili.



Krüptograafilised võtmed ja allkirjad on päris.



Autentija on simuleeritud ning päris e-kirjade

saatmist ja brauseri WebAuthn-i ei testitud.



\## Kokkuvõte



Maagiline link eemaldab vajaduse parooli

meelde jätta, kuid sõltub e-posti turvalisusest.



Passkey kasutab avaliku võtme krüptograafiat

ja kaitseb kasutajat püügisaidi eest.



Server ei pea passkey privaatvõtit hoidma.



Piletikassas eelistan korraldajatele passkey-d

ja tavakasutajatele sobivatel tingimustel

maagilist linki.



Püügisaidil kirjutab kasutaja parooli ise.

Passkey ei tule kaasa.

