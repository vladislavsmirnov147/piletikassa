\# Ülesanne 6 - kvoodid, hind ja platvormi valik



\## ARVUTATUD: sama arv kahel viisil



&#x20;   sada dokumenti kokku loetud   3 000 000 lugemist kuus

&#x20;   loendur ühes dokumendis          30 000 lugemist kuus

&#x20;   vahe                          100 korda



Proovijooksu tegelik väljund:



&#x20;   sama arv 100 dokumendist kokku: 3000000 lugemist kuus; loendurina ühes dokumendis: 30000; vahe 2970000



&#x20;   loendur on 100 korda odavam — soovitus: counter in document



Esimeses variandis tuleb ühe tulemuse

saamiseks lugeda sada dokumenti.



Teises variandis hoitakse sama

tulemust ühes dokumendis loendurina.



Mõlemas variandis tehakse

1000 päringut päevas.



Arvutustes kasutan 30-päevast kuud.



\### Esimene variant: sada dokumenti



&#x20;   100 x 1000 = 100 000 lugemist päevas



&#x20;   100 000 x 30 = 3 000 000 lugemist kuus



Hinnaga 0,36 eurot miljoni lugemise eest:



&#x20;   3 000 000 / 1 000 000 x 0,36 = 1,08 eurot



\### Teine variant: loendur ühes dokumendis



&#x20;   1 x 1000 = 1000 lugemist päevas



&#x20;   1000 x 30 = 30 000 lugemist kuus



Hinnaga 0,36 eurot miljoni lugemise eest:



&#x20;   30 000 / 1 000 000 x 0,36 = 0,0108 eurot



\### Kahe andmemudeli võrdlus



| Näitaja | Sada dokumenti | Üks loendur |

|---|---:|---:|

| Päringuid päevas | 1000 | 1000 |

| Lugemisi ühe päringu kohta | 100 | 1 |

| Lugemisi päevas | 100 000 | 1000 |

| Lugemisi kuus | 3 000 000 | 30 000 |

| Arvutuslik lugemiste hind kuus | 1,08 € | 0,0108 € |



Lugemiste erinevus:



&#x20;   3 000 000 - 30 000 = 2 970 000



&#x20;   3 000 000 / 30 000 = 100



Lugemiste arv väheneb 99 protsenti.



Arvutuslik hinnavahe:



&#x20;   1,08 - 0,0108 = 1,0692 eurot kuus



Seega on loenduriga lahendus

lugemiste arvu poolest sada korda

odavam.



Arvutus kasutab ülesande näidishinda.



Tasuta kvoote, loenduri uuendamise

kirjutamiskulusid ja muid teenustasusid

ei ole sellesse arvutusse lisatud.



Tegemist ei ole tegeliku pilvearvega.



\## Eelarve



&#x20;   hoiatus       saadab kirja

&#x20;   ei tee        ei peata teenust

&#x20;   päris piir    hoiatus -> funktsioon -> arveldus VÄLJA



Eelarve hoiatus annab teada,

kui kulud jõuavad määratud tasemeni.



Hoiatus ei peata Firebase'i teenuseid

automaatselt.



Kui rakendus jätkab lugemisi,

kirjutamisi või funktsioonide kutsumist,

võivad kulud edasi kasvada.



| Hinnaplaan | Eelarve vajadus | Põhjus |

|---|---|---|

| Spark | Ei | Kasutamist piiravad tasuta kvoodid |

| Blaze | Jah | Tasuta kvoodi ületamisel võivad tekkida kulud |



Funktsioon needsBudget() eristab

Spark- ja Blaze-plaani.



Blaze-plaani puhul on mõistlik

seadistada eelarve hoiatused

ja jälgida teenuste kasutamist.



Automaatse sekkumise võimalik lahendus:



1\. Eelarve hoiatus tekib.

2\. Hoiatus käivitab funktsiooni.

3\. Funktsioon lülitab vajadusel arvelduse välja.



Selline lahendus vajab eraldi

seadistamist ja vastavaid õigusi.



Hoiatus võib saabuda viivitusega,

mistõttu ei garanteeri ka see

täpset rahalist ülempiiri.



Arvelduse väljalülitamine võib

katkestada rakenduse töö.



Selles ülesandes kirjeldasin

eelarve kontrollimise loogikat.



Päris arvelduskontot ei kasutatud

ja automaatset väljalülitamist

ei rakendatud.



\## Tarnijalukk



&#x20;   reeglid    ei porteeru

&#x20;   kuulajad   ehitad ise

&#x20;   paroolid   ainult räsidena

&#x20;   KOOD       kõige kallim



Tarnijalukk tähendab sõltuvust

konkreetse platvormi tehnoloogiast.



Andmete eksportimine ei tähenda,

et kogu rakenduse saab kohe

teisele platvormile üle viia.



Firebase'i puhul tekib sõltuvus

kolmes olulises kohas.



| Platvormi omadus | Ülemineku probleem |

|---|---|

| Turvareeglid | Reegleid ei saa otse teisele platvormile üle viia |

| Reaalajas kuulajad | Kuulajad ja nende elutsükkel tuleb uuesti ehitada |

| Autentimine | Paroolid liiguvad räsidena koos vajalike parameetritega |



Paroolide algseid väärtusi

ei ole võimalik räsidest taastada.



Uus autentimisteenus peab toetama

vastavat räsimisviisi.



Vastasel juhul võib kasutajatel

olla vaja parool uuesti määrata.

