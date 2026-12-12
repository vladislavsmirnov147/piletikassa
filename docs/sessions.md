\# Ülesanne 2 - sessioonid ja küpsiste turve



\## Küpsis, mis päriselt kaitseb



&#x20;   \_\_Host-session=...; Path=/; Max-Age=43200;

&#x20;   HttpOnly; Secure; SameSite=Lax

&#x20;   Domain PUUDUB MEELEGA



Sessiooni identifikaator asub küpsises,

aga sessiooni andmed asuvad serveris.



\## MÕÕDETUD: SameSite vaatab SAITI



&#x20;   localhost:3000 ja localhost:5173  ->   SAMA sait

&#x20;   http://x.ee ja https://x.ee        ->   eri sait



Pordi erinevus ei tähenda erinevat saiti.

HTTP ja HTTPS on aga erinevad skeemid.



\## Kaks aegumist



&#x20;   absoluutne   12 h     sureb, ükskõik mida sa teed

&#x20;   tegevusetus  30 min   sureb, kui sa oled vaikinud



Absoluutne aegumine määrab sessiooni maksimaalse

eluea sõltumata kasutaja aktiivsusest.



Tegevusetuse aegumine lõpetab sessiooni siis,

kui kasutaja ei ole 30 minutit aktiivne olnud.



Ainult absoluutse aegumise korral võib varastatud

küpsis kehtida kuni sessiooni eluea lõpuni.



\## MÕÕDETUD: sessiooni identifikaatorid



&#x20;   genereeritud id-sid -> 2000

&#x20;   erinevaid id-sid    -> 2000

&#x20;   korduvaid id-sid    ->    0

&#x20;   id pikkus           ->   43 märki

&#x20;   juhuslikkus         ->  256 bitti



Funktsioon makeId kasutab crypto.randomBytes(32).



Math.random ei sobi sessiooni identifikaatori

loomiseks, sest see ei ole krüptograafiliselt turvaline.



\## Sessioonide hoidla



&#x20;   olemasolev sessioon -> kasutaja andmed

&#x20;   olematu sessioon    -> null

&#x20;   aegunud sessioon    -> null

&#x20;   aegunud kirje       -> kustutatakse



Sessiooni kehtivust kontrollin lugemise ajal.



Aegunud sessiooni ei tohi kasutada isegi siis,

kui automaatne koristamine ei ole veel toimunud.



\## Logi kõikjalt välja



&#x20;   kasutaja k1 sessioone -> 2

&#x20;   kasutaja k2 sessioone -> 1



&#x20;   deleteUser('k1')     -> 2 kustutatud sessiooni

&#x20;   kasutaja k1          -> sessioonid ei kehti

&#x20;   kasutaja k2          -> sessioon jääb alles



Funktsioon deleteUser kustutab ainult selle

kasutaja sessioonid, kelle id anti argumendina.



Teiste kasutajate sessioone see ei mõjuta.



\## Sessiooni fikseerimine



&#x20;   enne sisselogimist   -> vana id

&#x20;   pärast sisselogimist -> UUS id

&#x20;   vana id lugemine     -> null

&#x20;   uus id               -> kasutaja k9



Funktsioon bindSignIn eemaldab vana sessiooni

ja loob pärast sisselogimist uue identifikaatori.



Kui identifikaator ei muutuks, võiks ründaja

anda ohvrile ette juba teadaoleva sessiooni id.



\## Küpsiste kuus turvaomadust



| Atribuut    | Väärtus   | Mida välistab                         |

|-------------|-----------|---------------------------------------|

| HttpOnly    | true      | Küpsise lugemise JavaScriptiga        |

| Secure      | true      | Küpsise saatmise ebaturvalise HTTP-ga  |

| SameSite    | Lax       | Paljud saidiülesed CSRF-päringud       |

| Path        | /         | \_\_Host- puhul kitsama teega küpsise    |

| Max-Age     | 43200     | Küpsise piiramatu säilitamise          |

| Domain      | puudub    | Küpsise jagamise teiste alamdomeenidega|



\## SameSite väärtused



&#x20;   Strict -> küpsis ainult sama saidi päringutega

&#x20;   Lax    -> lubatud ka teatud saidiülesed navigatsioonid

&#x20;   None   -> lubatud saidiüleselt, NÕUAB Secure



Kasutan SameSite=Lax väärtust, sest see piirab

paljusid saidiüleseid päringuid, kuid võimaldab

kasutajal tavaliselt välise lingi kaudu lehele tulla.



\## Miks HttpOnly on XSS-i puhul oluline?



HttpOnly takistab JavaScriptil sessiooniküpsise

lugemist document.cookie kaudu.



Secure kaitseb küpsise edastamist ja SameSite

piirab küpsise saatmist saidiüleste päringutega.



Need atribuudid ei takista iseenesest

JavaScriptil küpsist lugeda.



Selleks on vajalik HttpOnly.



HttpOnly ei kõrvalda siiski XSS-i täielikult,

sest pahatahtlik skript võib kasutaja nimel

endiselt päringuid teha.



\## Miks väljalogimise küpsisel peavad olema SAMAD atribuudid?



&#x20;   \_\_Host-session=; Path=/; Max-Age=0;

&#x20;   HttpOnly; Secure; SameSite=Lax



Väljalogimisel tuleb sessioon serverist kustutada

ja brauserile saata küpsis, mille Max-Age on 0.



Küpsise nimi, domeen ja Path peavad vastama

algsele küpsisele, et brauser eemaldaks õige küpsise.



Säilitan ka samad turvaatribuudid, et küpsise

seadistus oleks mõlemal juhul ühesugune.



Ainult küpsise kustutamisest ei piisa,

kui sessioon jääb serveris kehtima.



\## Miks \_\_Host- eesliidet jõustab brauser?



&#x20;   \_\_Host-session

&#x20;   Secure -> KOHUSTUSLIK

&#x20;   Path=/ -> KOHUSTUSLIK

&#x20;   Domain -> KEELATUD



Brauser kontrollib ise \_\_Host- eesliitega

küpsise nõuete täitmist.



Kui nõuded ei ole täidetud, ei võta brauser

sellist küpsist vastu.



Seetõttu ei sõltu nende nõuete jõustamine

ainult minu JavaScripti koodist.



\## Kontrollimise tulemus



&#x20;   erinevaid id-sid        -> 2000 / 2000

&#x20;   aegunud sessioon        -> null

&#x20;   vana sessiooni id       -> null

&#x20;   Max-Age                 -> 43200

&#x20;   väljalogimise Max-Age   -> 0

&#x20;   localhost eri portidega -> true

&#x20;   HTTP ja HTTPS           -> false

&#x20;   absoluutne aegumine     -> 12 h

&#x20;   tegevusetuse aegumine   -> 30 min



&#x20;   32 kontrolli OK

&#x20;   32/32 (100%)



Kontrollisin sessioonide käitumist Node.js-i

proovijooksuga. Brauseri tegelikku küpsiste

käitumist eraldi ei testinud.



\## Kokkuvõte



Turvalise sessiooni jaoks on vajalik juhuslik

identifikaator, serveripoolne hoidla, õiged

küpsise atribuudid ja kaks aegumistähtaega.



Sisselogimisel tuleb identifikaator vahetada

ning väljalogimisel sessioon serverist eemaldada.

