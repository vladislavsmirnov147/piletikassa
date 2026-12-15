\# Ülesanne 4 - hoidla ja majutus



\## MÕÕDETUD: sama fail, viis katset



&#x20;   korraldaja, image/png   ALLOWED

&#x20;   teine korraldaja        DENIED

&#x20;   3 MB                    DENIED

&#x20;   text/html               DENIED

&#x20;   contentType puudu       DENIED



Proovijooksu tegelik väljund:



&#x20;   sündmuse pilt: korraldaja ALLOWED, teise sündmuse korraldaja DENIED, 3 MB DENIED, text/html DENIED



&#x20;   sama fail, sama kasutaja, ainult contentType puudu: DENIED



| Katse | Tulemus | Põhjus |

|---|---|---|

| Korraldaja, image/png | ALLOWED | Õige omanik ja lubatud sisutüüp |

| Teine korraldaja | DENIED | Võõras sündmus |

| 3 MB fail | DENIED | Fail on liiga suur |

| text/html | DENIED | Keelatud sisutüüp |

| contentType puudub | DENIED | application/octet-stream |



Kõik viis katset andsid oodatud tulemuse.



Faili üleslaadimiseks peab kasutajal

olema vastava sündmuse korraldaja õigus.



Lisaks kontrollitakse faili suurust

ja sisutüüpi.



\## MÕÕDETUD: allalaadimislink



&#x20;   fetch ilma sisselogimiseta    HTTP 200



Proovijooksu tegelik väljund:



&#x20;   allalaadimislink SISSE LOGIMATA päringuga: HTTP 200



Funktsioon getDownloadURL() tagastas

allalaadimislingi, mis sisaldas märki.



Selle lingi kasutamiseks ei olnud

vaja eraldi sisse logida.



HTTP 200 näitab, et faili päring

õnnestus ka ilma autentimiseta.



Seetõttu tuleb privaatse faili

allalaadimislinki käsitleda saladusena.



\## Kaks linki



&#x20;   getDownloadURL       kehtib, kuni märk tühistatakse

&#x20;   allkirjastatud URL   aegub (nt 15 min pärast)



| Omadus | getDownloadURL | Allkirjastatud URL |

|---|---|---|

| Loomine | Firebase Storage SDK | Usaldatud server |

| Kehtivusaeg | Ei aegu automaatselt | Määratud kehtivusaeg |

| Autentimine lingi kasutamisel | Ei ole vajalik | Ei ole vajalik kehtiva lingi korral |

| Ligipääsu lõppemine | Märgi tühistamine või faili eemaldamine | Kehtivusaja lõppemine |

| Sobiv kasutus | Avalikud sündmuste pildid | Arved ja piletid |

| Peamine risk | Lekkinud link võib kaua kehtida | Lekkinud link töötab kuni aegumiseni |



Piletikassa avalike sündmuste piltide

jaoks sobib getDownloadURL().



Arvete ja piletite jaoks on parem

kasutada piiratud kehtivusajaga linki.



Funktsioon pickLinkKind() valib

lingi vastavalt faili avalikkusele

ja aegumise vajadusele.



Allkirjastatud URL-i tegelikku loomist

selles ülesandes ei testitud.



\## Hoidla turvareeglid



Fail laaditakse kliendist otse

Firebase Storage'i.



Seetõttu ei läbi fail minu rakenduse

tavalist serveripoolset vahevara.



Turvakontroll peab toimuma

Storage'i turvareeglites.



Sündmuse pildi üleslaadimisel

kontrollitakse järgmisi tingimusi:



\- Kasutaja on sisse logitud.

\- Kasutaja on sündmuse korraldaja.

\- Faili suurus on alla 2 MB.

\- Faili sisutüüp on lubatud.



Lubatud sisutüübid:



&#x20;   image/png

&#x20;   image/jpeg

&#x20;   image/webp



Kõik muud sisutüübid on sündmuse

pildi üleslaadimisel keelatud.



\## Korraldaja kontroll teisest teenusest



Korraldaja ei ole globaalne roll.



Korraldaja tunnus asub Firestore'is

sündmuse dokumendis.



&#x20;   /events/{eventId}



Dokumendi väli organizerId määrab,

kes vastavat sündmust korraldab.



Storage'i reegel kasutab firestore.get()

funktsiooni sündmuse andmete lugemiseks.



Seejärel võrreldakse organizerId

väärtust kasutaja uid-ga.



Nii saab korraldaja laadida pilte

enda sündmusele, kuid mitte

teise korraldaja sündmusele.



See kaitseb sündmuste pilte

IDOR-tüüpi ligipääsuvigade eest.



\## MÕÕDETUD: pildi kustutamine



Proovijooksu tegelik väljund:



&#x20;   sündmuse pildi kustutamine: teise sündmuse korraldaja DENIED, oma sündmuse korraldaja ALLOWED



| Toiming | Tulemus |

