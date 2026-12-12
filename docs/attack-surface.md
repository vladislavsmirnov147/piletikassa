\# Ülesanne 1 - rünnakupind ja süstimine



\## Üks muster, kuus kohta



&#x20;   SQL          andmebaas   -> parameetriseeritud päring

&#x20;   shell        käsutõlk    -> execFile, argumendimassiiv

&#x20;   HTML         brauser     -> textContent, mitte innerHTML

&#x20;   JSON         JSON.parse -> ära ehita sõnest kokku

&#x20;   logirida     analüsaator -> reavahetused välja

&#x20;   NoSQL-filter MongoDB     -> skalaariks teisendus



\## Sisend, mille unustavad kõik



&#x20;   andmebaasist loetud rida — SEAL elab salvestatud XSS



Andmebaasist loetud andmed ei ole automaatselt usaldusväärsed.

Kasutaja sisestatud kommentaar võib sisaldada HTML-i või

JavaScripti. Kui kommentaar salvestatakse andmebaasi ja

hiljem väljastatakse muutmata kujul, võib tekkida salvestatud XSS.



\## MÕÕDETUD: Piletikassa rünnakupind



| Marsruut | Allikas | Väärtus | Jõudis muutmata |

|---|---|---|---|

| GET /search | query | q | jah |

| POST /comments | body | text | jah |

| GET /comments | stored row | comments | jah |

| POST /api/orders | cookie | session | ei |

| POST /api/orders | body | seatId | jah |

| POST /api/session | body | password | ei |



&#x20;   Sisendikohti kokku: 6

&#x20;   Mõõdetult unustatud: 4



Proovijooks näitas, et neli sisendit kuuest jõudsid

muutmata kujul vastusesse või serveri andmetesse.



\## SQL-i süstimine ja valge nimekiri



SQL-i süstimine tekib siis, kui kasutaja sisendit

tõlgendatakse SQL-käsu osana, mitte andmetena.



Parameetriseeritud päring eraldab andmed SQL-koodist.

Tabeli või veeru nime ei saa aga tavaliselt päringu

parameetrina edastada, sest identifikaator kuulub

SQL-lause struktuuri.



Sellepärast kasutasin lubatud väärtuste nimekirja.



| Sisend | Tulemus |

|---|---|

| price | price |

| password\_hash | start |

| lubamatu SQL-sisend | start |

| tühi sõne | start |



Tundmatu väärtus asendatakse vaikeväärtusega.



\## Käsu süstimine



Shelli metamärgid võivad muuta käsu tähendust.



Funktsioon needsShell() kontrollib, kas sisend sisaldab

shelli metamärke, näiteks semikoolonit, torumärki,

dollarimärki või reavahetust.



Käsu süstimine võib olla SQL-i süstimisest ohtlikum,

sest ründaja võib saada ligipääsu operatsioonisüsteemi

käskudele, failidele ja teistele teenustele.



exec annab sõne käsutõlgile.

execFile annab argumendid otse protsessile.



Seetõttu on turvalisem kasutada execFile'i koos

kontrollitud argumentidega.



\## Kuue süstimisliigi võrdlus



| Koht | Parser | Lahendus |

|---|---|---|

| SQL | andmebaas | parameetriseeritud päring |

| shell | käsutõlk | execFile, argumentide massiiv |

| HTML | brauser | textContent |

| JSON | JSON.parse | JSON.stringify |

| logirida | logianalüsaator | reavahetuste põgendamine |

| NoSQL-filter | MongoDB | skalaariks teisendus ja valideerimine |



Kõigil kuuel juhul on probleem sama: andmeid

tõlgendatakse käsu või struktuuri osana.



\## OWASP Top 10:2025



| Nr | Turvarisk | Kursuse ülesanne |

|---|---|---|

| A01 | Katkine ligipääsu kontroll | C11 Ex5 |

| A02 | Vale seadistus | C12 Ex4 |

| A03 | Tarkvara tarneahela vead | C12 Ex5 |

| A04 | Krüptograafia vead | C11 Ex1 |

| A05 | Süstimine | C12 Ex1 |

| A06 | Ebaturvaline disain | C12 Ex3 |

| A07 | Autentimise vead | C11 Ex2 |

| A08 | Tarkvara ja andmete tervikluse vead | C12 Ex5 |

| A09 | Logimise ja hoiatuste vead | C12 Ex5 |

| A10 | Erandolukordade vale käsitlemine | C12 Ex6 |



OWASP-i esikohal on katkine ligipääsu kontroll,

mitte süstimine. Süstimine on viiendal kohal.



\## Proovijooks



&#x20;   node materials/check-injection.js



&#x20;   rünnakupind: 6 kohta, mõõdetult unustatud 4

&#x20;   36 kontrolli OK, 1 KATKI



Rünnakupinna mõõtmine ja kaitsefunktsioonide kontrollid

õnnestusid. Üks ATTEMPTS sisendite kontroll jäi läbimata.



\## Kokkuvõte



Selle ülesande käigus sain aru, et süstimine ei ole

ainult SQL-i probleem. Sama viga võib tekkida HTML-is,

shellis, JSON-is, logides ja NoSQL-päringutes.



Kasutaja sisendit tuleb kontrollida ning käsud ja

andmed tuleb hoida üksteisest eraldi. Ka oma

andmebaasist loetud väärtusi ei tohi pimesi usaldada.

