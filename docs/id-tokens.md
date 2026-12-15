\# Ülesanne 2 - autentimine ja ID-märgid



\## ETTE MÕÕDETUD (check-auth.js): märgi vanus



&#x20;   vana märk roll: (puudub)

&#x20;   getIdToken(true) roll: admin



Proovijooksu tegelik väljund:



&#x20;   roll seatud „admin“; VANAS märgis on roll: (puudub)



Pärast kasutaja rolli muutmist ei muutunud

juba väljastatud ID-märgi sisu.



Uus roll ilmus alles pärast märgi

sunnitud värskendamist getIdToken(true) abil.



Vana märk võib kehtida kuni tund aega.

Seetõttu ei jõustu rolli muutmine

kõigis olemasolevates märkides kohe.



\## MÕÕDETUD: sinu setRole, enne { role: user, favouriteColour: sinine }



&#x20;   pärast role: admin, favouriteColour: sinine



Proovijooksu tegelik väljund:



&#x20;   sinu setRole pärast nõudeid { role: user, favouriteColour: sinine }: role admin, favouriteColour sinine



| Nõue | Enne | Pärast |

|---|---|---|

| role | user | admin |

| favouriteColour | sinine | sinine |



Funktsioon setRole() loeb kõigepealt

kasutaja olemasolevad kohandatud nõuded.



Seejärel ühendab funktsioon olemasolevad

nõuded uue rolliga.



Nii muutub ainult roll ning teised

kasutaja nõuded jäävad alles.



\## MÕÕDETUD: anonüümne kasutaja



&#x20;   uid       päris uid, pakkuja anonymous

&#x20;   reegel    if request.auth != null -> LÄBIB



Proovijooksu tegelik väljund:



&#x20;   anonüümsel on PÄRIS uid: Fn5bKCsX, pakkuja: anonymous



Väljundis kuvatakse kasutaja uid

esimesed kaheksa märki.



Anonüümne kasutaja saab Firebase'is

päris kasutajatunnuse ja ID-märgi.



Seetõttu on request.auth != null

ka anonüümse kasutaja puhul tõene.



Proovijooks kontrollis uid olemasolu.

Eraldi Firestore'i kirjutamist selle

reegliga selles ülesandes ei tehtud.



Anonüümset kasutajat tuleb eristada

registreeritud kasutajast pakkuja järgi.



\## Vahevara



&#x20;   märki ei olnud    user = null, mitte undefined

&#x20;   vale märk         user = null, põhjus päringule kirja



Funktsioon makeAuth() kontrollib

Authorization päises olevat Bearer-märki.



Kasutaja lisatakse päringule alles

pärast märgi edukat kontrollimist.



| Olukord | req.user | req.authError |

|---|---|---|

| Märk puudub | null | Puudub |

| Vigane märk | null | Vea põhjus |

| Kehtiv märk | Kasutaja objekt | Puudub |



Kasutaja objekt sisaldab järgmisi välju:



\- id

\- email

\- role

\- provider

\- emailVerified



Kui märgis roll puudub, kasutatakse

vaikimisi rolli user.



Roll loetakse kontrollitud ID-märgist,

mitte kliendi saadetud päringu kehast.



\## ID-märk on JWT



Firebase'i ID-märk koosneb kolmest osast:



&#x20;   header.payload.signature



| Osa | Tähendus |

|---|---|

| Header | Märgi tüüp ja algoritm |

| Payload | Kasutaja andmed ja nõuded |

| Signature | Märgi autentsuse kontroll |



JWT keskmine osa on Base64URL-kujul.



Selle lugemiseks ei ole vaja salajast võtit.



Proovijooksus loeti märgi sisust

kasutaja e-posti aadress:



&#x20;   mari@piletikassa.ee



Märgi sisu lugemine ei tähenda,

et märki võib usaldada.



Päris Firebase'i keskkonnas kontrollib

Admin SDK märgi allkirja, väljastajat,

