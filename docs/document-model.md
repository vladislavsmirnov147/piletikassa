\# Ülesanne 1 - dokumendimudel ja andmete kuju



\## MÕÕDETUD: dubleerimise arve



&#x20;   saali nimi     2000 koopiat x 1 muutus = 2000 kirjutust

&#x20;                  50 000 lugemist        -> KOOPIA TASUB



&#x20;   vabu kohti     1 koopia x 5000 muutust = 5000 kirjutust

&#x20;                  3000 lugemist          -> HOIA VIITENA



| Andmed | Koopiaid | Muutusi päevas | Kirjutamisi | Säästetud lugemisi | Otsus |

|---|---:|---:|---:|---:|---|

| Saali nimi | 2000 | 1 | 2000 | 50000 | KOOPIA TASUB |

| Vabade kohtade arv | 1 | 5000 | 5000 | 3000 | HOIA VIITENA |



Saali nime dubleerimise arve:



2000 x 1 = 2000 kirjutamist päevas.



50000 - 2000 = 48000 operatsiooni säästu.



Saali nimi muutub harva, kuid seda loetakse tihti.

Seetõttu tasub saali nime sündmuse sees hoida.



Vabade kohtade arvu dubleerimise arve:



1 x 5000 = 5000 kirjutamist päevas.



3000 - 5000 = -2000 operatsiooni.



Kirjutamisi on rohkem kui säästetud lugemisi.

Seetõttu ei tasu vabade kohtade arvu dubleerida.



Arvutus eeldab, et ühe lugemise ja kirjutamise

hind on võrdne.



Tegelikus süsteemis võivad nende operatsioonide

hind ja täitmise aeg erineda.



\## Dokumendil on lagi



&#x20;   üks kommentaar  114 B

&#x20;   16 MB          \~147168 tükki, siis ta LAKKAB TÖÖTAMAST



DOC\_LIMIT = 16 x 1024 x 1024 = 16777216 B



Ühe kommentaari mõõdetud suurus: 114 B.



16777216 / 114 = 147168,56



Teoreetiline kommentaaride arv: 147168.



Kui lisada veel 1000 kommentaari:



147168 + 1000 = 148168 kommentaari.



Kontroll kinnitas, et selline dokument

ei mahu enam lubatud suuruse piiridesse.



checkSize mõõdab JSON-i suurust UTF-8 baitides.



MongoDB tegelik 16 MiB piir kehtib BSON-dokumendile.



147168 on ligikaudne hinnang, sest dokumendi

teised väljad, massiivi struktuur ja BSON-i

lisainfo võtavad samuti ruumi.



Tegelik maksimaalne kommentaaride arv võib

seetõttu olla erinev.



16 MB ei ole soovituslik dokumendi suurus.

See on PIIR.



\## Sündmuseleht



&#x20;   normaliseeritud     2 kollektsiooni -> kaks lugemist

&#x20;   denormaliseeritud   1 kollektsioon  -> üks lugemine



| Andmekuju | Kollektsioone | Kohti | Lugemisi |

|---|---:|---:|---:|

| Normaliseeritud | 2 | 12 | 2 |

| Denormaliseeritud | 1 | 12 | 1 |



Lugemiste arv kirjeldab ülesandes kasutatud

lihtsustatud sündmuse ja kohtade lugemise mudelit.



\### Normaliseeritud sündmus



&#x20;   events:

&#x20;     id: s1

&#x20;     name: Sügiskontsert

&#x20;     startsAt: 2026-10-04T19:00:00Z

&#x20;     price: 24

&#x20;     venueId: t1



&#x20;   seats:

&#x20;     id: k0

&#x20;     eventId: s1

&#x20;     row: 1

&#x20;     number: 1

&#x20;     sold: true



&#x20;     ... kokku 12 kohta



Sündmus ja kohad asuvad eraldi kollektsioonides.



Koht viitab sündmusele eventId kaudu.



Sündmus sisaldab saali viidet venueId kaudu.



Saali täielike andmete lugemine võib vajada

täiendavat päringut.



\### Denormaliseeritud sündmus



&#x20;   events:

&#x20;     id: s1

&#x20;     name: Sügiskontsert

&#x20;     startsAt: 2026-10-04T19:00:00Z

&#x20;     price: 24



&#x20;     venue:

&#x20;       name: Vanemuine

&#x20;       city: Tartu



&#x20;     seats:

&#x20;       id: k0

&#x20;       row: 1

&#x20;       number: 1

&#x20;       sold: true



&#x20;       ... kokku 12 kohta



Saali andmed ja kohad elavad sündmuse SEES.



Sündmuselehe jaoks piisab ühest dokumendist.



Mõlemas andmekujus säilisid kõik 12 kohta.



\## NoSQL: neli perekonda ja kaks andmekuju



| Perekond või andmekuju | Näide | Sobib | Ei sobi |

|---|---|---|---|

| document | MongoDB, Cloud Firestore | Pesastatud dokumendid | Keerulised palju-mitmele seosed |

| key\_value | Redis | Kiire ligipääs võtme kaudu | Keerulised päringud väärtuste sisu järgi |

