\# Ülesanne 3 - JWT ja väline autentimine



\## MÕÕDETUD: kolm rünnakut



&#x20;   alg: none, allkiri visatud ära    ->    ALGORITM ei klapi

&#x20;   roll muudetud adminiks            ->    ALLKIRI ei klapi

&#x20;   vale saladus                     ->    ALLKIRI ei klapi



Korras märk läbis kontrolli.



&#x20;   korras märk                     ->    true

&#x20;   alg: none                       ->    algorithm

&#x20;   muudetud roll                   ->    signature

&#x20;   vale saladus                    ->    signature



Kõik kolm rünnakut lükati tagasi.



Lubatud algoritm on määratud minu koodis,

mitte JWT päises.



\## Värskendusmärk on ÜHEKORDNE



&#x20;   esimene kasutus        -> ok, uus märk, sama ahel

&#x20;   SAMA märk teist korda  -> VARGUS: kogu ahel tühistatakse

&#x20;   ja siis ka uus märk    -> ei tööta



Värskendusmärgi esimesel kasutamisel luuakse

uus märk, mis kuulub samasse ahelasse.



Kui vana märki kasutatakse uuesti, käsitlen

seda võimaliku vargusena ja tühistan kogu ahela.



&#x20;   esimene kasutus        -> true

&#x20;   sama ahel              -> true

&#x20;   korduv kasutus         -> false

&#x20;   uus märk pärast kordust -> false



\## PKCE



&#x20;   meetod                 -> S256

&#x20;   õige verifier          -> KLAPIB

&#x20;   vale verifier          -> EI KLAPI, lekkinud kood on kasutu



PKCE kasutab juhuslikku verifierit, millest

arvutatakse SHA-256 abil challenge.



Autoriseerimiskoodi vahetamisel peab klient

esitama õige verifieri.



Ainult autoriseerimiskoodi teadmisest ei piisa.



\## JWT ehitus



&#x20;   päis       -> header

&#x20;   sisu       -> payload

&#x20;   allkiri    -> signature



JWT koosneb kolmest punktidega eraldatud osast.



&#x20;   header.payload.signature



Päis ja sisu on kodeeritud base64url kujul,

mitte krüpteeritud.



Seetõttu ei tohi JWT sisse panna paroole

ega muid salajasi andmeid.



Allkiri kaitseb märgi terviklust,

mitte selle sisu konfidentsiaalsust.



\## Märgi kontrollimine



&#x20;   lubatud algoritm      -> HS256

&#x20;   väljastaja            -> piletikassa

&#x20;   vaikimisi eluiga      -> 900 s (15 min)



&#x20;   korras märk           -> true

&#x20;   vale algoritm         -> algorithm

&#x20;   vale allkiri          -> signature

&#x20;   vale väljastaja       -> issuer

&#x20;   aegunud märk          -> expired

&#x20;   vigane kuju           -> format



Allkirja võrdlemiseks kasutan timingSafeEqual-i.



Kontrollimisel ei vali ma algoritmi märgi päise

järgi, vaid kasutan koodis lubatud algoritmi.



\## MÕÕDETUD: märgi tühistamine



&#x20;   märk enne tühistamist      -> true

&#x20;   märk tühistamisnimekirjas  -> true

&#x20;   allkiri pärast tühistamist -> true



Tühistatud märk jääb allkirja järgi kehtivaks.



Tühistamine on SERVERI omadus,

mitte märgi enda omadus.



Tühistamisnimekirjas hoian märgi jti väärtust

ja aegumisaega, mitte tervet märki.



Pärast märgi aegumist ei ole vaja seda enam

tühistamisnimekirjas hoida.



Funktsioon cleanup eemaldab aegunud kirjed.



\## Sessioon versus märk



| Omadus          | Sessioon                  | JWT-märk                   |

|-----------------|---------------------------|----------------------------|

| Andmete asukoht | Serveri hoidlas           | Märgi sees                 |

| Kontrollimine   | Hoidlast lugemine         | Allkirja kontrollimine     |

| Tühistamine     | Sessiooni kustutamine     | Tühistamisnimekiri         |

| Aegumine        | Server määrab ja kontrollib| Märgi exp väärtus          |

| Skaleerimine    | Vajab ühist hoidlat       | Võimalik ilma ühise hoidlata|

| Andmete muutmine| Serveris kohe             | Vajab uut märki            |



JWT ei ole alati sessioonist parem.