projekti ja kehtivusaega.



\## MÕÕDETUD: ID-märgi kontroll



| Kontroll | Tulemus |

|---|---|

| JWT koosneb kolmest osast | OK |

| Märgi sisu on loetav | OK |

| Admin SDK tagastab sama uid | OK |

| Vigane märk lükatakse tagasi | OK |



Kontrollimiseks kasutati verifyIdToken().



Vigane märk:



&#x20;   prügi.prügi.prügi



lükati tagasi.



Katse toimus kohalikus Auth emulaatoris.



Emulaator ei kontrolli krüptograafilist

allkirja samamoodi nagu päris Firebase.



Seetõttu ei tõesta see katse päris

pilvekeskkonna allkirjakontrolli.



\## Kohandatud nõuete piirid



| Piirang | Tähendus |

|---|---|

| Maht | 1000 baiti kokku |

| Reserveeritud nimed | iss, aud, sub, exp, iat, auth\_time, firebase |

| Jõustumine | Alles järgmises ID-märgis |

| Vana märgi kehtivus | Kuni üks tund |



Kohandatud nõuded sobivad väikese

hulga ligipääsuõiguste hoidmiseks.



Neisse ei ole vaja salvestada

kasutaja täielikku profiili.



Funktsioon setRole() lubab kahte rolli:



\- user

\- admin



Tundmatu roll god lükatakse tagasi.



Ka organizer ei ole globaalne roll.



Korraldaja õigus sõltub konkreetsest

sündmusest ja kasutaja seosest sellega.



\## Viis autentimise pakkujat



| Pakkuja | Millega konto seotakse? | Peamine risk |

|---|---|---|

| E-post ja parool | E-posti aadressiga | Nõrk või korduv parool |

| Google | Google'i kontoga | Sõltuvus välisest kontost |

| Telefon | Telefoninumbriga | SIM-kaardi ülevõtmine |

| E-posti link | Postkastiga | Postkasti ülevõtmine või lingi lekkimine |

| Anonüümne | Seadmega | Seadme või brauseri andmete kadumine |



Igal autentimise viisil on oma eelised

ja turvalisusega seotud kompromissid.



Piletikassas võib anonüümne konto

lihtsustada ostu alustamist.



Enne ostu lõpetamist on mõistlik

siduda konto püsiva autentimisviisiga.



\## Anonüümse konto tee



1\. Kasutaja alustab anonüümselt.

2\. Broneeringu mustand töötab kohe.

3\. Ostu hetkel pakutakse konto loomist.

4\. linkWithCredential seob sama uid

&#x20;  registreeritud kontoga.



Konto sidumine võimaldab säilitada

sama kasutajatunnuse ja ostuajaloo.



Ilma konto sidumiseta võib kasutaja

seadme või brauseri andmete kadumisel

kaotada ligipääsu oma kontole.



Konto sidumise tegelikku toimingut

selles proovijooksus eraldi ei tehtud.



\## Ligipääsu kontroll



Funktsioon requireAccess() kontrollib

kasutaja identiteeti, pakkujat,

e-posti kinnitust ja rolli.



| Olukord | Tulemus |

|---|---|

| ID-märk puudub | 401 |

| ID-märk on vigane | 401 |

| Kasutaja on anonüümne | 403 |

| Nõutud e-post on kinnitamata | 403 |

| Kasutajal puudub vajalik roll | 403 |

| Kõik nõuded on täidetud | ALLOWED |



401 tähendab, et autentimine puudub

või ei ole kehtiv.



403 tähendab, et kasutaja on tuvastatud,

kuid tal puudub vajalik ligipääsuõigus.



Vigase märgi täpset tehnilist veateadet

ei saadeta kasutajale tagasi.



Vastuses kasutatakse üldist teadet:



&#x20;   märk ei kehti



Nii ei avaldata kliendile ebavajalikku

tehnilist informatsiooni.



