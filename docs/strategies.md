\# Ülesanne 2 - strateegiad ja Git-põhine juurutus



\## ARVUTATUD: sama katkine versioon, 10 000 kasutajat



&#x20;   suur pauk         10 000 (100%)

&#x20;   sinine-roheline    1 000 (10%)

&#x20;   kanaarilind          500 (5%)



Proovijooksu tegelik väljund:



&#x20;   SAMA katkine versioon, 10000 kasutajat:

&#x20;   suur pauk 10000 (100%) | sinine-roheline 1000 (10%) | kanaarilind 500 (5%)

&#x20;   kanaarilind puudutab 20 korda vähem kasutajaid kui suur pauk



Funktsioon release() arvutab,

mitut kasutajat vigane versioon

erinevate juurutusstrateegiate

korral mõjutab.



| Strateegia | Kasutajaid | Osakaal |

|---|---:|---:|

| Big Bang | 10 000 | 100% |

| Blue-Green | 1 000 | 10% |

| Canary | 500 | 5% |



Sama vigane versioon võib

erinevate strateegiate korral

mõjutada erinevat hulka kasutajaid.



Kanaarilinnu strateegia mõjutab

minu arvutusmudelis 20 korda

vähem kasutajaid kui suur pauk.



\## Suur pauk



Big Bang strateegia korral

asendatakse vana versioon

uuega korraga.



Kui uus versioon sisaldab viga,

võib see mõjutada kõiki kasutajaid.



&#x20;   10 000 \* 100 / 100 = 10 000



Selle strateegia eelis on lihtsus.



Puuduseks on suur plahvatusraadius

ja võimalik teenuse katkestus.



\## Sinine-roheline juurutus



Blue-Green strateegia korral

on olemas kaks keskkonda.



Ühes töötab vana versioon,

teises uus versioon.



Pärast kontrollimist suunatakse

kasutajad uude keskkonda.



Probleemi avastamisel saab

liikluse tagasi suunata

vanasse keskkonda.



Minu arvutusmudelis:



&#x20;   10 000 \* 1 / 10 = 1 000 kasutajat



Kahe keskkonna korraga hoidmine

võib tähendada kahekordset arvet.



Kiire tagasivahetus vähendab

vigase versiooni mõju.



\## Kanaarilinnu strateegia



Canary strateegia korral

saab uue versiooni esialgu

ainult väike osa kasutajatest.



Minu näites on see 5%.



&#x20;   10 000 \* 5 / 100 = 500 kasutajat



Kui uus versioon töötab õigesti,

saab selle osakaalu suurendada.



Probleemi korral peatatakse

uue versiooni levitamine.



Piletikassa puhul aitab see

vähendada vigase väljalaske

mõju tellimustele ja kasutajatele.



\## Kiirema avastamise mõju



Kontrollisin ka olukorda,

kus vea avastamine toimub

suhteliselt kümme korda kiiremini.



| Avastamise osakaal | Mõjutatud kasutajaid |

|---|---:|

| 1/10 | 1 000 |

| 1/100 | 100 |



Arvutus:



&#x20;   10 000 \* 1 / 100 = 100



Kiirem vea avastamine vähendab

mõjutatud kasutajate arvu.



Seetõttu on seire oluline

ka juurutamise ajal.



See seostub C14 Ex6 ülesandega,

kus käsitlesin rakenduse seiret.



\## TEHTUD: git-põhine juurutus



&#x20;   push -> checkout -f main

&#x20;   v1, serveri kommit = kohalik



&#x20;   teine push

&#x20;   v2



&#x20;   checkout eelmine kommit

&#x20;   v1 (SAMA käsk)



Proovijooksu tegelik väljund:



&#x20;   juurutatud töökausta sisu: v1; kommit kohapeal ja serveris sama: JAH

&#x20;   tagasipööramine eelmisele kommitile andis: v1



Git-põhise juurutuse katsetamiseks

kasutasin ajutisi kohalikke hoidlaid.



Katsetuses loodi kolm kausta:



&#x20;   local

&#x20;   piletikassa.git

&#x20;   app



Local sisaldas tavalist Git-hoidlat.



Piletikassa.git oli paljas hoidla,

mis võttis vastu push käsud.



App oli juurutatud versiooni

töökaust.



Põhiprojekti Git-ajalugu

katsetuse käigus ei muudetud.



\## Git-põhise juurutuse sammud



1\. Loo serveris paljas Git-hoidla.

2\. Lisa kohalikule hoidlale production remote.

3\. Tee kommit ja push main harusse.

