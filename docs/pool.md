\# Ülesanne 2 - ühendus, kogum ja parameetriseeritud päringud



\## MÕÕDETUD: kogum 4, kaheksa päringut à 150 ms



&#x20;   kulus 331.5 ms  ->  KAKS vooru, mitte üks



Kogumi suurus oli 4 ja korraga käivitati kaheksa

`SLEEP(0.15)` päringut.



Kaheksa päringut ei lõpetanud 150 ms jooksul.

Mõõdetud aeg oli 331.5 ms, seega läksid päringud

kahes voorus.



`SLEEP` hoiab ühendust kinni nagu päris aeglane päring.



\## Kogum neljale eksemplarile



&#x20;   SELECT @@max\_connections  ->  151



Andmebaasist loetud `max\_connections` väärtus oli 151.



Kogumi suurus 4 on sellest piirist palju väiksem.

See jätab serverile ühendusi ka teiste klientide ja

teiste rakenduse eksemplaride jaoks.



Kui rakendusest töötab neli eksemplari ja igaühe

kogumi suurus on 4, võivad need kasutada kokku kuni

16 ühendust.



&#x20;   4 × 4 = 16

&#x20;   16 < 151



`max\_connections` on serveri seade ja see loetakse

andmebaasist, mitte dokumentatsioonist.



\## Parameetriseeritud SQL-i süstimise katse



SQL-i süstimise katse saadeti päringusse parameetrina.



&#x20;   sisend: ' OR '1'='1

&#x20;   mõõdetud ridu: 0



Sisendit ei liidetud SQL-i tekstiga.

`execute()` saatis väärtuse eraldi parameetrina ja

andmebaas käsitles seda väärtusena, mitte SQL-koodina.



\## execute() tulemus



Mõõdetud tulemus:



&#x20;   massiivis elemente: 2

&#x20;   esimene element: read

&#x20;   teine element: metaandmed

&#x20;   metaandmete veeru nimi: id



`execute()` tagastab kahe elemendiga massiivi.

Esimene element sisaldab päringu ridu ja teine

veergude metaandmeid.



\## Kuus SQL-i osa: parameeter või mitte



| SQL-i osa | Näide | Kas tohib olla parameeter? | Kust väärtus tuleb? |

|---|---|---|---|

| SELECT veerud | `SELECT id, name, price` | Ei | Rakenduse koodist |

| FROM tabel | `FROM event` | Ei | Rakenduse koodist |

| WHERE väärtus | `id IN (?)` | Jah | Kasutaja sisendist või rakendusest |

| ORDER BY väli | `ORDER BY price DESC, id ASC` | Ei | Valgest nimekirjast |

| LIMIT väärtus | `LIMIT ?` | Jah | Kasutaja sisendist või rakendusest |

| OFFSET väärtus | `OFFSET ?` | Jah | Kasutaja sisendist või rakendusest |



Parameetrid sobivad väärtuste jaoks, kuid tabeli- ja

veerunimed on SQL-i identifikaatorid.



Seetõttu ei panda `ORDER BY` välja `?` parameetriks.

Lubatud sortimisväli valitakse valgest nimekirjast.



\## Tundmatu väli ja tundmatu suund



Mõõdetud tulemused:



&#x20;   tundmatu väli   -> RangeError

&#x20;   tundmatu suund  -> ORDER BY name ASC, id ASC



Tundmatu väli viskab vea, sest välja nimi on SQL-i

identifikaator ja lubatud väljad peavad tulema valgest

nimekirjast.



Tundmatu sortimissuund ei lähe otse SQL-i.

Kui suund ei ole `DESC`, kasutatakse turvalist

vaikeväärtust `ASC`.



\## Tühi IN



Tühja väärtuste loendi korral ei koostata vigast

`IN ()` avaldist.



Selle asemel kasutatakse tingimust:



&#x20;   1 = 0



See on alati väär tingimus ja tagastab null rida.



\## affectedRows ja changedRows



&#x20;   1 / 0  ->  rida leiti, väärtus oli sama   ->  200

&#x20;   0 / 0  ->  rida EI LEITUD                ->  404



`affectedRows` ja `changedRows` ei tähenda sama asja.



Kui `affectedRows` on 1 ja `changedRows` on 0, siis

rida leiti, kuid uus väärtus oli olemasoleva väärtusega

sama. Sellisel juhul on tulemus edukas ja vastus võib

olla 200.



Kui `affectedRows` on 0, siis sobivat rida ei leitud

ja vastus võib olla 404.



\## Ühenduse kogumi seaded



`makePool(settings)` kasutab ühenduse kogumit.



Olulised seaded on:



&#x20;   waitForConnections: true

&#x20;   queueLimit: 0

&#x20;   dateStrings: true



Kogumi piirini jõudmisel päring ei kao vaikides ära.

`waitForConnections` lubab päringul oodata vaba ühendust.



`queueLimit: 0` tähendab, et ootejärjekorrale ei ole

eraldi arvulist ülempiiri.



`dateStrings: true` tagastab kuupäevad stringidena.



\## Kontroll



Õpetaja kontrollskript:



&#x20;   node materials\\check-conn.js



Mõõdetud tulemus:



&#x20;   25 kontrolli OK



Täiendav mõõtmine:



&#x20;   node materials\\measure-pool.js



Mõõdetud tulemused:



&#x20;   kogumi suurus: 4

&#x20;   päringuid: 8

&#x20;   SLEEP: 0.15 s

&#x20;   aeg: 331.5 ms

&#x20;   voorude arv: 2

&#x20;   max\_connections: 151

&#x20;   SQL-i süstimise katse ridu: 0

&#x20;   execute() massiivi elemente: 2

