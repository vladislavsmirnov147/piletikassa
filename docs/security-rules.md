\# Ülesanne 3 - Firestore ja turvareeglid



\## MÕÕDETUD: vale reegel



&#x20;   if true             sisse logimata LUGES ja KIRJUTAS

&#x20;   if auth != null     ANONÜÜMNE kirjutas võõrasse profiili



Proovijooksu tegelik väljund:



&#x20;   „kõik lubatud“: sisse logimata lugemine ALLOWED, kirjutamine ALLOWED



&#x20;   „if request.auth != null“: ANONÜÜMNE kirjutas võõrasse: ALLOWED



Esimeses katses kasutasin reeglit,

mis lubas kõiki lugemis- ja kirjutamistoiminguid.



Sisse logimata kasutaja sai lugeda

ja muuta teise kasutaja dokumenti.



Teises katses lubasin ligipääsu

ainult sisselogitud kasutajatele.



Ka anonüümne kasutaja sai muuta

võõrast profiili, sest Firebase

käsitleb teda autenditud kasutajana.



Mõlemad reeglid on ebaturvalised.



\## MÕÕDETUD: reegel ei ole filter



&#x20;   kõik ostud            DENIED

&#x20;   where userId ==       ALLOWED



Proovijooksu tegelik väljund:



&#x20;   päring KÕIGI ostude peale: DENIED | OMA ostude peale: ALLOWED



| Päring | Tulemus |

|---|---|

| Kõik ostud ilma filtrita | DENIED |

| Ostud filtriga userId == k-basic | ALLOWED |



Filtrita päring ei tagastanud ühtegi

dokumenti, vaid lõppes veaga.



Firestore ei eemalda päringu tulemusest

automaatselt keelatud dokumente.



Päring peab ise piirama tulemused

lubatud dokumentidega.



Funktsioon queryMatchesRule() kontrollib,

kas ostude päring sisaldab kasutaja

tunnusele vastavat filtrit.



See on lihtsustatud eelkontroll.

Lõpliku otsuse teeb Firestore'i turvareegel.



\## MÕÕDETUD: kuulaja



&#x20;   esimene teade                 kõik dokumendid (täisseis)

&#x20;   pärast ostu                   muutusi 1

&#x20;   pärast lõpetamist             teateid juurde 0



Proovijooksu tegelik väljund:



&#x20;   esimene teade tõi 1 dokumenti (täisseis), muutusi 1



&#x20;   kuulaja sai 2 teadet; pärast LÕPETAMIST ja veel üht ostu 2 — vahe 0



| Mõõdetud näitaja | Tulemus |

|---|---:|

| Dokumente esimeses teates | 1 |

| Muutusi esimeses teates | 1 |

| Muutusi pärast uut ostu | 1 |

| Teateid enne kuulaja lõpetamist | 2 |

| Teateid pärast lõpetamist ja uut ostu | 2 |

| Uusi teateid pärast lõpetamist | 0 |



Esimene teade sisaldas kõiki päringule

vastavaid dokumente.



Pärast uue ostu lisamist sai kuulaja

automaatselt järgmise teate.



Eraldi andmepäringut selleks vaja ei olnud.



Pärast kuulaja lõpetamist lisasin veel

ühe ostu, kuid uusi teateid enam ei tulnud.



Andmed jäid seejuures andmebaasi alles.



\## Kolm reeglikomplekti



| Reeglikomplekt | Ligipääs | Hinnang |

|---|---|---|

| ALL\_ALLOWED | Kõik kasutajad | Ebaturvaline |

| ONLY\_SIGNED\_IN | Kõik autenditud kasutajad | Ebapiisav |

| TICKETS | Omanik, korraldaja ja administraator vastavalt toimingule | Piiratud ligipääs |



Esimesed kaks reeglikomplekti on

mõeldud ainult vigade demonstreerimiseks

kohalikus emulaatoris.



TICKETS ühendab profiili, ostude,

sündmuste ja kohtade turvareeglid.



\## Kuus reeglit: lubatud ja keelatud juht



| Reegel | Lubatud juht | Keelatud juht |

|---|---|---|

| Kasutaja profiil | Omanik muudab enda profiili | Võõras muudab profiili |

| Sündmuse loomine | Kasutaja loob sündmuse enda nimele | Kasutaja loob sündmuse teise inimese nimele |

| Sündmuse muutmine | Korraldaja või administraator muudab sündmust | Teine tavakasutaja muudab võõrast sündmust |

| Sündmuse kohad | Korraldaja lisab enda sündmusele kohti | Teine korraldaja lisab võõrale sündmusele kohti |

| Ostu loomine ja muutmine | Kasutaja loob enda ostu | Kasutaja muudab olemasoleva ostu summat |

