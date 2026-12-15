\# Ülesanne 2 - konto, ressursirühmad ja CLI



\## MÕÕDETUD: viis ressurssi, kaks kustutamisviisi



&#x20;   käsitsi neli kustutatud   -> jäi 1 (appi-piletikassa-prod)

&#x20;   rühm kustutatud           -> jäi 0



Proovijooksu tegelik väljund:



&#x20;   viis ressurssi: käsitsi neli kustutatud -> jäi 1 (appi-piletikassa-prod); rühma kustutades jäi 0



Funktsiooniga makeGroup() modelleerisin

viie ressursi haldamist ühes rühmas.



| Kustutamisviis | Alguses | Kustutatud | Alles |

|---|---:|---:|---:|

| Ükshaaval | 5 | 4 | 1 |

| Terve rühm | 5 | 5 | 0 |



Rühma kustutamine aitab vältida

unustatud ressursse ja nendega

seotud võimalikke kulusid.



\## Azure for Students



Azure for Students võimaldab

õppida pilveteenuste kasutamist

ilma pangakaarti lisamata.



Õppimiseks on ette nähtud

100 USD krediiti.



Krediidi lõppemisel teenused

peatatakse, kui kontot ei muudeta

tasuliseks.



Tasuta kasutusvõimalustega

teenuste näited:



\- Azure App Service

\- Azure Functions

\- Azure SQL Database

\- Azure Blob Storage



Teenuste kasutamisel tuleb jälgida

nende kvoote ja hinnatingimusi.



\## Azure CLI



Paigaldasin Azure CLI versiooni 2.94.1.



Paigaldamiseks kasutasin käsku:



&#x20;   winget install --exact --id Microsoft.AzureCLI



Paigaldamise tulemus:



&#x20;   Successfully installed



Azure CLI võimaldab hallata

pilveressursse käsurea kaudu.



Kontole sisselogimise käsk:



&#x20;   az login



Aktiivse tellimuse kontrollimise käsk:



&#x20;   az account show



\## Ressursirühm



Ressursirühm ühendab ühe projektiga

seotud Azure'i ressursid.



Rühma piirkond määrab rühma

metaandmete asukoha.



Rühmas olevatel ressurssidel

võivad olla erinevad piirkonnad.



Minu kasutatav põhimõte:



&#x20;   üks katsetus, üks rühm



See muudab ressursside haldamise

ja hilisema kustutamise lihtsamaks.



\## MÕÕDETUD: üheksa nimekatset



&#x20;   läbis 4, kukkus 5 — kõik oodatud kohtades



Proovijooksu tegelik väljund:



&#x20;   9 nimekatset: läbis 4, kukkus 5



Funktsioon checkName() kontrollib

ressursi nime pikkust, lubatud

märke ja sidekriipsude kasutamist.



| Ressursi tüüp | Pikkus | Lubatud märgid | Globaalsus |

|---|---|---|---|

| Salvestuskonto | 3–24 | Väiketähed ja numbrid | Globaalne |

| Ressursirühm | 1–90 | Tähed, numbrid, punkt, alakriips, sulud, sidekriips | Tellimuse piires |

| Veebirakendus | 2–60 | Tähed, numbrid, sidekriips | Globaalne |

| Key Vault | 3–24 | Tähed, numbrid, sidekriips | Globaalne |

| Blob-konteiner | 3–63 | Väiketähed, numbrid, sidekriips | Salvestuskonto piires |

| Virtuaalvõrk | 2–64 | Tähed, numbrid, punkt, alakriips, sidekriips | Ressursirühma piires |



Esimese nelja ressursitüübi

nimereeglid on realiseeritud

failis cloud/resources.js.



Kaks viimast tüüpi on lisatud

võrdluseks.



Salvestuskonto nimel on kõige

rangemad märgipiirangud.



Veebirakenduse nimi ei tohi

alata ega lõppeda sidekriipsuga.



Key Vaulti nimi peab algama

tähega ning ei tohi sisaldada

järjestikuseid sidekriipse.



\## ÜKS kokkulepe, KAKS kuju



&#x20;   salvestuskonto   stpiletikassaprodneu

&#x20;   veebirakendus    app-piletikassa-prod-neu



Proovijooksu tegelik väljund:



&#x20;   SAMA kokkulepe: salvestuskonto stpiletikassaprodneu | veebirakendus app-piletikassa-prod-neu



Minu nimekokkulepe koosneb

neljast osast:



&#x20;   tüüp + projekt + keskkond + piirkond



| Osa | Näide |

|---|---|

| Ressursi tüüp | st, rg, app, kv |

| Projekt | piletikassa |

| Keskkond | dev, test, prod |

| Piirkond | neu, weu, swc |



Salvestuskonto puhul ühendatakse

nime osad ilma sidekriipsudeta.



Teiste ressursitüüpide puhul

kasutatakse sidekriipse.



\## Piirkondade lühendid



| Piirkond | Lühend |

|---|---|

| north-europe | neu |

| west-europe | weu |

| sweden-central | swc |

| east-us | eus |

| southeast-asia | sea |



Ühtne nimekokkulepe aitab

ressursi nime järgi tuvastada

selle otstarvet ja keskkonda.



\## Globaalne unikaalsus



Funktsioon makeRegistry() modelleerib

ressursside nimede registreerimist.



Kui nimi on juba kasutusel,

ei saa seda uuesti registreerida.



