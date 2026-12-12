\# Ülesanne 3 - CSRF ja sisendi valideerimine



\## MÕÕDETUD: võõralt saidilt POST, ohvri küpsis kaasas



&#x20;   HAAVATAV             -> 201    ost TEHTI ÄRA

&#x20;   PARANDATUD           -> 403    CSRF-märk puudub

&#x20;   aus + märk           -> 201

&#x20;   ründaja küsib märki  -> 401



Haavatav server kontrollis ainult sessiooniküpsist

ja lubas tellimuse luua ilma CSRF-märgita.



Parandatud server nõudis lisaks sessiooniga seotud

CSRF-märki. Ilma selleta tagastas server 403.



\## Keelu loend: neli katset, neli möödaminekut



&#x20;   <ScRiPt>                      -> LÄBI

&#x20;   <script src=kuri.js>          -> LÄBI

&#x20;   ..%2f..%2f                    -> LÄBI

&#x20;   <img src=x onerror=alert(1)>   -> LÄBI



Keelu loend kontrollib ainult etteantud mustreid.

Sama sisendit saab aga esitada erineval kujul.



Seetõttu tuleb kontrollida lubatud andmete kuju,

mitte proovida loetleda kõiki ohtlikke väärtusi.



Proovijooks kontrollis kolme möödaminekut otse.

Neljas näide läbib samuti meie denyList() tingimuse.



\## SameSite ja HTTP-meetodid



| Meetod | SameSite | Kas piisab võõra saidi päringu vastu? |

|---|---|---|

| POST | Strict | jah |

| POST | Lax | jah |

| POST | None | ei |

| GET | Strict | jah |

| GET | Lax | ei |

| GET | None | ei |



SameSite=Lax lubab teatud juhtudel küpsise saatmist

GET-navigeerimisel. Seetõttu ei tohi GET-päring

muuta rakenduse olekut.



POST, PUT, PATCH ja DELETE vajavad CSRF-kaitset.

GET ja HEAD peavad olema ohutud päringud.



SameSite on täiendav kaitse, mitte CSRF-märgi

täielik asendus.



\## MÕÕDETUD: CSRF-märk ja saladuse vahetus



| Katse | Tulemus |

|---|---|

| Oma sessiooni märk | kehtib |

| Teise sessiooni märk | ei kehti |

| Vigane märk | ei kehti |

| Vana märk pärast ühte vahetust | kehtib |

| Vana märk pärast kahte vahetust | ei kehti |

| Eelmise perioodi märk | kehtib |



Saladuse vahetamise periood on 24 tundi.



Süsteem kasutab praeguse ja eelmise perioodi

saladust. Nii ei muutu kõik kasutajate märgid

saladuse vahetamisel kohe kehtetuks.



Kahe perioodi järel vana saladus eemaldatakse.



\## Sisendi valideerimine



Valideerimisel kontrollisin andmete tüüpi,

kohustuslikke välju, pikkust, arvulisi piire

ja lubatud väärtusi.



Normaliseerimine toimub enne valideerimist:



1\. Unicode NFC normaliseerimine.

2\. Üleliigsete tühikute eemaldamine.

3\. Arvuliste väärtuste teisendamine.

4\. Lubatud väljade ja piirangute kontrollimine.



Sisend:



&#x20;   name: "  Sügiskontsert  "

&#x20;   seatCount: "12"

&#x20;   sort: "price"



Puhastatud tulemus:



&#x20;   name: "Sügiskontsert"

&#x20;   seatCount: 12

&#x20;   sort: "price"



| Katse | Tulemus |

|---|---|

| Korrektne sisend | lubatud |

| Puuduv kohustuslik väli | tagasi lükatud |

| seatCount = 900 | tagasi lükatud |

| seatCount = 0 | tagasi lükatud |

| seatCount = "palju" | tagasi lükatud |

| sort = "password" | tagasi lükatud |

| Tundmatu väli role | eemaldatud |



Tundmatuid välju ei anta rakendusele edasi.

See aitab vältida olukorda, kus kasutaja saab

muuta välju, mida ta ei tohiks muuta.



