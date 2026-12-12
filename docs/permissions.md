\# Ülesanne 5 - vahevara, rollid ja objektitasemel õigused



\## MÕÕDETUD: IDOR



&#x20;   mari, OMA sündmus       -> ok, base "owner"

&#x20;   mari, JAANI sündmus     -> 404

&#x20;   admin, jaani sündmus    -> ok, base "all"

&#x20;   rollikontroll üksi      -> MÕLEMAL juhul "tohib"



Mari ja Jaan on mõlemad korraldajad, kuid

nende sündmustel on erinevad omanikud.



Ainult rolli kontrollimisest ei piisa,

sest mõlemal korraldajal on sama roll

ja samad üldised õigused.



Objektitasemel kontroll võrdleb kasutaja

identifikaatorit sündmuse omaniku

identifikaatoriga.



Mari saab muuta enda sündmust, kuid

ei saa muuta Jaani sündmust.



Administraatoril on õigus muuta kõiki sündmusi.



\## Vaikimisi keelatud



&#x20;   GET /api/events/42    -> avalik (muster klapib)

&#x20;   DELETE /api/events/42 -> KAITSTUD (vale meetod)

&#x20;   GET /api/reports      -> KAITSTUD (ei ole nimekirjas)



&#x20;   GET /api/events          -> avalik

&#x20;   GET /api/events/42/seats -> KAITSTUD



Avalikuks loetakse ainult need marsruudid,

mis on PUBLIC nimekirjas.



Kontrollitakse nii HTTP meetodit kui ka teed.



Kui lisan rakendusse uue marsruudi ja unustan

selle õigused määrata, ei muutu see automaatselt

avalikuks.



\## Vahevara



&#x20;   kehtiv sessioon   -> user: { id, role }

&#x20;   puuduv sessioon   -> user: null

&#x20;   tundmatu sessioon -> user: null



Vahevara loeb päringust \_\_Host-session küpsise

ja otsib sellele vastava sessiooni.



Kasutaja väli on päringus alati olemas.



Anonüümse kasutaja puhul on selle väärtus null,

mitte undefined.



See muudab järgmised õiguste kontrollid

lihtsamaks ja ühtlasemaks.



\## Rollid ja õigused



| Roll | Peamised õigused |

|---|---|

| guest | Autentimist nõudvad õigused puuduvad |

| user | Sündmuste vaatamine, tellimuse loomine ja enda tellimuste vaatamine |

| organizer | Sündmuste loomine ning enda sündmuste muutmine ja kustutamine |

| admin | Kõigi sündmuste haldamine ja kasutajate haldamine |



&#x20;   organizer + event:create     -> true

&#x20;   organizer + event:update\_own -> true

&#x20;   organizer + event:update\_all -> false

&#x20;   organizer + user:manage      -> false

&#x20;   admin + user:manage          -> true

&#x20;   user + event:create          -> false

&#x20;   tundmatu roll                -> \[]



Tundmatule rollile ei anta vaikimisi õigusi.



\## Kuus olukorda ja vastusekoodid



| Olukord | HTTP kood | Mida vastus kliendile ütleb? |

|---|---|---|

| Kasutaja ei ole sisse loginud | 401 | Logi sisse |

| Kasutaja on sisse loginud, kuid õigus puudub | 403 | Sul ei ole selleks õigust |

| Korraldaja proovib muuta võõrast sündmust | 404 | Objekti ei leitud |

| Objekti ei ole olemas | 404 | Objekti ei leitud |

| Korraldaja muudab enda sündmust | 200 | Päring on lubatud |

| Administraator muudab teise korraldaja sündmust | 200 | Päring on lubatud |



Õppelahenduses tagastab lubatud kontroll

väärtuse ok: true.



HTTP 200 on tabelis eduka päringu näide.

Päris HTTP vastust selles proovijooksus ei saadetud.



\## Miks võõras objekt annab 404?



Kui võõra objekti puhul tagastada 403 ja

