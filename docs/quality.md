\# Ülesanne 6 - testimine, koodikvaliteet ja isikuandmed



\## MÕÕDETUD: kas test ise on tõestatud



&#x20;   kontroll, mis defekti NÄEB   -> tõestatud

&#x20;   kontroll, mis defekti EI NÄE -> "EI NÄINUD DEFEKTI"

&#x20;   test, mis oli juba katki     -> tuvastatakse ERALDI



Test peab kontrollima programmi käitumist,

mitte ainult funktsiooni olemasolu.



Selle ülesande käigus proovisin kolme olukorda,

et kontrollida testide tegelikku väärtust.



| Olukord | Tulemus |

|---|---|

| Test tuvastab süstitud defekti | Tõestatud |

| Test ei tuvasta süstitud defekti | EI NÄINUD DEFEKTI |

| Test oli juba enne süsti katki | Tuvastatakse eraldi |



Pärast defekti eemaldamist taastatakse

programmi esialgne käitumine.



Lisaks kontrollitakse, kas test pärast

taastamist uuesti õnnestub.



\## Tüübikontroll: tsc -p jsconfig.json



Kasutasin õpetaja antud jsconfig.json faili.



Paigaldasin TypeScripti ja Node.js tüübid

arendussõltuvustena.



&#x20;   npm install --save-dev --ignore-scripts typescript @types/node



&#x20;   npx --no-install tsc -p jsconfig.json



Esimesel käivitamisel leiti kokku 97 viga

seitsmes failis.



| Fail | Esialgne vigade arv |

|---|---:|

| node\_modules/events/events.js | 26 |

| node\_modules/punycode/punycode.js | 10 |

| node\_modules/string\_decoder/lib/string\_decoder.js | 53 |

| security/password.js | 1 |

| security/passwordless.js | 3 |

| security/quality.js | 3 |

| security/xss.js | 1 |

| Kokku | 97 |



Parandasin kolm quality.js faili

tüübikontrolli viga.



Pärast parandamist käivitasin uuesti

funktsionaalsed testid ja tüübikontrolli.



&#x20;   quality.js: 0 tüübiviga

&#x20;   funktsionaalsed testid: 26/26



Teistes security kausta failides

jäi alles viis tüübiviga.



| Fail | Allesjäänud vead |

|---|---:|

| security/password.js | 1 |

| security/passwordless.js | 3 |

| security/quality.js | 0 |

| security/xss.js | 1 |

| Kokku | 5 |



Sõltuvustes leitud vigu ei parandatud.



Kogu projekti tüübikontrolli eesmärk

0 viga jäi saavutamata.



Korduskontrolli väljund filtreeriti

security kausta failide järgi, seega

sõltuvuste vigade uut koguarvu ei mõõdetud.



Õpetaja antud ranget konfiguratsiooni

ei muudetud ega lülitatud välja.



\## Säilitustähtajad koodis



&#x20;   ostu kirje            7 aastat

&#x20;   sessioonilogi        90 päeva

&#x20;   veebiserveri logi    30 päeva

&#x20;   turvaintsidendi logi 1 aasta

&#x20;   taastamismärk        10 minutit



| Andmed | Säilitustähtaeg | Põhjendus |

|---|---|---|

| Ostu kirje | 7 aastat | Raamatupidamise seadus |

| Sessioonilogi | 90 päeva | Sessioonide ja turvasündmuste uurimine |

| Veebiserveri logi | 30 päeva | Tehniliste probleemide uurimine |

| Turvaintsidendi logi | 1 aasta | Turvaintsidentide analüüs |

| Taastamismärk | 10 minutit | Konto taastamise turvalisus |



Säilitustähtajad on määratud

security/quality.js failis.



Ostu kirje tähtaeg põhineb õpetaja

antud ülesande näitel.



Logide tähtajad on õppeprojekti

säilituspoliitika, mitte kõigile

rakendustele kohustuslikud tähtajad.