| Katse | Tulemus |

|---|---|

| Vaba nimi | free: true |

| Sama nime korduv kasutamine | free: false |

| Juba hõivatud nimi | free: false |



Nime vastavus süntaksireeglitele

ei tähenda automaatselt,

et nimi on vaba.



Tegeliku nime saadavuse määrab

Azure'i teenus.



\## Viis Azure CLI käsku



\### 1. Ressursirühma loomine



&#x20;   az group create --name rg-piletikassa-prod-neu --location northeurope



\### 2. Salvestuskonto loomine



&#x20;   az storage account create --name stpiletikassaprodneu --resource-group rg-piletikassa-prod-neu --location northeurope --sku Standard\_LRS



\### 3. Veebirakenduse loomine



&#x20;   az webapp create --name app-piletikassa-prod-neu --resource-group rg-piletikassa-prod-neu --plan plan-piletikassa-prod-neu



Veebirakenduse loomiseks peab

vastav App Service Plan olemas olema.



\### 4. Rakenduse seadete määramine



&#x20;   az webapp config appsettings set --name app-piletikassa-prod-neu --resource-group rg-piletikassa-prod-neu --settings @secret.json --output none



Saladused loetakse eraldi failist.



Faili secret.json ei tohi

Git-repositooriumisse lisada.



\### 5. Ressursirühma kustutamine



&#x20;   az group delete --name rg-piletikassa-prod-neu --yes --no-wait



Funktsioon azCmd() genereerib

vastava tegevuse jaoks käsu.



Käsu argumente kontrollitakse

enne käsurea koostamist.



Azure CLI näidetes kasutatakse

Azure'i tegelikke asukohatunnuseid,

näiteks northeurope.



\## Kolm olulist selgitust



\### 1. Miks rühm on kustutamise ühik?



Ühe projekti ressursid võivad

olla omavahel seotud.



Kui kustutan ressursse ükshaaval,

võib mõni ressurss jääda alles.



Minu mudelis jäi pärast nelja

ressursi kustutamist alles üks.



Terve rühma kustutamisel

jäi alles null ressurssi.



Rühma kasutamine aitab vältida

unustatud ressursse ja kulusid.



\### 2. Miks salvestuskonto nimereeglid on kitsaimad?



Salvestuskonto nimi on osa

avalikust domeeninimest.



Näiteks:



&#x20;   stpiletikassaprodneu.blob.core.windows.net



Seetõttu peab nimi olema

globaalselt unikaalne.



Azure lubab salvestuskonto nimes

ainult väiketähti ja numbreid.



Sama nimekokkulepet tuleb

kohandada vastavalt ressursitüübile.



\### 3. Miks saladus ei tohi minna käsureale?



Käsureale kirjutatud saladus

võib jääda käsuajalukku,

logidesse või protsessi argumentidesse.



Seetõttu ei ole hea kirjutada

paroole ja võtmeid otse käsku.



Minu lahenduses kasutatakse

viidet eraldi seadistusfailile.



Ka seda faili tuleb kaitsta

ja hoida Gitist väljaspool.



Tootmiskeskkonnas eelistan

Azure Key Vaulti ja võimaluse

korral hallatud identiteeti.



\## Ja lõpuks



&#x20;   az group delete --name rg-piletikassa-prod-neu --yes --no-wait



Iga katsetus peab lõppema

mittevajalike ressursside eemaldamisega.



Parameeter --no-wait tähendab,

et käsk ei oota kustutamise lõppu.



Rühma olemasolu saab kontrollida:



&#x20;   az group exists --name rg-piletikassa-prod-neu



Pärast edukalt lõpetatud

kustutamist peab vastus olema false.



\## Täiendavad kontrollid



Minu lahenduses kontrollitakse

ressursinimede pikkust,

lubatud märke ja nime kuju.



Tundmatu ressursitüübi,

piirkonna või CLI tegevuse

korral tagastatakse RangeError.



Nimeregister arvestab ka

suur- ja väiketähtede erinevusega,

teisendades nimed väiketähtedeks.



See aitab vältida korduvaid nimesid.



\## MÕÕDETUD: proovijooks



&#x20;   node materials/check-resources.js



&#x20;   27 kontrolli OK



| Kontrollide rühm | Tulemus |

|---|---|

| Azure for Students kirjeldus | OK |

| Ressursirühma mudel | OK |

| Ressursside kustutamine mudelis | OK |

| Nimereeglid | OK |

| Nimegeneraator | OK |

| Nimeregister | OK |

| Azure CLI käskude genereerimine | OK |

| Kustutamise põhimõte | OK |

| Kõik kontrollid | 27/27 |



Kõik 27 kontrolli õnnestusid

esimesel proovijooksul.



\## Kokkuvõte



Selle ülesande käigus õppisin,

kuidas Azure'i ressursse

organiseerida ja nimetada.



Sain aru, miks ressursirühm

on oluline haldamise ühik.



Minu katses jäi käsitsi

kustutamisel alles üks ressurss,

rühma kustutamisel aga null.



Samuti koostasin nimegeneraatori,

mis arvestab erinevate

ressursitüüpide nimereeglitega.



Piletikassa jaoks kasutan

ühtset nimekokkulepet,

eraldi ressursirühmi ja

turvalist saladuste haldamist.



Pilveteenuste kasutamisel

on oluline jälgida nii

ressursse kui ka nende kulusid.