\## SSRF: kontrollitakse aadressi, mitte nime



SSRF-i korral võib server teha kasutaja sisendi

põhjal päringu sisemisele teenusele.



Seetõttu tuleb kontrollida URL-i skeemi ning

kõiki IP-aadresse, milleks domeeninimi lahendub.



| Aadressivahemik | Tulemus |

|---|---|

| 0.0.0.0/8 | keelatud |

| 10.0.0.0/8 | keelatud |

| 127.0.0.0/8 | keelatud |

| 169.254.0.0/16 | keelatud |

| 172.16.0.0/12 | keelatud |

| 192.168.0.0/16 | keelatud |

| :: ja ::1 | keelatud |

| fc00::/7 | keelatud |

| fe80::/10 | keelatud |

| IPv4-mapped IPv6 siseaadress | keelatud |



\## MÕÕDETUD: SSRF-i aadressikontroll



| Katse | Tulemus |

|---|---|

| https://example.com/ | lubatud |

| 127.0.0.1 | keelatud |

| 0.0.0.0 | keelatud |

| ::ffff:127.0.0.1 | keelatud |

| ::1 | keelatud |

| 169.254.169.254 | keelatud |

| file: skeem | keelatud |

| Sisevõrku lahenduv domeen | keelatud |

| Mitme aadressiga domeen, üks sisemine | keelatud |

| Olematu domeen | keelatud |



Proovijooksus kontrolliti 19 sisemist ja

7 välist IP-aadressi.



DNS-i kontrollimisel kasutati testlahendajat.

Domeeninimi lahendati üks kord ning funktsioon

tagastas kontrollitud IP-aadressi.



Päris HTTP-ühendus peab kasutama just seda

kontrollitud aadressi. Ümbersuunamise korral

tuleb uut sihtkohta uuesti kontrollida.



Eraldi sisemise HTTP-teenuse vastu enne ja

pärast kaitse lisamist päringuid ei teinud.



\## Miks keelu loend ei tööta?



Keelu loend ei suuda arvestada kõigi võimalike

sisendite, kodeeringute ja kirjapiltidega.



Lubatud väärtuste nimekiri on kindlam, sest

see määrab täpselt, milliseid andmeid rakendus

vastu võtab.



\## Miks GET ei tohi olekut muuta?



GET on mõeldud andmete lugemiseks.

Brauser võib GET-päringu teha ka lingi avamisel

või teiselt veebilehelt navigeerimisel.



Kui GET muudaks andmeid, võiks kasutaja teha

soovimatu toimingu ilma seda märkamata.



\## Miks 169.254.169.254 on ohtlikum kui localhost?



Pilvekeskkonnas võib see aadress viidata

metaandmete teenusele, mis sisaldab tundlikku

teavet serveri ja selle õiguste kohta.



SSRF võib sellisel juhul ohustada rohkem kui

ainult ühte kohalikku rakendust.



Seetõttu tuleb blokeerida ka link-local

aadressid, mitte ainult localhost.



\## MÕÕDETUD: proovijooks



&#x20;   node materials/check-csrf.js



&#x20;   võõralt saidilt POST: haavatav 201, parandatud 403

&#x20;   73 kontrolli OK



Kõik 73 automaatkontrolli õnnestusid.



CSRF-i katsed tehti kohalike õppeserverite vastu.

SSRF-i puhul kontrolliti aadresse ja DNS-i

lahendamise tulemusi, mitte päris väliste

teenuste sisu.



\## Kokkuvõte



Selle ülesande käigus õppisin, et sessiooniküpsis

üksi ei ole piisav tõend kasutaja soovitud toimingu

kohta.



CSRF-märk peab olema seotud sessiooniga ning

saladusi tuleb regulaarselt vahetada.



Sisendi valideerimisel tuleb kontrollida andmete

kuju ja lubatud väärtusi. SSRF-i puhul tuleb

kontrollida tegelikku IP-aadressi, mitte ainult

domeeninime.



Turvalisus koosneb mitmest kaitsekihist,

mis täiendavad üksteist.