| Ostude lugemine | Kasutaja loeb enda oste | Kasutaja loeb võõrast ostu või küsib kõiki oste |



Iga reegli puhul on oluline kontrollida

nii lubatud kui ka keelatud olukorda.



Ainult eduka toimingu kontrollimine

ei tõesta reegli turvalisust.



\## Korraldaja ei ole globaalne roll



Piletikassas on korraldaja seotud

konkreetse sündmusega.



Seda seost näitab sündmuse väli organizerId.



Sama kasutaja võib olla ühe sündmuse

korraldaja ja teise sündmuse tavakasutaja.



Seetõttu ei piisa globaalsest rollist

organizer.



Sündmuse loomisel kontrollitakse,

et organizerId vastaks kasutaja uid-le.



Sündmuse muutmisel kontrollitakse

olemasoleva dokumendi omanikku.



Tavakasutaja ei saa sündmuse muutmise

käigus selle omanikku vahetada.



Süsteemihalduri õigus tuleb kontrollitud

ID-märgis olevast admin nõudest.



Sündmused on avalikult loetavad,

kuid nende muutmine on piiratud.



Anonüümne kasutaja ei saa minu

sündmuse loomise reegli järgi

uut sündmust luua.



\## Alamkollektsioonide kaitse



Sündmuste ja kohtade dokumendid

asuvad erinevatel teedel.



&#x20;   /events/{id}

&#x20;   /events/{id}/seats/{seatId}



Sündmuse turvareegel ei laiene

automaatselt selle alamkollektsioonile.



Kohtade muutmisel loetakse get()

abil sündmuse dokumenti ning

kontrollitakse selle organizerId väärtust.



Nii saab korraldaja muuta enda

sündmuse kohti, kuid mitte võõra

sündmuse kohti.



\## resource ja request.resource



| Väärtus | Tähendus |

|---|---|

| resource.data | Andmebaasis juba olev dokument |

| request.resource.data | Dokument pärast kavandatud kirjutamist |



Dokumendi loomisel on resource NULL,

sest dokumenti veel ei eksisteeri.



Dokumendi kustutamisel on

request.resource NULL.



Loomise puhul tuleb kontrollida

request.resource.data väärtusi.



Muutmise puhul saab võrrelda

olemasolevaid ja uusi väärtusi.



See võimaldab takistada näiteks

sündmuse omaniku lubamatut muutmist.



\## Ostude kaitse



Ostu loomisel peab userId vastama

sisselogitud kasutaja uid-le.



Kasutaja saab lugeda enda oste,

kuid mitte teiste kasutajate oste.



Olemasoleva ostu muutmine ja

kustutamine on kliendi jaoks keelatud.



Ost on raamatupidamise kirje,

mille andmeid ei tohi kasutaja

vabalt ümber kirjutada.



Praegune lahendus kontrollib omanikku,

kuid ei valideeri veel täielikult

ostu summat, kohtade saadavust

ega kõiki dokumendi välju.



\## Viis testjuhtumit



Funktsioon testCases() koostab

omanikupõhise reegli kontrollimiseks

viis testjuhtumit.



| Testjuhtum | Oodatav tulemus |

|---|---|

| Omanik loeb | ALLOWED |

| Omanik kirjutab | ALLOWED |

| Võõras loeb | DENIED |

| Võõras kirjutab | DENIED |

| Sisse logimata kasutaja kirjutab | DENIED |



Kokku on kaks lubatud ja kolm

keelatud testjuhtumit.



Need juhtumid sobivad näiteks

kasutaja profiili reegli kontrollimiseks.



Teistsuguste õigustega dokumentide

puhul tuleb ootusi vastavalt muuta.



\## Reeglite katvus



Funktsioon uncoveredBlocks() leiab

reegliplokid, mida testid ei puudutanud.



Kui kontrollitud on ainult kasutaja

profiili, jäävad katmata kolm plokki:



&#x20;   /events/{id}

&#x20;   /events/{id}/seats/{seatId}

&#x20;   /orders/{id}



Pesastatud ploki puhul tuleb kasutada

täielikku teed.



Ainult /seats/{seatId} ei kata

sündmuse kohtade reeglit.



Kõigi nelja ploki puudutamisel

tagastas funktsioon tühja nimekirja.



Ploki puudutamine ei tähenda veel,

et kõik selle tingimused on kontrollitud.



Tegemist on lihtsustatud katvuse

analüüsiga, mitte täieliku reeglikeele

analüsaatoriga.



\## Andmekiht ja reaalajas kuulaja



Funktsioon makeDataLayer() ühendab

ostude päringu, ostu lisamise ja kuulaja.



| Funktsioon | Ülesanne |

|---|---|

| myOrders() | Tagastab kasutaja enda ostud |

| buy() | Lisab uue ostu |

| listenMyOrders() | Kuulab ostude muutusi reaalajas |



