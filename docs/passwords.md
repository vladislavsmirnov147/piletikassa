\# Ülesanne 1 - paroolid ja sisselogimine



\## MÕÕDETUD: scrypt selle masina peal



&#x20;   N=2^12     7 ms        N=2^13    13 ms

&#x20;   N=2^14    26 ms        N=2^15    53 ms

&#x20;   N=2^16   108 ms        N=2^17   222 ms



Valisin N=2^17, sest see on suurim aste,

mis jääb 250 ms sisse.



&#x20;   DEFAULTS.N -> 131072



Iga järgmise astmega kasvab arvutamise aeg

ligikaudu kaks korda.



\## MÕÕDETUD: ajaleke, kaks teostust kõrvuti



&#x20;   ette antud signIn,    olemasolev -> 223 ms

&#x20;   ette antud signIn,    PUUDUV     -> 221 ms     suhe 1,01

&#x20;   signInNaive,          olemasolev -> 228 ms

&#x20;   signInNaive,          PUUDUV     ->   0 ms     LEKE



Õige lahenduse puhul jääb aegade suhe alla 1,5.



Puuduva kasutaja puhul kasutatakse FAKE\_HASH-i,

et ka siis toimuks parooli kontrollimine.



Naiivne lahendus lõpetab töö kohe, kui kasutajat

ei leita. Selle järgi saab kasutaja olemasolu aimata.



\## Üks omadus, mida test EI SUUDA jõustada



&#x20;   timingSafeEqual -> sõnevõrdlus -> proovijooks jääb ROHELISEKS

&#x20;   vastus on identne, erineb ainult AEG

&#x20;   teda jõustab LUGEMINE, mitte jooksutamine



Räside võrdlemiseks kasutatakse timingSafeEqual-i.



Tavaline sõnevõrdlus ei taga ajast sõltumatut

võrdlemist. Väike ajaerinevus võib scrypti

arvutamise aja sisse ära kaduda.



Seetõttu tuleb lisaks testidele ka koodi lugeda.



\## MÕÕDETUD: kuus mõõtmist



| Algoritm | Töömahutegur | Aeg    |

|----------|--------------|--------|

| scrypt   | N=2^14       |  26 ms |

| scrypt   | N=2^15       |  53 ms |

| scrypt   | N=2^16       | 108 ms |

| scrypt   | N=2^17       | 222 ms |

| bcryptjs | cost=10      |  61 ms |

| bcryptjs | cost=12      | 243 ms |



Iga astet mõõtsin viis korda ja kasutasin mediaani.



\## Sool ja räsi seaded



&#x20;   sama parool, esimene räsi -> erinev sool

&#x20;   sama parool, teine räsi   -> erinev sool

&#x20;   räsid on võrdsed          -> false

&#x20;   mõlemad paroolid klapivad -> true



Sama parool annab kaks erinevat räsi, sest iga

räsi jaoks genereeritakse uus juhuslik sool.



Räsi vorming:



&#x20;   scrypt$N$r$p$sool$võti



\## MÕÕDETUD: räsi ilma seadeteta



&#x20;   Seadetega -> true

&#x20;   Seadeteta -> false



Kui räsi sees ei ole algoritmi ja selle seadeid,

ei saa kontrollimise funktsioon teada, kuidas

algne räsi arvutati.



Seadete salvestamine võimaldab hiljem

töömahutegurit suurendada.



\## Miks SHA-256 ei sobi paroolide räsimiseks?



SHA-256 on loodud kiireks räsimiseks.



Paroolide puhul on suur kiirus puudus, sest

ründaja saab lühikese aja jooksul proovida

väga palju erinevaid paroole.



Scrypt nõuab rohkem arvutusaega ja mälu,

mis muudab paroolide äraarvamise kallimaks.



\## Miks ühtne veateade üksi ei piisa?



Sama veateade ei tähenda veel sama vastamisaega.



Kui olematu kasutaja puhul vastatakse kohe,

aga olemasoleva kasutaja puhul kontrollitakse

parooli räsi, tekib ajaleke.



Minu mõõtmistes:



&#x20;   signInNaive, olemasolev -> 228 ms

&#x20;   signInNaive, puuduv     ->   0 ms



Õiges lahenduses tehakse räsi kontrollimine

mõlemal juhul ja tagastatakse sama veateade.



\## Mida mõõtmiste tabel EI TOHI öelda?



Tabel ei tõesta, et üks algoritm või teek

on teisest alati kiirem või turvalisem.



Scrypt ja bcrypt kasutavad erinevaid

töömahutegureid ning erinevalt mälu.



Mõõtmised sõltuvad arvutist, seadistusest

ja kasutatud teegi teostusest.



Kasutasin Node.js-i crypto.scrypt funktsiooni

ja bcryptjs teeki.



Tabel näitab nende konkreetsete seadistuste

arvutamise aega minu arvutis.



\## Parooli kontrollimine ja uuendamine



Parooli puhul on oluline piisav pikkus,

mitte kohustuslik erimärkide kasutamine.



Funktsioon checkPassword kontrollib parooli

pikkust ja keelatud paroolide nimekirja.



Funktsioon needsRehash kontrollib, kas räsi

seaded vajavad uuendamist.



Vana räsi saab pärast edukat sisselogimist

asendada uute seadetega loodud räsiga.



\## Kontrollimise tulemus



&#x20;   scrypt kalibreerimine -> N=2^17 (222 ms)

&#x20;   ajalekke suhe         -> 1,01

&#x20;   räsi seadetega        -> true

&#x20;   räsi seadeteta        -> false



&#x20;   27 kontrolli OK

&#x20;   27/27 (100%)