4\. Kirjuta töökaust checkout käsuga üle.

5\. Paigalda sõltuvused, ehita ja käivita rakendus.



Katsetuses kasutatud juurutuskäsu kuju:



&#x20;   git --git-dir piletikassa.git --work-tree app checkout -f main



Paljas hoidla sisaldab

Git-ajalugu ja kommitte.



Töökausta kirjutatakse

valitud kommiti failid.



Katsetuses kontrollisin failide

juurutamist ja versioonide vahetamist.



\## Esimene ja teine juurutus



Esimese kommiti fail version.txt

sisaldas väärtust v1.



Pärast push ja checkout käske

oli töökaustas samuti v1.



Kontrollisin ka kohaliku ja

palja hoidla kommiti tunnuseid.



Need olid võrdsed.



Teise kommiti puhul muudeti

faili väärtuseks v2.



Pärast järgmist juurutamist

oli töökaustas v2.



\## Tagasipööramine



Tagasipööramiseks kasutati

sama checkout käsku,

kuid eelmise kommiti tunnusega.



Käsu üldine kuju:



&#x20;   git --git-dir piletikassa.git --work-tree app checkout -f KOMMIT



Pärast tagasipööramist oli

töökaustas jälle v1.



Tagasipööramiseks ei olnud

vaja luua uut kommiti.



See taastab valitud kommiti failid,

kuid ei taasta automaatselt

andmebaasi ega väliseid andmeid.



\## TEHTUD: haru, ühendamine, silt



&#x20;   haru push

&#x20;   tootmine jääb v2 — main ei liikunud



&#x20;   merge main-i ja push

&#x20;   v3



&#x20;   checkout silt v1.0

&#x20;   v3 — ka siis, kui main on juba v4



Proovijooksu tegelik väljund:



&#x20;   haru pushitud, aga tootmises on endiselt: v2

&#x20;   main on nüüd v4, aga silt v1.0 annab endiselt: v3



Katsetuses loodi eraldi haru

nimega price-list.



Selles harus muudeti

version.txt väärtuseks v3.



Haru saadeti paljasse hoidlasse.



Kuna juurutamine toimus

endiselt main harust,

jäi töökausta versiooniks v2.



Pärast haru ühendamist main-i

ja uut juurutamist muutus

töökausta versiooniks v3.



\## Haru kasutamise töövoog



1\. Loo muudatuse jaoks eraldi haru.

2\. Tee muudatused, kommit ja push.

3\. Käivita CI kontrollid.

4\. Ühenda kontrollitud haru main haruga.

5\. Juuruta main ja märgista väljalase.



Eraldi haru võimaldab teha

muudatusi ilma põhiversiooni

kohe muutmata.



CI kontrollid peavad aitama

vältida vigase koodi ühendamist.



Katsetuses kontrollisin haru,

ühendamise ja juurutamise käitumist.



\## Väljalaske silt



Pärast v3 juurutamist loodi

väljalaske silt v1.0.



Seejärel lisati main harusse

uus kommit väärtusega v4.



Sildi v1.0 järgi juurutamisel

oli töökaustas endiselt v3.



| Viide | Versioon |

|---|---|

| main | v4 |

| v1.0 | v3 |



Haru nimi liigub uute

kommitidega edasi.



Väljalaske silt peab jääma

kokkuleppeliselt MUUTUMATUKS.



Git võimaldab tehniliselt

silti muuta, kuid avaldatud

väljalaske silti ei tohiks liigutada.



Silt aitab hiljem tuvastada,

milline versioon juurutati.



\## Juurutamise viiside võrdlus



| Viis | Korratavus | Tagasitee | Risk |

|---|---|---|---|

| Käsitsi | Ei ole tagatud | Vanade failide taastamine | Poolik üleslaadimine |

| Git-põhine | Sama kommit | Eelmine kommit | Erinev ehituskeskkond |

| Konteiner | Sama kujutis | Eelmise kujutise silt | Vale või ebaturvaline kujutis |

| Big Bang | Sõltub juurutusviisist | Vana versiooni taastamine | Kõik kasutajad mõjutatud |

| Blue-Green | Kaks valmis keskkonda | Liikluse tagasivahetus | Kahe keskkonna kulu |

| Canary | Järkjärguline väljalase | Uue versiooni peatamine | Viga võib jõuda osa kasutajateni |



Esimesed kolm kirjeldavad

juurutamise tehnilist viisi.



Viimased kolm kirjeldavad

uue versiooni kasutajateni

viimise strateegiat.