Sessiooni eelis on see, et server saab selle

kohe kustutada ja kasutaja välja logida.



JWT eelis on see, et allkirja saab kontrollida

ilma sessioonihoidlast andmeid lugemata.



Kui JWT puhul on vaja kohest tühistamist,

tuleb serveris siiski olekut hoida.



\## Miks lühike aegumine ei lahenda tühistamist?



Lühike aegumisaeg vähendab aega, mille jooksul

varastatud märki saab kasutada.



See ei tähenda aga, et märgi saaks kohe

kehtetuks muuta.



Kui märk kehtib 15 minutit ja kasutaja logib

välja pärast ühte minutit, võib märk allkirja

järgi kehtida veel 14 minutit.



Koheseks tühistamiseks peab server kontrollima

ka märgi jti väärtust tühistamisnimekirjas.



Aegumine ja tühistamine on kaks erinevat asja.



\## Miks ilma PKCE-ta on state kohustuslik?



State seob autentimise vastuse selle päringuga,

mille kasutaja ise alustas.



Ilma state kontrollita võib tekkida login CSRF,

kus kasutaja logitakse sisse ründaja kontoga.



Server peab võrdlema tagasi saadud state väärtust

enne autentimise alustamist salvestatud väärtusega.



Kui väärtused ei klapi, tuleb autentimine katkestada.



Minu lahenduses kasutatakse nii state väärtust

kui ka PKCE-d.



State luuakse 32 juhuslikust baidist.



\## Miks PKCE ei ole ainult mobiilile?



Autoriseerimiskood võib lekkida ka veebirakenduses.



PKCE kaitseb autoriseerimiskoodi kasutamise eest,

kui ründajal puudub õige verifier.



See kaitse on vajalik nii mobiilirakendustes

kui ka brauseri- ja serveripoolsetes rakendustes.



Kasutan S256 meetodit, mitte plain meetodit.



\## OAuth 2.0 ja OpenID Connect



&#x20;   OAuth 2.0      -> AUTORISEERIMINE

&#x20;   OpenID Connect -> AUTENTIMINE



OAuth 2.0 annab rakendusele õiguse kasutada

teatud ressursse.



OpenID Connect lisab kasutaja identiteedi

kontrollimise võimaluse.



Autentimiseks peab scope sisaldama openid väärtust.



\## OpenID Connect: seitse sammu



&#x20;   1. Loon state ja PKCE ning suunan kasutaja pakkuja juurde.

&#x20;   2. Kasutaja autendib ennast pakkuja juures.

&#x20;   3. Pakkuja saadab tagasi autoriseerimiskoodi ja state.

&#x20;   4. Server kontrollib state väärtust.

&#x20;   5. Server vahetab koodi märkide vastu koos verifieriga.

&#x20;   6. Server kontrollib ID-märgi kehtivust.

&#x20;   7. Luuakse MEIE oma sessioon.



Kasutaja parool ei puutu meie serverit.



ID-märgi kontrollimisel tuleb kontrollida

allkirja, väljastajat, sihtrühma ja aegumist.



Pärast kasutaja tuvastamist luuakse Piletikassa

enda sessioon.



\## Kontrollimise tulemus



&#x20;   korras JWT                 -> true

&#x20;   alg: none                  -> false

&#x20;   muudetud roll              -> false

&#x20;   vale saladus               -> false

&#x20;   märk tühistamisnimekirjas  -> true

&#x20;   allkiri pärast tühistamist -> true

&#x20;   refresh-märgi korduskasutus -> false

&#x20;   kogu ahel tühistatud       -> true

&#x20;   PKCE meetod                -> S256

&#x20;   õige verifier              -> true

&#x20;   vale verifier              -> false



&#x20;   36 kontrolli OK

&#x20;   36/36 (100%)



Kontrollisin JWT allkirja, tühistamist,

värskendusahelat ja PKCE-d Node.js-i proovijooksuga.



OpenID Connecti voog on kirjeldatud seitsme sammuna.



\## Kokkuvõte



JWT allkiri ei tähenda, et märgi sisu oleks salajane.



Algoritm peab tulema serveri koodist,

mitte kasutaja saadetud märgi päisest.



Lühike aegumine ei asenda tühistamist.



Värskendusmärk peab olema ühekordne ning

korduskasutuse korral tuleb tühistada kogu ahel.



Välise autentimise puhul kasutan state ja PKCE

põhimõtteid ning loon rakenduse enda sessiooni.

