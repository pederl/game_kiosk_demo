**Hei, her er mitt (Peder Lexau's) bidrag til NDC spill**

Rask disclaimer; jeg ble ferdig med denne fungerende prototypen kl 4 på natta så mulig litt bugs har sneket seg inn. Ellers er det flere ting som kommer til å legges til og forbedres i tida framover. Dette er et prosjekt jeg starta med før konkurransen ble lyst ut, og som jeg kommer til å fortsette å jobbe med etter konkurransen også. Hvis det er noen elementer med spillet som ikke passer konkurranseutlysningen er dette grunnen.

So far:
Spillet er en kioskvariant av "Achtung die Kurve" som er et gammelt flash-spill. Det har en backend-komponent som kjører i rust, og en frontend-komponent som kjører i react. I framtiden vil jeg se om jeg kan wrappe alt opp i en pakke som kjører som en enhet, og som autostarter webapplikajsonen, men det er et quality-of-life-mål som havnet bakerst på prioriteringslista.

Backend:
Backend kjører som sagt i rust og er for nå avhengig at du har rust på maskinen. Husker ikke helt hvordan jeg satte det opp, og har ikke tid til å skrive en forklaring, men om det oppstår problemer bare kontakt meg. For å kjøre backend, gå til backend-folderen i terminalen, og kjør "cargo run".

Frontend:
Frondend er i react, og er avhengig av npm. Som rust har jeg ikke lagt med en forklaring for npm her, men bare ta kontakt om det er noen problemer. Før prosjektet kan starte, gå til frontend-folderen, og kjør "npm install". Deretter kjør "npm run -- dev --host". To ip-adresser skal dukke opp i terminalen. Åpne Network: (den som ikke er localhost) i en webbrowser du velger selv. Gjerne sett den til fullscreen (og åpne inspect console så du ser eventuelle feilmeldinger).

Strukturen:
Poenget med strukturen slik det er satt opp er å ha skjermen kjørende på en lokal PC som vises på en TV eller annen skjerm. På skjermen er en qr-kode som leder til en url spesifikt for controllere. Mobiltelefoner på samme nettverk kan scanne koden, registrere seg (velge farge, og i nær framtid username), og så få en fullscreen landscape controller som kommuniserer med PC'en. På skjermen skal det spawne en sirkel av spillerens valgte farge (som per nå ikke er unik, men som vil bli det). Med kontrolleren kan man styre sirkelen, og klikke på "Start Spill" knappen som bør ha også dukket opp. For nå er det kun ett spill, "Achtung die Kurve" siden det er enkelt å implementere, men jeg ser for meg at man kan lage flere forskjellige typer småspill å velge mellom, og at kontrolleren også kan customizes utifra hvilket spill man har valgt.

**OBS OBS**
- Bouvet-nettverket har streng firewall og blokkerer lokal kommunikasjon. Jeg kan kanskje lag en bsd-sak og høre om det er mulig å gjøre unntak, men for nå bare kjør en hotspot fra mobilen, og bruk det nettverket på PC'en. Husk at alle mobilkontrollere også må være på samme hotspot-nettverk! har på featurelista å legge til en ekstra qr-kode for deling av wifi til PC'en i hjørnet av skjermen, så det er lett for spillere å bli med på samme nettverk, siden det er en så viktig komponent.
- I android kan man tvinge mobilen til fullscreen og landscape om spilleren godtar det i.e. klikker på start-knappen. Iphone er strengere og kan ikke tvinge spilleren til noe som helst. Derfor må spilleren manuelt sette den til landscape, og fullscreen.

Spillet:
I Achtung die Kurve styrer man en strek som males bortover skjermen i spillerens farge. Man styrer retning med joysticken på controllerskjermen. Om man kræsjer enten i veggen, sin egen linje, eller andres er man ute av spillet. Siste som er igjen vinner. I originalen er det bare to spillere, hvor begge styres fra keyboardet. Her kan man ha flere, men har ikke testet den biten så bra ennå. For nå er det samme fart hele tida, men i framtida vil jeg sette fart utifra hvor mange spillere det er igjen på banen. Så færre spille = høyere fart. Når det er bare en spiller igjen (eller ingen om man starter som singleplayer) blir man ganske plutselig kasta tilbake til hovedskjermen. Her tenker jeg seinere å legge til en game stats skjerm med player score.

Highscore:
Som leder til highscore. Den er per nå ikke implementert (selv om det er et krav), men kan ganske raskt lages. Muuuligens ila dagen, om det er kjempeviktig. Trenger bare username input i player screen, og sende player score til backend så den kan lagre det i en tekstfil eller noe. Backend sender deretter 5 høyeste til main screen så de kan vises der. For achtung tenker jeg det mest rettferdige er å sette score basert på antall malte pixler på skjermen når man krasjer. Slik sett belønnes man ikke for å spille med få spillere vs mange. Det burde være enkelt å regne ut også, og sende tilbake til backend.


Gjerne send meg kommentarer, forespørsler, eller spørmsål om dere har noen!
- Peder