\## MÕÕDETUD: e-posti kinnitus



| Kasutaja seisund | Nõutud kinnitus | Tulemus |

|---|---|---|

| Registreeritud kasutaja | Ei | ALLOWED |

| Kinnitamata e-post | Jah | 403 |

| Kinnitatud e-post ja õige roll | Jah | ALLOWED |

| Anonüümne kasutaja | Ei | 403 |



Proovijooksus muudeti kasutaja

emailVerified väärtuseks true.



Pärast ID-märgi värskendamist

läbis kasutaja ligipääsu kontrolli.



Tegelikku kinnituskirja ei saadetud.

Kinnituse seisundit muudeti Admin SDK-ga.



\## Kolm olulist selgitust



\### 1. Miks setRole säilitab teised nõuded?



Firebase'i setCustomUserClaims()

kirjutab olemasolevad kohandatud

nõuded tervikuna üle.



Kui saata ainult uus roll,

võivad teised nõuded kaduda.



Minu funktsioon loeb kõigepealt

olemasolevad nõuded ning lisab

nende juurde uue rolli.



Proovijooksus muutus role väärtuseks

admin, kuid favouriteColour jäi sinine.



Rolli muutmine peab toimuma

usaldatud serverikoodis.



Kasutaja ei tohi ise endale

administraatori rolli määrata.



Samaaegsete nõuete muudatuste korral

vajab lahendus täiendavat koordineerimist.



\### 2. Miks anonüümne kasutaja läbib auth != null reegli?



Anonüümne autentimine ei tähenda,

et kasutaja oleks sisse logimata.



Firebase loob anonüümsele kasutajale

päris uid ja väljastab ID-märgi.



Seetõttu ei piisa tundlike toimingute

kaitsmiseks ainult kontrollist:



&#x20;   request.auth != null



Vajadusel tuleb kontrollida ka

autentimise pakkujat ja kasutaja õigusi.



Minu funktsioon isStrongEnough()

eristab anonüümset kasutajat

registreeritud kasutajast.



\### 3. Mida checkRevoked juurde annab?



Tavaline ID-märgi kontroll hindab,

kas märk on kehtiv.



checkRevoked võimaldab lisaks

kontrollida, kas kasutaja märgid

on tagasi kutsutud või konto keelatud.



See on oluline näiteks konto

ülevõtmise või seadme kaotamise korral.



Minu vahevaras kasutatakse:



&#x20;   verifyIdToken(token, true)



Täiendav kontroll võib suurendada

päringu töötlemise aega.



Märkide tagasikutsumist päris

pilvekeskkonnas eraldi ei testitud.



\## MÕÕDETUD: proovijooks



&#x20;   node materials/check-auth.js



&#x20;   35 kontrolli OK



| Kontrollide rühm | Tulemus |

|---|---|

| ID-märgi lugemine ja kontroll | OK |

| Autentimise vahevara | OK |

| Rolli muutmine | OK |

| Kohandatud nõuete säilitamine | OK |

| Anonüümne autentimine | OK |

| Autentimise pakkujad | OK |

| Ligipääsu kontroll | OK |

| Kõik kontrollid | 35/35 |



Kõik 35 kontrolli õnnestusid

kohalikus Firebase'i keskkonnas.



\## Kokkuvõte



Selle ülesande käigus õppisin,

kuidas Firebase kasutab ID-märke

kasutaja identiteedi tõendamiseks.



Sain aru, et autentimine ja

autoriseerimine on erinevad asjad.



Autentimine ütleb, kes kasutaja on.



Autoriseerimine määrab, mida

kasutaja rakenduses teha tohib.



Samuti õppisin, et rolli muutmine

ei uuenda automaatselt vana ID-märki

ning anonüümne kasutaja on samuti

autenditud kasutaja.



Turvaline rakendus peab kontrollima

nii kasutaja identiteeti kui ka

tema õigusi iga kaitstud toimingu puhul.

