\# Ülesanne 2 - XSS ja sisuturbepoliitika



\## MÕÕDETUD: sama rünnak kahe serveri vastu



&#x20;   peegeldatud, HAAVATAV     -> skript tuli TOORELT tagasi

&#x20;   peegeldatud, PARANDATUD   -> \&lt;script\&gt;

&#x20;   salvestatud, HAAVATAV     -> skriptina

&#x20;   salvestatud, PARANDATUD   -> tekstina



Kasutasin mõlema serveri vastu sama testisisendit.

Haavatav server tagastas HTML-is skripti muutmata kujul,

aga parandatud server põgendas selle tekstiks.



Salvestatud XSS-i puhul lisasin kommentaari ühisesse

andmehoidlasse ja lugesin seda mõlema serveri kaudu.

Andmebaasis oli mõlemal juhul üks ja sama rida.

Erinevus tekkis ainult andmete väljastamisel.



\## javascript: on SKEEM



&#x20;   https://piletikassa.ee/x     -> ohutu

&#x20;   javascript:alert(1)          -> EI OLE ohutu

&#x20;   JaVaScRiPt:alert(1)          -> EI OLE ohutu

&#x20;   data:text/html,...           -> EI OLE ohutu



javascript: ei ole tavaline tekst, vaid URL-i skeem.

Seetõttu ei piisa URL-i puhul ainult HTML-i

põgendamisest. Kõigepealt tuleb kontrollida,

kas skeem kuulub lubatud nimekirja.



\## Kolm XSS-i liiki



| Liik | Kus tekib | Keda mõjutab | Kestus |

|---|---|---|---|

| Peegeldatud | Serveri vastuses | Päringu saatjat | Üks päring |

| Salvestatud | Andmebaasis ja vastuses | Kõiki kasutajaid | Kuni andmete eemaldamiseni |

| DOM-põhine | Brauseri JavaScriptis | Lehe kasutajat | Lehe kasutamise ajal |



Salvestatud XSS võib mõjutada ka administraatorit,

kui ta avab pahatahtlikku kommentaari sisaldava lehe.

DOM-põhise XSS-i korral ei pruugi server ohtlikku

HTML-i üldse näha.



\## Kuus olulist omadust



| Omadus | Õige lahendus | Vale lahendus |

|---|---|---|

| Teksti lisamine | textContent | innerHTML |

| HTML-atribuut | Kontekstipõhine põgendamine | Toore sisendi liitmine HTML-i |

| URL | Lubatud skeemide nimekiri | javascript: lubamine |

| Skripti andmed | Turvaline JSON-i serialiseerimine | Toore teksti lisamine script-plokki |

| Salvestamine | Algse väärtuse säilitamine | Sisendi enneaegne HTML-põgendamine |

| CSP | Piiratud allikad ja vajadusel nonce | unsafe-inline |



\## Põgendamine sõltub kontekstist



Katsetasin sama väärtuse kasutamist neljas kontekstis.



| Kontekst | Kaitse |

|---|---|

| HTML-tekst | escapeHtml |

| HTML-atribuut | Jutumärkide ja HTML-märkide põgendamine |

| URL | Skeemi kontroll ning atribuudi põgendamine |

| script | JSON.stringify ja ohtlike märkide asendamine |



Näiteks HTML-tekstis muutub <b> kujule \&lt;b\&gt;.

URL-is asendatakse keelatud javascript: väärtus

turvalise asendusväärtusega #.



Script-ploki puhul tuleb takistada ka seda, et

sisend sulgeks olemasoleva script-elemendi.



\## CSP kui teine kaitseliin



Piletikassa näidisleht kasutab järgmisi ressursse:



| Ressurss | Asukoht |

|---|---|

| JavaScript | /js/app.js |

| CSS | /css/style.css |

| Pilt | /images/logo.png |

| API-andmed | /api/events ja /api/orders |



Nendest ressurssidest koostatud CSP lubab skriptid,

stiilid, pildid ja API-päringud oma päritolust.



&#x20;   default-src 'none'

&#x20;   script-src 'self'

&#x20;   style-src 'self'

&#x20;   img-src 'self'

&#x20;   connect-src 'self'

&#x20;   font-src 'none'

&#x20;   object-src 'none'

&#x20;   frame-ancestors 'none'

&#x20;   base-uri 'none'



Näidisleht ei lae fonte ega luba ennast iframe'i panna.



Kontrollisin ka teist näidislehte, millel oli väline

JavaScripti allikas ja data:-pilt. CSP-sse lisati

skripti päritolu, mitte terve failitee.



unsafe-inline kasutamine nõrgestab CSP kaitset,

sest see lubab lehel käivitada siseseid skripte.

Meie gradeCsp() tuvastas selle vea.



CSP ei paranda XSS-i põhjust. See on teine

kaitseliin, mis piirab võimaliku süstitud koodi

käivitamist.



\## Miks textContent on tugevam kui põgendamine?



textContent lisab väärtuse tekstina ega tõlgenda

seda HTML-koodina. HTML-i põgendamisel peab

arvestama õige kontekstiga ja ei tohi ühtegi

ohtlikku märki unustada.



Seetõttu eelistan tavalise teksti lisamisel

textContent-i, mitte innerHTML-i.



\## Miks põgendatakse väljundis, mitte sisendis?



Sama andmebaasis olevat väärtust võidakse kasutada

HTML-tekstis, atribuudis, URL-is või JSON-vastuses.

Iga kontekst vajab erinevat kaitset.



Kui põgendada sisend juba salvestamisel, ei pruugi

see teistes kontekstides enam sobida. Seetõttu

valideerin sisendis andmete kuju, säilitan algse

väärtuse ja põgendan selle väljastamisel.



\## Miks nonce peab olema iga vastuse jaoks uus?



Nonce on juhuslik väärtus, millega brauser saab

tuvastada lubatud script-elemendi.



Kui kasutada alati sama nonce'i, muutub see

ettearvatavaks ning kaitse nõrgeneb.



Seetõttu peab server looma iga vastuse jaoks

uue tugeva juhusliku nonce'i ja kasutama sama

väärtust selle vastuse CSP-päises ning lubatud

script-elemendis.



Selles ülesandes kontrollisin nonce'i lisamist

CSP-sse. Päris serveripoolset nonce'i

genereerimist iga vastuse jaoks ma ei mõõtnud.



\## MÕÕDETUD: proovijooks



Käivitasin käsu:



&#x20;   node materials/check-xss.js



Tulemus:



&#x20;   peegeldatud XSS: haavatav SÜSTITUD | parandatud blokeeritud

&#x20;   salvestatud XSS: sama rida andmebaasis, kaks eri väljundit

&#x20;   47 kontrolli OK



Kõik 47 automaatkontrolli läbisid testi.



Katsed tehti kohalike õppeserverite vastu.

HTTP-vastustes kontrolliti skripti olemasolu

või põgendamist. Brauseris skripti käivitamist

eraldi ei katsetatud.



\## Kokkuvõte



Selle ülesande käigus sain aru, et XSS-i puhul

ei ole oluline ainult sisendi kontrollimine,

vaid ka see, kuidas andmeid väljastatakse.



Kõige selgem näide oli kahe serveri võrdlus:

andmed olid samad, aga üks server väljastas

skripti ja teine näitas seda ohutu tekstina.



Lisaks õppisin, et CSP aitab kahju piirata,

kuid ei asenda õiget kontekstipõhist kaitset.