olematu objekti puhul 404, saab ründaja

nende vastuste järgi objektide olemasolu

kindlaks teha.



Näiteks võib ta proovida erinevaid

sündmuste või tellimuste identifikaatoreid.



Kui mõlemal juhul tagastatakse 404,

ei saa klient vastusekoodi põhjal teada,

kas objekt on olemas, kuid kuulub kellelegi teisele.



\## Miks roll ei ole õigus?



Roll kirjeldab kasutaja üldist ülesannet

rakenduses.



Õigus kirjeldab konkreetset tegevust,

mida kasutaja võib teha.



Korraldajal võib olla õigus muuta enda

sündmusi, kuid see ei tähenda, et ta võib

muuta kõiki sündmusi.



Seetõttu kontrollin kõigepealt õigust

ja seejärel vajadusel objekti omanikku.



&#x20;   event:update\_own -> ainult enda objekt

&#x20;   event:update\_all -> kõik objektid



Omandi otsustab andmebaas, mitte õiguste tabel.



\## Miks peidetud nupp ei ole turve?



Kasutajaliideses saab peita nuppe,

mida kasutajal ei ole vaja kasutada.



See parandab kasutajakogemust, kuid

ei takista kasutajal HTTP päringut

otse serverile saatmast.



Näiteks võib kasutaja proovida saata

DELETE päringu ka siis, kui kustutamise

nupp ei ole veebilehel nähtav.



Server peab iga kaitstud tegevuse puhul

kontrollima kasutaja õigusi.



&#x20;   kasutajaliides -> kasutajakogemus

&#x20;   server         -> õiguste kontroll



Lõplik ligipääsuotsus tehakse serveris.



\## Avalikud marsruudid



| Meetod | Marsruut | Eesmärk |

|---|---|---|

| GET | /api/events | Sündmuste nimekiri |

| GET | /api/events/:id | Sündmuse vaatamine |

| POST | /api/auth/sign-in | Sisselogimine |

| POST | /api/auth/register | Registreerimine |

| POST | /api/auth/reset | Konto taastamise alustamine |



&#x20;   avalike marsruutide arv -> 5



Avalike autentimismarsruutide nimed valisin

selle õppelahenduse jaoks.



Kõik ülejäänud marsruudid nõuavad

vaikimisi sisselogimist.



Sisselogimine üksi ei anna õigust

kõiki kaitstud tegevusi teha.



Iga tegevuse jaoks tuleb vajadusel

eraldi kontrollida õigust ja objekti omanikku.



\## Kontrollimise tulemus



&#x20;   vahevara                 -> OK

&#x20;   küpsise lugemine         -> OK

&#x20;   anonüümne kasutaja       -> OK

&#x20;   401 ja 403 eristamine    -> OK

&#x20;   rollid ja õigused        -> OK

&#x20;   objektitasemel õigused   -> OK

&#x20;   IDOR kaitse              -> OK

&#x20;   vaikimisi keelatud       -> OK

&#x20;   avalike marsruutide arv  -> OK

&#x20;   kasutajaliidese roll     -> OK



&#x20;   36 kontrolli OK

&#x20;   36/36 (100%)



Kontrollimiseks kasutasin õpetaja antud

check-permissions.js faili.



Proovijooksus kasutati simuleeritud päringuid

ja mälus olevaid sessioone.



Päris HTTP serveriga ühendamist selles

ülesandes ei testitud.



\## Kokkuvõte



Autentimine vastab küsimusele, kes kasutaja on.



Autoriseerimine vastab küsimusele,

mida kasutaja tohib teha.



Rollikontrollist üksi ei piisa,

kui tegevus puudutab konkreetset objekti.



Piletikassas peab korraldaja saama hallata

enda sündmusi, kuid mitte teiste

korraldajate sündmusi.



Kõik uued marsruudid peavad olema

vaikimisi kaitstud.



Suurim viga ei ole vale kontroll.

Ta on PUUDUV kontroll.

