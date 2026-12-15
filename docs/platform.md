\# Ülesanne 1 - platvorm teenusena ja kaks SDK-d



\## ETTE MÕÕDETUD (check-db.js): sama kirjutus võõrasse dokumenti



&#x20;   kliendi SDK    DENIED     reegel kontrollis omanikku

&#x20;   Admin SDK      ALLOWED    reegleid tema jaoks ei ole



&#x20;   SAMA kirjutus võõrasse dokumenti: kliendi SDK DENIED | Admin SDK ALLOWED



Sama tulemus saadi ka minu arvutis

Firebase'i emulaatorite käivitamisel.



Mõlemad SDK-d kasutasid sama projekti

ja sama andmebaasi.



Kliendi SDK puhul kontrollis turvareegel

kasutaja õigust dokumendile.



Admin SDK puhul turvareegel ei kehtinud.



\## MÕÕDETUD: Admin SDK sinu kaitsega



&#x20;   omanik                 ALLOWED

&#x20;   võõras                 404 (nagu olematu)

&#x20;   tõestatud admin        ALLOWED

&#x20;   hind ja seis kaasa     400 (kaks keelatud välja)



Proovijooksu tegelik väljund:



&#x20;   SAMA dokument Admin SDK-ga: kaitseta LOETUD | kaitsega omanik ALLOWED | võõras 404



&#x20;   massiline omistamine (hind ja seis kaasa): 400 — keelatud välju 2



Funktsioon makeAdminGuard() kontrollib

dokumendi olemasolu ja kasutaja õigusi.



Omanik saab lugeda enda ostu.



Võõras kasutaja ei saa ostu lugeda

ega selle andmeid muuta.



Kontrollitud administraator saab lugeda

ka teiste kasutajate oste.



Muutmisel kasutatakse lubatud väljade loendit.



Hinda, seisundit, kasutaja tunnust ja

sündmuse tunnust ei lubata selle funktsiooni

kaudu muuta.



Dokumendi muutmine toimub tehingus,

et õiguste kontroll ja kirjutamine

oleksid omavahel seotud.



\## ARVUTATUD: 100 + 100 x 60 x 24 = 144 100 lugemist päevas



&#x20;   Spark-plaani kvoot     50 000 — üle juba ÜHE kasutaja pealt



| Näitaja | Tulemus |

|---|---:|

| Kuulajate arv | 1 |

| Dokumentide arv | 100 |

| Muutusi tunnis ühe dokumendi kohta | 60 |

| Esimese teate lugemised | 100 |

| Muutustest tekkinud lugemised | 144 000 |

| Lugemisi kokku päevas | 144 100 |

| Spark-plaani päevane kvoot | 50 000 |

| Kvoodi ületamine | 94 100 |



Proovijooksu tegelik väljund:



&#x20;   ÜKS kuulaja 100 dokumendil, iga dokument muutub kord minutis: 144100 lugemist päevas (kvoot 50 000)



Üks kuulaja kasutab selles näites

ligikaudu 288,2% päevasest tasuta kvoodist.



Funktsioon readsPerDay() arvutab

esimese teate ja järgnevate muutuste

lugemiste arvu.



Funktsioon fitsSpark() kontrollib,

kas arvutatud tulemus mahub kvooti.



Tegemist on arvutusliku mudeliga,

mitte 24 tunni jooksul mõõdetud arvega.



\## Emulaatorite käivitamine



Kasutasin kohalikku Firebase Emulator Suite'i.



&#x20;   Java: 26.0.1

&#x20;   Firebase CLI: 15.39.0

&#x20;   Firebase Admin SDK: 14.6.0

&#x20;   Projekt: demo-piletikassa



Käivitamise käsk:



&#x20;   npx firebase emulators:start --only auth,firestore,storage --project demo-piletikassa



| Emulaator | Aadress | Tulemus |

|---|---|---|

| Authentication | 127.0.0.1:9099 | Käivitus |

| Firestore | 127.0.0.1:8085 | Käivitus |

| Storage | 127.0.0.1:9199 | Käivitus |



Kõik kolm emulaatorit käivitusid edukalt.



&#x20;   All emulators ready!



Java hoiatused ei takistanud käivitamist.



Firestore ja Storage kasutasid alguses

vaikimisi avatud reegleid.



Firestore'i test paigaldas vajalikud

turvareeglid enne kirjutamise kontrollimist.



Storage'i üleslaadimist selles ülesandes

eraldi ei testitud.



Kasutasin ainult kohalikku demoprojekti.

Pilvekontot ega pangakaarti ei olnud vaja.



\## Mida platvorm minu eest teeb?



| Teenus | Platvormi ülesanne |

|---|---|

| Authentication | Kasutajad ja autentimine |

| Firestore | Andmebaas ja reaalajakuulajad |

| Storage | Failide hoidmine |

| Hosting | Veebilehe majutus ja HTTPS |

| Functions | Serverikood ja skaleerimine |



Firebase vähendab serveri infrastruktuuri

haldamiseks vajalikku tööd.



Rakenduse äriloogika, andmemudel

ja ligipääsuõigused jäävad siiski

arendaja vastutusele.



\## Platvormi hind ja sõltuvus



Platvormi kasutamisel tuleb arvestada

viie olulise piiranguga:



1\. Turvaloogika elab REEGLIKEELES.

2\. Hind kasvab LUGEMISTE arvuga.

3\. Rakendus sõltub teenusepakkujast.

4\. Päringud ja aruandlus on piiratud.

5\. Teisele platvormile kolimine võib

&#x20;  nõuda rakenduse ümberkirjutamist.



Firebase võimaldab rakenduse kiiremini

valmis teha, kuid selle eest tuleb

