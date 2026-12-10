\# Ülesanne 2 - REST-i kuju



\## PUT ja PATCH - mõõdetud



olemasolev: { id: 3, name: "Improteater", note: "vana" }



PUT   { name: "Uus", venue: "X", price: 20 } -> note KADUS



PATCH { price: 20 }                         -> note JÄI



PUT asendab kogu ressursi sisu. Kui päringu kehas

puudub väli note, siis see kaob.



PATCH muudab ainult saadetud välj

import {

&#x20; readPage,

&#x20; PAGE\_DEFAULT,

&#x20; PAGE\_MAX

} from './read-page.js';



import { apply } from './plan-apply.js';



// Õpetaja antud funktsioonid ekspordime edasi.

export {

&#x20; readPage,

&#x20; PAGE\_DEFAULT,

&#x20; PAGE\_MAX,

&#x20; apply

};



// Lubatud sortimisväljad.

// free on arvutatud väli: seats - sold.

export const SORTABLE = \[

&#x20; 'id',

&#x20; 'name',

&#x20; 'venue',

&#x20; 'start',

&#x20; 'price',

&#x20; 'free'

];



// Lubatud filtrid.

export const FILTERABLE = \[

&#x20; 'venue',

&#x20; 'min\_price',

&#x20; 'max\_price',

&#x20; 'free\_at\_least'

];



// Loeb sortimise ainult lubatud väärtuste hulgast.

// Miinusmärgiga sortimine on kahanev.

export function readSort(sort) {

&#x20; if (sort === undefined || sort === null || sort === '') {

&#x20;   return { field: 'start', dir: 1 };

&#x20; }



&#x20; const value = String(sort);

&#x20; const descending = value.startsWith('-');

&#x20; const field = descending ? value.slice(1) : value;



&#x20; if (!SORTABLE.includes(field)) {

&#x20;   const error = new Error('Vigane sortimisväli.');

&#x20;   error.fields = {

&#x20;     sort: `lubatud: ${SORTABLE.join(', ')}`

&#x20;   };

&#x20;   throw error;

&#x20; }



&#x20; return {

&#x20;   field,

&#x20;   dir: descending ? -1 : 1

&#x20; };

}



// Loeb ja kontrollib filtrid.

// Vigast numbrit ei tohi vaikselt ignoreerida,

// sest see muudaks päringu tulemust.

export function readFilters(query = {}) {

&#x20; const filters = {};



&#x20; if (

&#x20;   query.venue !== undefined \&\&

&#x20;   query.venue !== null \&\&

&#x20;   String(query.venue).trim() !== ''

&#x20; ) {

&#x20;   filters.venue = String(query.venue);

&#x20; }



&#x20; for (const field of \[

&#x20;   'min\_price',

&#x20;   'max\_price',

&#x20;   'free\_at\_least'

&#x20; ]) {

&#x20;   const raw = query\[field];



&#x20;   if (raw === undefined || raw === null || raw === '') {

&#x20;     continue;

&#x20;   }



&#x20;   const value = Number(raw);



&#x20;   if (!Number.isFinite(value) || value < 0) {

&#x20;     const error = new Error('Vigane filtri väärtus.');

&#x20;     error.fields = {

&#x20;       \[field]: 'peab olema mittenegatiivne arv'

&#x20;     };

&#x20;     throw error;

&#x20;   }



&#x20;   filters\[field] = value;

&#x20; }



&#x20; return filters;

}



// Plaan kirjeldab päringut, mitte andmebaasi.

// Sama plaani saab hiljem kasutada SQL-iga.

export function createPlan(query = {}) {

&#x20; const page = readPage(query);



&#x20; const search =

&#x20;   typeof query.search === 'string'

&#x20;     ? query.search.trim()

&#x20;     : '';



&#x20; return {

&#x20;   search,

&#x20;   filters: readFilters(query),

&#x20;   sort: readSort(query.sort),

&#x20;   page: page.page,

&#x20;   per: page.per,

&#x20;   offset: page.offset

&#x20; };

}

u. Ülejäänud

väljad jäävad alles.



Mõlemal juhul jääb ressursi id muutumatuks.



PUT on idempotentne: sama päringu kordamisel

saadakse sama lõppseis.



\## Piletikassa olukorrad



| olukord                         | kood | miks |

|---------------------------------|------|------|

| katkine JSON                     | 400  | Päringu keha ei saa lugeda |

| negatiivne piletite arv          | 422  | JSON on loetav, kuid väärtus on vigane |

| ost sündmusele 999, mida ei ole  | 422  | Tellimuse sisend viitab olematule sündmusele |

| sündmus on kustutatud            | 404  | Soovitud ressurssi ei leitud |

| ost juba müüdud kohale           | 409  | Koht on juba hõivatud |

| liiga palju pileteid             | 409  | Vabu kohti ei jätku |

| tühistatud ostu tühistamine      | 409  | Tellimus on juba tühistatud |

| kasutaja pole sisse logitud      | 401  | Autentimine on vajalik |

| kasutaja ei ole korraldaja       | 403  | Kasutajal puudub vajalik õigus |



\## Ressursid ja HTTP-meetodid



REST-is nimetab URL ressurssi ning HTTP-meetod

näitab tegevust.



Näited:



GET /api/events

GET /api/events/3

DELETE /api/events/3

GET /api/events/3/seatmap

POST /api/orders

POST /api/orders/7/cancellation



URL-id kasutavad nimisõnu ja kogumite puhul

mitmust. Tühistamine on eraldi ressurss

(cancellation), mitte URL-i lisatud tegusõna.



\## Vale HTTP-meetod



Kui klient kasutab ressursi jaoks keelatud meetodit,

tagastab server 405 Method Not Allowed.



Vastusega peab kaasas olema Allow-päis,

mis näitab selle ressursi lubatud meetodeid.



See aitab kliendil aru saada, milliseid

HTTP-meetodeid võib kasutada.



\## API versioonimine



API versioon on URL-is:



/api/v1/events

/api/v2/events



Versioonis v1 kasutatakse välja price,

versioonis v2 välja priceCents.



Näiteks 15 eurot esitatakse v2-s väärtusena

priceCents: 1500.



Versiooni muutumisel peab klient kasutama

uut andmevälja ega tohi eeldada, et vana

price-väli on endiselt olemas.



\## Korduv POST ja piletikassa kaitse



POST /api/orders loob uue tellimuse.



Kui klient saadab sama ostupäringu kogemata

kaks korda, võivad tekkida kaks tellimust

ja pileteid võidakse reserveerida topelt.



Selle vältimiseks saab kasutada

Idempotency-Key päist.



Server jätab võtme ja esimese päringu tulemuse

meelde ning sama võtmega korduv päring

tagastab varasema tulemuse ilma uut ostu loomata.



\## Proovijooks



Käivitatud käsk:



node materials\\check-rest.js



Tulemus:



31 kontrolli OK, 6 KATKI



Kuus läbimata kontrolli puudutavad ALLOWED-tabeli

HTTP-meetodeid. Need tuleb enne ülesande lõplikku

valmimist parandada.



\## Kokkuvõte



REST API peab kasutama selgeid ressursiaadresse,

õigeid HTTP-meetodeid ja üheselt mõistetavaid

olekukoode.



PUT asendab ressursi, PATCH muudab ainult osa.

405 vastus sisaldab Allow-päist ning korduvate

ostude vältimiseks kasutatakse idempotentsusvõtit.