|---|---|

| Oma sündmuse pildi kustutamine | ALLOWED |

| Võõra sündmuse pildi kustutamine | DENIED |



Kustutamisel ei ole request.resource

objektis uut faili.



Seetõttu ei saa kustutamise puhul

kontrollida uue faili suurust

ega sisutüüpi.



Minu lahenduses on kustutamise

jaoks eraldi reegel.



Kustutamisel kontrollitakse

sündmuse korraldaja õigust.



\## MÕÕDETUD: failide asukohad



| Katse | Tulemus |

|---|---|

| Üleslaadimine enda kausta | ALLOWED |

| Üleslaadimine võõrasse kausta | DENIED |

| Üleslaadimine tundmatule teele | DENIED |



Kasutaja kausta tee sisaldab tema uid-d.



&#x20;   users/{uid}/{file}



Turvareegel võrdleb teel olevat uid-d

sisselogitud kasutaja tunnusega.



Tundmatud failiteed on vaikimisi keelatud.



Kasutaja isikliku kausta reegel

kontrollib omanikku.



Sündmuste piltide suuruse ja tüübi

piirangud ei laiene automaatselt

kasutaja isiklikule kaustale.



\## Failitee ja turvaline failinimi



Piletikassas kasutatakse kahte

peamist failitee kuju:



| Fail | Tee |

|---|---|

| Sündmuse pilt | events/{eventId}/{file} |

| Kasutaja fail | users/{uid}/{file} |



Faili algset nime ei kasutata

otse hoidla failitees.



Funktsioon safePath() koostab

failitee genereeritud tunnuse

ja lubatud faililaiendi põhjal.



Proovijooksus kasutatud algne nimi:



&#x20;   ../../etc/passwd.png



Genereeritud failitee:



&#x20;   users/k1/abc123.png



Algne failinimi säilitatakse

customMetadata.originalName väljal.



Tundmatu faililaiendi korral

kasutatakse laiendit .bin.



Näide:



&#x20;   evil.exe -> users/k1/x.bin



Failitee osade kontroll aitab vältida

vigaseid ja ootamatuid failiteid.



Faililaiend üksi ei tõesta

faili tegelikku sisutüüpi.



\## Üleslaadimine ühes funktsioonis



Funktsioon uploadEventImage()

ühendab kolm vajalikku asja:



\- Turvaliselt koostatud failitee.

\- Faili sisutüüp.

\- Faili metaandmed.



Proovijooksus kasutati järgmisi andmeid:



&#x20;   eventId: s1

&#x20;   name: Minu Kaanepilt.PNG

&#x20;   type: image/png

&#x20;   random: r7



Saadud failitee:



&#x20;   events/s1/r7.png



Üleslaadimise tulemus sisaldas

failiteed, sisutüüpi ja allalaadimislinki.



Kui sisutüüp puudus, kasutati

application/octet-stream väärtust.



Storage'i turvareegel keelas

sellise faili üleslaadimise.



\## Faili kontroll kahes sammus



| Samm | Kontroll |

|---|---|

| ENNE üleslaadimist | Õigused, faili suurus ja sisutüüp |

| PÄRAST üleslaadimist | Faili tegeliku sisu kontroll päästikuga |



contentType tuleb kliendilt.



Kasutaja võib esitada vale sisutüübi,

mistõttu ei saa ainult metaandmete

põhjal faili sisu täielikult usaldada.



Pärast üleslaadimist saab eraldi

funktsioon kontrollida faili tegelikku

vormingut ja vajadusel faili eemaldada.



Selles ülesandes on teine samm

kirjeldatud lahenduse osana.



Tegelikku failisisu kontrollivat

päästikut veel ei rakendatud.



\## Firebase Hosting



Firebase Hosting võimaldab majutada

rakenduse staatilisi faile.



| Hosting pakub | Hosting üksi ei paku |

|---|---|

| HTTPS | Püsivat Node.js serverit |

| CDN | WebSocketi serverit |

| Kohandatud domeeni | Andmebaasi |

| Vahemälupäiseid | Iseseisvat serveripoolset äriloogikat |

| Eelvaatekanaleid | Püsivat taustaprotsessi |



HTTPS ja CDN aitavad rakenduse

faile turvaliselt ning kiiresti edastada.



Dünaamilise serveripoolse loogika

jaoks on vaja täiendavat teenust.



\## Üheleherakenduse ümberkirjutus



SPA\_REWRITE seadistus:



&#x20;   {

&#x20;     "source": "\*\*",

&#x20;     "destination": "/index.html"

&#x20;   }



Üheleherakenduses valib marsruudi

kliendipoolne JavaScript.



Kui kasutaja avab otse näiteks

sündmuse detailvaate URL-i, ei pruugi

selle nimega HTML-faili olemas olla.



Ümberkirjutus suunab sellise päringu

index.html failile.



Seejärel kuvab kliendipoolne