Taastamismärgi kehtivusaeg pärineb

varasemast C11 konto elutsükli ülesandest.



Funktsioon expired() leiab kirjed,

mille säilitustähtaeg on möödunud.



\## Kolm testikihti, katvus ja süstitud defekt



| Kontroll | Mida annab | Mida ei anna |

|---|---|---|

| Ühiktest | Näitab, kus viga on | Ei näita, kas osad töötavad koos |

| Liidestest | Kontrollib osadevahelist lepingut | Ei tõesta kogu kasutajateekonna toimimist |

| Käsitsi testimine | Kontrollib kasutajateekonda | Ei anna automaatset kordust |

| Koodikatvus | Näitab, millised read käivitati | Ei tõesta tulemuste õigsust |

| Süstitud defekt | Näitab, kas test märkab viga | Ei tõesta kõigi võimalike vigade puudumist |



Ühiktest on tavaliselt kiire ja odav.



Liidestest kontrollib mitme komponendi

koostööd ning vajab rohkem ettevalmistust.



Käsitsi testimine aitab hinnata rakendust

kasutaja vaatenurgast, kuid selle kordamine

võtab rohkem aega.



Kõik kolm testikihti täiendavad üksteist.



\## Katvus ei ole eesmärk



&#x20;   Rida jooksis läbi != rida on kontrollitud



Kõrge koodikatvus ei tähenda automaatselt,

et programm töötab õigesti.



Test võib käivitada funktsiooni,

kuid jätta selle tulemuse kontrollimata.



Seetõttu on oluline kontrollida

nii õigeid kui ka valesid sisendeid.



\## Neli liiki testjuhtumeid



| Liik | Tähendus |

|---|---|

| normal | Tavaline lubatud sisend |

| boundary | Sisend lubatud vahemiku piiril |

| out of range | Sisend väljaspool lubatud vahemikku |

| wrong type | Vale andmetüübiga sisend |



Funktsioon casesFor() koostab

testjuhtumid vastavalt antud piiridele.



\## MÕÕDETUD: checkSeats



Lubatud kohtade arv on 1 kuni 500.



| Sisend | Testjuhtumi liik | Oodatav tulemus |

|---|---|---|

| 250 | normal | true |

| 1 | boundary | true |

| 0 | out of range | false |

| 500 | boundary | true |

| 501 | out of range | false |

| "vale" | wrong type | false |



Kahe piiriga funktsiooni jaoks

genereeritakse kuus testjuhtumit.



Piirideta funktsiooni jaoks

genereeritakse kaks testjuhtumit.



Need on generaatori koostatud juhtumid,

mitte eraldi checkSeats funktsiooni

käivitamise tulemused.



\## Linter, vormindaja ja tüübikontroll



| Tööriist | Mida kontrollib | Kas otsus on vaieldav? |

|---|---|---|

| Vormindaja | Koodi välimus ja paigutus | Ei |

| Linter | Lubatud koodimustrid ja võimalikud vead | Jah |

| Tüübikontroll | Kas väärtus saab siin olla | Sõltub määratud tüüpidest |



Vormindaja muudab koodi ühtlasemaks

ja lihtsamini loetavaks.



Linter aitab leida probleemseid

koodimustreid ja kontrollida kokkuleppeid.



Tüübikontroll aitab avastada olukordi,

kus väärtus ei vasta oodatud tüübile.



Need tööriistad täidavad erinevaid ülesandeid.



\## Isikuandmete minimaalsus



Enne andmete kogumist tuleb küsida,

kas neid on konkreetse eesmärgi jaoks vaja.



Funktsioon isNeeded() hindab välja

vajalikkust antud eesmärgi põhjal.



| Väli | Eesmärk | Vajalik |

|---|---|---|

| name | payment | Jah |

| personalCode | might need it someday | Ei |

| personalCode | statistics | Ei |

| amount | required by law | Jah |