Kuulaja kasutab onSnapshot() funktsiooni.



Iga edukas teade sisaldab järgmisi välju:



\- all - päringu praegune täisseis

\- changeCount - muutunud dokumentide arv

\- fromCache - kas andmed tulid vahemälust



Esimene teade sisaldab kogu täisseisu.



Järgmistes teadetes näitab changeCount,

mitu dokumenti on muutunud.



Minu andmekiht tagastab ka järgmistes

teadetes praeguse täieliku nimekirja.



See ei tähenda, et Firestore loeb

iga muudatuse korral kõik dokumendid uuesti.



\## Kuulaja veatee



Keelatud päringu puhul ei tohi

kuulaja vaikida ega rakendust katkestada.



Viga edastatakse callback-funktsioonile

eraldi teatena.



Proovijooksus kontrolliti veakoodi:



&#x20;   permission-denied



Võõra kasutaja ostude kuulamine

lükati turvareeglite poolt tagasi.



\## Kuulaja lõpetamine ja hind



Funktsioon listenMyOrders() tagastab

kuulaja lõpetamise funktsiooni.



Kui kasutaja lahkub lehelt või

logib välja, tuleb kuulaja lõpetada.



Esimene teade loeb kõik päringule

vastavad dokumendid.



Järgmised muudatused võivad põhjustada

täiendavaid tasulisi lugemisi.



Kuulaja lõpetamine ei kustuta

andmebaasis olevaid dokumente.



Kohalikus emulaatoris tegelikke

lugemistasusid ei arvestatud.



\## Kolm olulist selgitust



\### 1. Mitu dokumenti andis filtrita päring ja miks?



Filtrita päring ei tagastanud

ühtegi dokumenti.



Päring lõppes tulemusega DENIED,

mitte tühja eduka tulemusega.



Firestore kontrollib, kas päring

võib tagastada keelatud dokumente.



Kui selline võimalus on olemas,

lükatakse kogu päring tagasi.



Seetõttu peab kasutaja ostude päring

sisaldama userId filtrit.



\### 2. Miks alamkollektsioon vajab oma plokki?



Firestore'i turvareeglid kehtivad

kindlate dokumenditeede kohta.



Sündmuse dokument ja selle kohtade

alamkollektsioon on erinevad teed.



Kui kaitsta ainult sündmuse dokumenti,

ei teki kohtadele automaatselt

samasuguseid ligipääsuõigusi.



Seetõttu lisasin kohtade jaoks

eraldi reegli, mis kontrollib

sündmuse korraldajat.



\### 3. Miks lõpetamata kuulaja on korraga mäluleke ja arve?



Lõpetamata kuulaja võib jääda aktiivseks

ka pärast kasutaja lahkumist lehelt.



See hoiab alles ühendusi, funktsioone

ja rakenduse olekut.



Samal ajal võib kuulaja jätkata

andmete vastuvõtmist.



Pilvekeskkonnas võivad need lugemised

suurendada rakenduse kulusid.



Minu katses sai kuulaja kaks teadet.



Pärast kuulaja lõpetamist ja uue ostu

lisamist jäi teadete arv samaks.



Seega ei tulnud juurde ühtegi teadet.



\## MÕÕDETUD: proovijooks



&#x20;   node materials/check-rules.js



&#x20;   43 kontrolli OK



| Kontrollide rühm | Tulemus |

|---|---|

| Avatud reeglite katse | OK |

| Anonüümse kasutaja katse | OK |

| Profiilide kaitse | OK |

| Sündmuste ja kohtade kaitse | OK |

| Ostude kaitse | OK |

| Päringute filtreerimine | OK |

| Reeglite katvuse kontroll | OK |

| Reaalajas kuulaja | OK |

| Kuulaja veatee ja lõpetamine | OK |

| Kõik kontrollid | 43/43 |



Proovijooks toimus kohalikus

Firebase Emulator Suite'is.



PERMISSION\_DENIED teated olid

keelatud toimingute oodatud tulemused.



Kõik 43 kontrolli õnnestusid.



Päris pilvekeskkonda reegleid

selles ülesandes ei paigaldatud.



\## Kokkuvõte



Selle ülesande käigus õppisin,

et ainult sisselogimise kontrollist

ei piisa andmete kaitsmiseks.



Turvareeglid peavad kontrollima

ka dokumendi omanikku ja toimingut.



Sain aru, et Firestore'i reeglid

ei filtreeri päringu tulemusi.



Päring peab ise küsima ainult

lubatud dokumente.



Reaalajas kuulajad muudavad rakenduse

kasutamise mugavamaks, kuid nende

elutsüklit ja lugemiste arvu

tuleb hoolikalt jälgida.



Turvareeglite kontrollimisel on

keelatud juhtumid sama olulised

kui lubatud juhtumid.