arvestada platvormi eripäradega.



\## Kaks SDK-d, kaks turvamudelit



| Küsimus | Kliendi SDK | Admin SDK |

|---|---|---|

| Kus töötab? | Brauseris | Serveris |

| Kelle nimel? | Kasutaja nimel | Teenusekonto nimel |

| Turvareeglid | Kehtivad | Ei kehti |

| Mandaat ja seadistus | Kasutaja ID-märk, avalik apiKey | Salajane teenusekonto mandaat |

| Mandaadi lekkimine | Kasutaja märk ohustab tema kontot | Võib ohustada kogu projekti |

| Mõõdetud ligipääs | Võõrasse dokumenti kirjutamine DENIED | Ilma kaitseta LOETUD, makeAdminGuard kaitsega võõrale 404 |



Kliendi apiKey ei ole ligipääsuõigus.



Teenusekonto mandaati ei tohi panna

brauserisse ega Git-repositooriumisse.



Admin SDK ei järgi Firestore'i turvareegleid,

seetõttu peab server ise õigusi kontrollima.



\## Spark-plaani piirid



Õpetaja antud spark-plan.js põhjal:



| Teenus | Spark-plaani piirang |

|---|---|

| Firestore | 50 000 lugemist ja 20 000 kirjutust päevas, 1 GiB |

| Authentication | E-post ja parool, SMS on tasuline |

| Storage | Vajab Blaze-plaani |

| Hosting | 10 GB, 360 MB päevas |

| Functions | Vajab Blaze-plaani |



Need on õppematerjalis toodud kvoodid.



Kohalikud emulaatorid võimaldavad

teenuseid katsetada ilma tasulise

pilveprojekti kasutamiseta.



\## Mis ei kao, vaid kolib?



| Varasem teema | Uus koht Firebase'is |

|---|---|

| Marsruudid (C06) | Kliendi SDK ja Firebase'i teenused |

| Failide üleslaadimine (C08 Ex3) | Storage ja turvareeglid |

| Andmebaas (C09–C10) | Firestore |

| Autentimine (C11) | Firebase Authentication |

| Õigused ja IDOR (C11 Ex5) | Turvareeglid ja serveri kontroll |

| Sageduspiirang (C12 Ex4) | Platvormi kvoodid ja teenuse piirangud |



Platvorm ei kaota kõiki varasemaid

turvalisusega seotud ülesandeid.



Õiguste kontroll kolib osaliselt

turvareeglitesse.



Admin SDK puhul jääb kontroll

endiselt serveri ülesandeks.



Platvormi kvoodid ei asenda kõiki

rakenduse enda sageduspiiranguid.



\## Kolm olulist selgitust



\### 1. Miks võõras kasutaja saab 404, mitte 403?



Kui võõras kasutaja saaks vastuseks 403,

võiks ta sellest järeldada, et dokument

on tegelikult olemas.



404 korral on vastus sama nii olematu

dokumendi kui ka võõra dokumendi puhul.



Nii ei avaldata kõrvalisele kasutajale

dokumendi olemasolu.



See aitab vähendada IDOR-rünnakute ohtu.



\### 2. Miks ka omanik ei tohi muuta hinda ja seisu?



Ostu omamine ei tähenda õigust muuta

kõiki ostuga seotud andmeid.



Kui kasutaja saaks ise muuta hinda,

võiks ta määrata ostu hinnaks null eurot.



Kui kasutaja saaks muuta ostu seisundit,

võiks ta märkida tasumata ostu tasutuks.



Seetõttu kontrollib makeAdminGuard()

muudetavaid välju lubatud väljade loendi abil.



Kasutaja identiteet, roll ja lubatud

väljade loend peavad tulema usaldatud

serverikoodist, mitte kliendi sisendist.



\### 3. Miks 50 000 lugemist päevas ei ole palju?



Reaalajakuulaja esimene teade sisaldab

kõiki päringule vastavaid dokumente.



Järgmised muudatused tekitavad

täiendavaid lugemisi.



Kui dokumente on palju ja need

muutuvad sageli, kasvab lugemiste

arv väga kiiresti.



Minu arvutuses tekitas üks kuulaja

144 100 lugemist päevas.



See ületas tasuta päevase kvoodi

94 100 lugemise võrra.



Seetõttu tuleb kuulajate kasutamist

ja päringute suurust hoolikalt planeerida.



\## MÕÕDETUD: proovijooks



&#x20;   node materials/check-db.js



&#x20;   35 kontrolli OK



| Kontroll | Tulemus |

|---|---|

| Kliendi ja Admin SDK erinevus | OK |

| Spark-plaani arvutus | OK |

| Omaniku kontroll | OK |

| Võõra kasutaja kontroll | OK |

| Administraatori õigused | OK |

| Massilise omistamise kaitse | OK |

| Kõik kontrollid | 35/35 |



PERMISSION\_DENIED oli oodatud tulemus,

sest kliendi SDK ei tohtinud kirjutada

teise kasutaja dokumenti.



Kõik 35 kontrolli õnnestusid.



\## Kokkuvõte



Selle ülesande käigus õppisin,

et Firebase'i kliendi SDK ja Admin SDK

kasutavad erinevaid turvamudeleid.



Kliendi SDK puhul kontrollivad

ligipääsu turvareeglid.



Admin SDK puhul tuleb õiguste kontroll

serveris ise realiseerida.



Samuti sain aru, et Firebase'i tasuta

kvoot võib aktiivsete kuulajate tõttu

väga kiiresti täituda.



Firebase lihtsustab rakenduse arendamist,

kuid turvalisus, andmemudel ja kulude

kontroll jäävad arendaja vastutusele.