Põhjendus nimetab ka kontrollitud välja.



Andmeid ei tohi koguda lihtsalt sellepärast,

et neid võib tulevikus vaja minna.



Tegemist on õppeülesande lihtsustatud

otsustusreeglitega.



Tegelikus rakenduses tuleb kontrollida

andmete kogumise eesmärki, vajalikkust

ja õiguslikku alust.



\## MÕÕDETUD: aegunud kirjed



Testis kasutati kahte kirjet:



| Kirje | Vanus | Tähtaeg | Aegunud |

|---|---|---|---|

| a | 40 päeva | 30 päeva | Jah |

| b | 10 päeva | 30 päeva | Ei |



30-päevase tähtaja korral

tagastati ainult kirje a.



365-päevase tähtaja korral

ei tagastatud ühtegi kirjet.



Funktsioon expired() tuvastab aegunud

kirjed, kuid ei kustuta neid automaatselt.



Päris andmebaasi kustutustööd

selles ülesandes ei seadistatud.



\## Kolm olulist selgitust



\### 1. Miks katvus ei ole eesmärk?



Katvus näitab, kui suur osa koodist

testimise ajal käivitati.



See ei näita, kas test kontrollis

funktsiooni tulemust õigesti.



Hea test peab märkama ka olukorda,

kus programm annab vale tulemuse.



Süstitud defekt aitab kontrollida,

kas test tegelikult töötab.



\### 2. Miks linter ja vormindaja on eri tööriistad?



Vormindaja tegeleb koodi välimusega.



Linter kontrollib koodimustreid,

kokkuleppeid ja võimalikke probleeme.



Ilusasti vormindatud kood võib

endiselt sisaldada loogika- või turvavigu.



Seetõttu ei asenda üks tööriist teist.



\### 3. Miks kogumata andmed on parim kaitse?



Andmeid, mida rakendus ei kogu,

ei saa selle rakenduse andmebaasist lekitada.



Mida vähem ebavajalikke isikuandmeid

säilitatakse, seda väiksem on andmelekkega

kaasnev võimalik kahju.



Seetõttu tuleb koguda ainult neid andmeid,

mida on kindla eesmärgi jaoks vaja.



\## MÕÕDETUD: proovijooks



&#x20;   node materials/check-quality.js



&#x20;   26 kontrolli OK



Kõik 26 funktsionaalset kontrolli

õnnestusid ka pärast quality.js parandamist.



\## C12 kontrolltöö tulemused



| Ülesanne | Õnnestunud kontrollid |

|---|---:|

| Ex1 - Rünnakupind ja süstimine | 36/37 |

| Ex2 - XSS ja CSP | 47/47 |

| Ex3 - CSRF ja valideerimine | 73/73 |

| Ex4 - Päised, sagedus ja saladused | 33/33 |

| Ex5 - Sõltuvused, logi ja AI-kood | 28/28 |

| Ex6 - Testimine ja koodikvaliteet | 26/26 |

| Kokku | 243/244 |



Funktsionaalsete kontrollide tulemus

on ligikaudu 99,6%.



Üks Ex1 kontroll jäi läbimata.



Ex6 kogu projekti tüübikontrollis

jäid samuti mõned vead parandamata.



Ex5 sõltuvuste auditis leiti 15 nõrkust,

millest kaks olid rasked.



\## Kokkuvõte



Selle ülesande käigus õppisin,

et testide olemasolust üksi ei piisa.



Oluline on kontrollida erinevaid sisendeid,

piirväärtusi ja vigaseid olukordi.



Test peab suutma tuvastada ka teadlikult

tekitatud defekti.



Koodikvaliteeti aitavad parandada

tüübikontroll, linter ja vormindaja.



Isikuandmete puhul tuleb mõelda nii

kogumise vajalikkusele kui ka säilitustähtajale.



Turvalisus ja kvaliteet on pidev protsess,

mitte ainult üks edukas testikäivitus.