marsruuter õige vaate.



\## Vahemälupäised



Funktsioon cacheHeader() määrab

faili vahemälupoliitika nime järgi.



| Fail | Cache-Control |

|---|---|

| app.a1b2c3d4.js | public, max-age=31536000, immutable |

| index.html | no-cache |

| logo.png | public, max-age=3600 |



Räsitud nimega faili saab hoida

vahemälus ühe aasta.



Kui faili sisu muutub, muutub ka

failinimes olev räsi.



HTML-faili puhul peab brauser

enne vahemälust kasutamist

kontrollima selle värskust.



Räsita failidele kasutatakse

lühemat vahemälu kehtivusaega.



\## Juurutamine ja tagasipööramine



Hostingusse juurutamise käsk:



&#x20;   firebase deploy --only hosting



Eelvaatekanali loomine:



&#x20;   firebase hosting:channel:deploy preview



Eelvaatekanal võimaldab kontrollida

uut versiooni ajutise URL-i kaudu.



Varasema versiooni taastamise näide:



&#x20;   firebase hosting:clone SITE\_ID:@VERSION\_ID SITE\_ID:live



SITE\_ID ja VERSION\_ID tuleb asendada

tegeliku saidi ja versiooni tunnustega.



Selles ülesandes kontrolliti

juurutamise käskude kirjeldusi.



Päris pilvekeskkonda rakendust

ei juurutatud.



\## Kolm olulist selgitust



\### 1. Miks kontroll kolis reeglisse?



Varasemas serveripõhises lahenduses

läbis fail enne salvestamist

serveripoolse vahevara.



Firebase Storage'i kasutamisel saab

klient faili otse hoidlasse laadida.



Kliendipoolset kontrolli saab kasutaja

muuta või sellest mööda minna.



Seetõttu peavad õiguste, suuruse

ja sisutüübi kontrollid asuma

Storage'i turvareeglites.



Minu katses lükati tagasi nii

liiga suur fail kui ka keelatud

sisutüübiga fail.



\### 2. Miks link ise on ligipääs?



getDownloadURL() tagastab lingi,

mis sisaldab allalaadimismärki.



Kui teisel inimesel on see link,

võib ta faili alla laadida

ilma eraldi sisse logimata.



Minu katses tagastas selline

päring HTTP 200.



Seetõttu ei ole allalaadimislink

lihtsalt faili aadress.



Link annab selle kasutajale

ligipääsu failile.



\### 3. Miks allkirjastatud URL aegub,

aga allalaadimislink mitte?



Allkirjastatud URL sisaldab

määratud kehtivusaega.



Pärast selle aja lõppemist

ei saa sama URL-i enam kasutada.



Firebase'i getDownloadURL()

kasutab allalaadimismärki,

mis ei aegu automaatselt.



Ligipääsu lõpetamiseks tuleb

vajadusel märk tühistada.



Seetõttu sobib pikaajaline

allalaadimislink avalikele piltidele.



Tundlike dokumentide puhul

on piiratud kehtivusajaga

allkirjastatud URL parem valik.



\## MÕÕDETUD: proovijooks



&#x20;   node materials/check-storage.js



&#x20;   36 kontrolli OK



| Kontrollide rühm | Tulemus |

|---|---|

| Korraldaja õigused | OK |

| Faili suurus ja sisutüüp | OK |

| Faili kustutamine | OK |

| Kasutaja kausta kaitse | OK |

| Tundmatute teede kaitse | OK |

| Allalaadimislink | OK |

| Turvaline failinimi | OK |

| Faili metaandmed | OK |

| Hosting ja vahemälupäised | OK |

| Kõik kontrollid | 36/36 |



Proovijooks toimus kohalikus

Firebase Emulator Suite'is.



Esimesel proovijooksul õnnestus

35 kontrolli 36-st.



Üks kontroll puudutas LINK\_KIND.badFor

selgituse sõnastust.



Pärast selgituse täpsustamist

õnnestusid kõik 36 kontrolli.



Funktsionaalsed üleslaadimise ja

ligipääsu kontrollid õnnestusid

juba esimesel proovijooksul.



\## Kokkuvõte



Selle ülesande käigus õppisin,

kuidas Firebase Storage kaitseb

kasutajate faile turvareeglite abil.



Sain aru, et faili üleslaadimisel

peavad tee, sisutüüp ja metaandmed

omavahel kokku sobima.



Samuti õppisin, et korraldaja

õigust saab kontrollida teises

Firebase'i teenuses olevate

andmete põhjal.



Allalaadimislinkide puhul on oluline

arvestada nende kehtivusaja

ja võimaliku lekkimisega.



Firebase Hosting lihtsustab

staatiliste failide majutamist,

kuid ei asenda kõiki serveri ülesandeid.



Turvaline failihaldus vajab

nii ligipääsu kontrolli kui ka

faili tegeliku sisu kontrollimist.