| column | Cassandra, HBase | Suured andmemahud ja hajutatud kirjutamine | Keerulised JOIN-päringud |

| graph | Neo4j, Amazon Neptune | Seosed, võrgustikud ja teekonnad | Lihtsad võtme järgi tehtavad masspäringud |

| normaliseeritud | events + seats | Sõltumatult muutuvad andmed | Sagedased kooslugemised |

| denormaliseeritud | events koos seats massiiviga | Tervikliku sündmuselehe lugemine | Piiramatu kasv ja sagedane dubleeritud andmete muutmine |



NoSQL ei ole üks andmebaasitüüp.



Erinevad perekonnad lahendavad erinevaid

andmete salvestamise ja pärimise probleeme.



\## Miks skeemita ei tähenda struktuurita?



Skeemita ei tähenda, et andmetel puudub struktuur.



Struktuuri eest vastutab rakendus või

andmebaasis seadistatud valideerimine.



Näiteks ühes sündmuses võib price olla arv,

teises aga tekst.



Kui rakendus andmeid ei kontrolli, võivad

dokumendid aja jooksul üksteisest erineda.



Rakendus peab kontrollima:



\- Kohustuslikke välju.

\- Andmetüüpe.

\- Lubatud väärtusi.

\- Dokumentide omavahelist ühilduvust.



Skeemita tähendab paindlikku skeemi,

mitte kontrollimata andmeid.



\## Miks denormaliseerimine on ka ATOMAARSUS?



Denormaliseerimine ei ole ainult lugemiste

arvu vähendamine.



Kui sündmus ja kohad asuvad samas MongoDB

dokumendis, saab neid ühe atomaarse

uuendusega muuta.



Näiteks saab ühe operatsiooniga muuta

koha olekut ja sündmuse vabade kohtade arvu.



Atomaarne operatsioon kas õnnestub tervikuna

või ei rakendu üldse.



Kui andmed asuvad erinevates dokumentides,

võib nende kooskõlaliseks muutmiseks olla

vajalik mitme dokumendi tehing.



Ühe dokumendi sees olevad andmed võimaldavad

lihtsamat atomaarset uuendamist.



\## Miks kohti tohib pesastada, aga kommentaare mitte?



| Andmed | Kasv päevas | Piiratud | Otsus |

|---|---:|---|---|

| seats | 0 | true | can nest |

| comments | 50 | false | own collection |



Sündmuse kohtade arv on fikseeritud.



Näites on sündmusel 12 kohta.

Kohti loetakse sageli koos sündmusega.



Seetõttu võib neid pesastada, kui dokument

jääb lubatud suuruse piiridesse.



Kommentaaride arv võib pidevalt kasvada.



Kui iga päev lisatakse 50 kommentaari,

siis kasvab ka dokumendi suurus.



147168 / 50 = ligikaudu 2943 päeva.



See on ligikaudne teoreetiline hinnang,

mis ei arvesta dokumendi muud sisu.



Oluline küsimus on: MIS teda peatab?



Kui kommentaaride kasvul ei ole piiri,

tuleb neid hoida eraldi kollektsioonis.



Kommentaar võib viidata sündmusele eventId kaudu.



\## pickShape: pesastatud või viide



| readTogether | childrenAvg | childrenGrow | childrenQueriedAlone | Tulemus |

|---|---:|---|---|---|

| true | 12 | false | false | nested |

| true | 12 | true | false | reference |

| true | 5 | false | true | reference |

| true | 500 | false | false | reference |



pickShape teeb otsuse nelja sisendi põhjal.



Pesastatud andmed sobivad, kui:



\- Andmeid loetakse koos.

\- Elementide arv on väike.

\- Elementide arv ei kasva piiramatult.

\- Elemente ei pärita eraldi.



Viide sobib, kui andmed kasvavad,

neid päritakse eraldi või neid on palju.



Rakenduses valiti praktiliseks piiriks

100 elementi.



See ei ole MongoDB ametlik piirang,

vaid rakenduse modelleerimisreegel.



\## Kontrollimine



node materials/check-document.js



Mõõdetud väljund:



&#x20;   sündmuseleht: normalized 2 kollektsiooni, denormalized 1

&#x20;   saali nimi: 2000 kirjutust vs 50000 lugemist

&#x20;   üks kommentaar 114 B -> \~147168 tükki mahub ühte dokumenti

&#x20;   26 kontrolli OK



Kõik 26 kontrolli läbiti edukalt.



Kontrollimiseks ei olnud vaja andmebaasiserverit.



\## Kokkuvõte



Skeemita ei tähenda struktuurita.



Denormaliseerimise otsus peab põhinema

arvutatud lugemiste ja kirjutamiste hinnal.



Harva muutuvaid ja sageli loetavaid andmeid

tasub dubleerida.



Sageli muutuvaid andmeid ei tasu dubleerida,

kui kirjutamiste hind ületab lugemiste säästu.



Pesastamine vähendab lugemiste arvu ja

võimaldab ühe dokumendi atomaarseid uuendusi.



Piiramatu kasvuga massiivid tuleb hoida

eraldi kollektsioonides.



Dokumendi suuruse piiriga tuleb arvestada

juba andmemudeli kavandamisel.