Neid saab omavahel kombineerida.



\## Takistused: kommitimata · lukustusfail puudub · testid punased



Proovijooksu tegelik väljund:



&#x20;   takistusi: valmis projektil 0, katkisel 3



Funktsioon isDeployable()

kontrollib nelja tingimust.



| Tingimus | Nõue |

|---|---|

| committed | Muudatused on kommititud |

| remoteBranchExists | Kaughoidlas on vajalik haru |

| lockFile | package-lock.json on olemas |

| testsGreen | Testid on rohelised |



Valmis projekti tulemus:



&#x20;   deployable: true

&#x20;   takistusi: 0



Katkise projekti tulemus:



&#x20;   deployable: false

&#x20;   takistusi: 3



Katkise projekti probleemid:



\- Muudatused on kommitimata.

\- Lukustusfail package-lock.json puudub.

\- Testid ei ole rohelised.



Minu lahendus kontrollib lisaks

vajaliku kaugharu olemasolu.



Kui vähemalt üks tingimus

ei ole täidetud, ei ole projekt

selle mudeli järgi juurutatav.



\## Tasuta majutuse seisak



Tasuta teenuseaste võib

pärast pikemat tegevusetust

rakenduse peatada.



Järgmine päring peab siis

ootama rakenduse käivitumist.



Sellest tekib külmkäivitus.



Pidev pingimine võib kulutada

tasuta päringute kvooti.



Sobivam lahendus on valida

rakenduse vajadustele vastav

teenuseplaan ja vähendada

käivitamise aega.



See seostub C14 Ex5 ülesandega,

kus mõõtsin Node.js protsessi

käivitamise aega.



\## Kolm olulist selgitust



\### 1. Miks vaheseis on käsitsi juurutuse päris risk?



Käsitsi juurutamisel kopeeritakse

failid sageli ükshaaval.



Üleslaadimise ajal võivad

serveris korraga olla vana

ja uue versiooni failid.



Selline segu vanast ja uuest

versioonist võib põhjustada vigu.



Näiteks võib uus rakenduse fail

oodata funktsiooni, mida vana

sõltuv fail veel ei sisalda.



Seetõttu ei ole käsitsi juurutamine

hästi korratav ega usaldusväärne.



\### 2. Miks git-põhine ehitus üllatab serveris?



Git tagab, et serverisse jõuab

valitud kommiti lähtekood.



See ei taga automaatselt,

et serveri käituskeskkond

on sama mis minu arvutis.



Serveris võivad erineda

Node.js versioon, operatsioonisüsteem,

keskkonnamuutujad ja sõltuvused.



Ehitus toimub SERVERIS.



Seetõttu võib kohalikult töötav

rakendus serveris ebaõnnestuda.



Lukustusfail, kindel käituskeskkond

ja korratav ehitus aitavad

seda riski vähendada.



\### 3. Miks pingimine ei ole ravi?



Tasuta teenuseaste võib

tegevusetuse korral magama jääda.



Pidevad päringud võivad

takistada teenuse uinumist,

kuid need kasutavad ressursse.



See võib olla kvoodi raiskamine

ja minna vastuollu teenuse

kasutustingimustega.



Pingimine ei muuda rakenduse

käivitamist tegelikult kiiremaks.



Piletikassa jaoks tuleb valida

sobiv teenuseplaan ning

optimeerida rakenduse alglaadimist.



\## Piletikassa juurutamise strateegia



Piletikassa puhul eelistan

Git-põhist töövoogu,

eraldi arendusharusid ja

kontrollitud väljalaskeid.



Enne main haruga ühendamist

peavad testid olema rohelised.



Iga väljalase peab olema

seotud kindla kommiti

või väljalaske sildiga.



Suurema kasutajate arvu korral

sobib järkjärguline juurutamine.



Canary strateegia aitab

vähendada vigase versiooni mõju.



Blue-Green võimaldab kiiret

tagasivahetust, kuid nõuab

rohkem ressursse.



\## Täiendavad kontrollid



Minu lahenduses kontrollitakse

kasutajate arvu, ajaandmeid

ja kanaarilinnu osakaalu.



Negatiivsed kasutajate arvud

ei ole lubatud.



Kanaarilinnu osakaal peab

olema vahemikus 0–100%.



Sinise-rohelise strateegia

osakaal ei ületa 100%.



Tundmatu strateegia korral

tagastatakse RangeError.



\## MÕÕDETUD: proovijooks



&#x20;   node materials/check-strategy.js



&#x20;   27 kontrolli OK

