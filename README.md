# Rozwałka: Dzik i Tornado

Przeglądarkowa gra 3D (three.js) w stylu voxel: grasz dzikiem albo trąbą powietrzną i rozwalasz miasteczko zbudowane z małych klocków.

- Cała gra jest w jednym pliku: `index.html` (three.js ładowany z CDN).
- Zagraj: https://tylkotak7.github.io/rozwalka/

## Druga mapa: Zakopane

- [Otwórz wersję z Zakopanem](https://tylkotak7.github.io/rozwalka/zakopane-codex.html). Po „Graj” wybierz mapę i postać. Plik `zakopane-codex.html` działa samodzielnie, a główny `index.html` nadal uruchamia Miasteczko.
- W jednej rundzie odwiedzasz **Krupówki**, **Gubałówkę** i **Wielką Krokiew**. Plansza ma dziesięć własnych misji, osobne teksty awansów i minimapę. Śnieg daje biały pył i miękkie odłamki, a Tatry są częścią nieniszczalnego tła.
- **Dzik:** na poziomie 6 wjedź na żółte pole „Wejście na rozbieg”, z prawej strony skoczni. Na rozbiegu naciśnij „Szarża”, żeby skoczyć i rozbić obiekty w strefie lądowania.
- **Tornado:** od poziomu 5 włącz „Wir” wzdłuż zeskoku, w pobliżu trybun, żeby podrywać ich całe sekcje. Finał dla obu postaci to podcięcie podpór skoczni na poziomie 6 i doprowadzenie do jej upadku.
- Mapy współdzielą sklep, monety i ustawienia. Rekordy są zapisane osobno dla każdej mapy i postaci. Zakopane ma 13 269 niszczalnych voxeli przy limicie 14 000.

## Mechanika
- Świat to tysiące voxeli (InstancedMesh), rozbite klocki stają się odłamkami z prostą fizyką.
- Obiekty mają wymagany poziom; rośniesz, zdobywając punkty za szkody (progi w `TH`).
- Duże budynki zapadają się, gdy zniszczysz ich odpowiednią część (`collapseAt`).

## Efekty rozwałki

- Dzik przechyla się i ślizga wizualnie przy ostrym skręcie na bruku. Po wyjściu z wody otrzepuje się z kropli, a mocne trafienie w cegłę, tynk lub metal daje mocniejsze zaparcie się. Animacje pozostawiają sterowanie bez zmian.
- Przez rundę na śniegu zostają ślady racic, na piasku bruzdy, a na bruku drobne smugi pyłu. Po rundzie opcja „Zobacz trasę dzika” otwiera mapę przejazdu. Ślady i trasa resetują się przy starcie kolejnej rundy.
- Pierwsza szarża w każdą góralską chatę strąca czapę śniegu i wznieca chmurę przy okapie. Efekt sam w sobie nie uszkadza budynku i nie dolicza punktów.

- Szkło, tynk, cegła, drewno, metal i liście różnią się liczbą, wielkością i odbiciem odłamków. Każdy materiał ma własny syntetyczny dźwięk Web Audio. Szyba rozpada się na 3–4 drobne kawałki.
- Uderzenia wzbijają pył w kolorze materiału, a zawalenie budynku tworzy dużą chmurę przy ziemi. Pył i odłamki korzystają z pul o stałym rozmiarze.
- Przy generowaniu świata sąsiednie klocki przyciemniają wnęki. Cieplejsze słońce i lekkie rozmycie krawędzi kadru dają efekt makiety. Gdy spada płynność, gra kolejno wyłącza rozmycie i cienie oraz obniża rozdzielczość renderowania. Stabilna płynność pozwala przywrócić wyższą jakość.
- Kontakt z przeszkodą wywołuje krótki wstrząs kamery i wibrację na obsługiwanych urządzeniach. Zawalenie budynku daje mocniejszy wstrząs i dłuższą wibrację. Przy zawaleniu bloku akcja zwalnia na około 0,4 s, a licznik rundy zachowuje dotychczasowe tempo.

## Statyka i odpadające bryły (Claude)
- Po każdym uszkodzeniu `checkObject` robi flood fill po klockach obiektu (sąsiedzi 6-kierunkowi, mapa `cellMap`) od klocków stojących na ziemi.
- Kawałki bez połączenia z ziemią stają się bryłą (`makeChunk`, tryb `free`): spadają i obracają się w kierunku ostatniego uderzenia, a przy kontakcie z ziemią `shatter` rozbija je na odłamki.
- Konstrukcja, która straciła ponad 60% podparcia względem stanu początkowego (`ground0`) albo ma środek ciężkości poza podstawą, przechyla się wokół krawędzi podparcia (tryb `tip`) i przewraca.
- Zastępuje to wcześniejsze spadanie kolumn i próg `collapseAt` (ten jest teraz używany tylko do liczenia zniszczonych obiektów).

## Misje, wesołe miasteczko i życie na ulicach (Claude)
- 9 misji po kolei (`MISSIONS`): stragany, straszenie przechodniów, latarnie, auta, karuzela, dmuchany zamek, supermarket, diabelski młyn, blok. Za misję jest bonus w zł i +12 s. Żółta strzałka pokazuje najbliższy cel.
- Nowe obiekty: wesołe miasteczko (diabelski młyn od poziomu 5, karuzela, dmuchany zamek, kasa biletowa), supermarket z parkingiem i wózkami, latarnie, przystanki, billboard, plac zabaw, krasnale.
- Życie: przechodnie (uciekają, nie da się ich skrzywdzić), gołębie, ruch uliczny (auta hamują przed graczem; od poziomu 2 da się je staranować).
- Rośnięcie: progi `TH` dopasowane do mapy, a rozmiar rośnie płynnie z postępem do następnego poziomu (`growthTarget`), z „podskokiem” przy awansie.

## Ustawienia i ładowanie

- Zębatka w menu oraz pauza w rundzie (przycisk obok licznika lub klawisz Esc) otwierają ustawienia dźwięku, wibracji i jakości grafiki. Wybory są zapisywane lokalnie w przeglądarce. Pauza zatrzymuje licznik i ruch obiektów do chwili wznowienia.
- W trybie Auto gra dobiera jakość do płynności. Niska, Średnia i Wysoka korzystają ze stałych ustawień renderowania.
- Pasek ładowania pokazuje etapy pobrania three.js i przygotowania planszy. Jeśli gra się nie uruchomi, można ponowić próbę.

## Menu, rekordy i koniec rundy

- „Kontynuuj kampanię” uruchamia najdalszy odblokowany rozdział. Główne menu ma też bezpośrednie wejścia do Demolki, trybu swobodnego i garażu. Tryb swobodny pozwala jeździć po odblokowanych mapach bez zegara i misji. Runda swobodna nie zapisuje rekordów, monet ani gwiazdek.
- Pocztówki sześciu map łączą kadry z silnika gry, charakterystyczne miejsca, gwiazdki i lokalne rekordy. Dotknięcie miniatury koloru w garażu pokazuje większy render dzika od przodu i z boku. Kupowanie i zakładanie koloru odbywa się osobnym przyciskiem.
- Raport po rundzie pokazuje szkody, misje, maksymalne combo i kadr z wybranego momentu rozwałki. Gra porównuje skoki wyniku, combo i ujęcia filmowe, zapisując tylko jeden kadr w pamięci. Przycisk „Następna mapa” prowadzi do kolejnego odblokowanego rozdziału.

- Z logo w menu odpadają klocki, w tle unosi się pył, a kula wyburzeniowa się kołysze.
- Animacje menu korzystają z płótna 2D i stałej puli drobin. Wyłączają się na niskiej jakości oraz przy systemowym ustawieniu ograniczonego ruchu.
- „Rekordy” pokazują osobno dla obu postaci najlepszy wynik w złotówkach, najwięcej misji ukończonych w jednej rundzie i najdłuższe combo. Gra zapisuje te wartości lokalnie i uwzględnia wcześniejsze rekordy w złotówkach. Jeśli przeglądarka blokuje zapis, rekordy z bieżącej sesji są dostępne do odświeżenia lub zamknięcia strony.
- Podsumowanie rundy wyświetla wynik, rekord wybranej postaci, ukończone misje i najdłuższe combo. Poprawienie najlepszego wyniku w złotówkach pokazuje „Nowy rekord!”.

## Oświetlenie plansz

- Mapowanie tonów ACES i wyjście sRGB zapewniają spójne kolory. Niebo i światło mają ciepłe barwy w Miasteczku, chłodne w Zakopanem, jasne letnie nad morzem i stonowane błękity w Porcie Gdańsk.
- Średnia jakość ma miękkie cienie w rozdzielczości 512 × 512. Wysoka podnosi ją do 1024 × 1024 i dodaje rozmycie krawędzi kadru, lekką winietę oraz poświatę jasnych powierzchni, w tym okien, szyb i latarni. Poświata jest liczona w ćwierci rozdzielczości na każdej osi. Niska jakość wyłącza cienie, a tryb Auto dobiera poziom efektów według płynności gry.

## Woda w Kołobrzegu, Porcie Gdańsk i Krakowie

- Na średniej i wysokiej jakości przez płyciznę widać fakturę dna. Bałtyk ma jasny pas wody i ruchomą pianę przy plaży, w porcie powierzchnia jest ciemniejsza, a na Wiśle fale płyną wzdłuż brzegu.
- Na wysokiej jakości pojawiają się także refleksy dopasowane do położenia i barwy słońca. Niska jakość pokazuje statyczne przejście od płycizny do głębi na jednej powierzchni. Systemowe ograniczenie ruchu zatrzymuje animację fal i piany.

## Monety i ulepszenia

- Po ukończonej rundzie gra przelicza wynik na monety według `Math.round(wynik / 100)`. Dzik i Tornado mają wspólny portfel i wspólne poziomy ulepszeń. Gra zapisuje je w przeglądarce. Przy zablokowanym zapisie działają do odświeżenia strony.
- Sklep „Ulepszenia” otwiera się z menu i z podsumowania rundy. Poziomy są liczone od 0 do 5, a cena kolejnego poziomu to cena początkowa pomnożona przez numer kupowanego poziomu.

| Ulepszenie | Bonus za poziom | Cena początkowa |
| --- | --- | ---: |
| Szarża / Wir | +0,15 s działania i −0,2 s odnowienia | 25 monet |
| Prędkość | Planowane +6% prędkości bazowej. Karta jest w przygotowaniu. | — |
| Czas rundy | +5 s na starcie rundy | 20 monet |
| Zasięg rozwałki | +5% promienia niszczenia klocków i sięgania do aut w ruchu | 30 monet |
| Magnes combo | +0,3 s na podtrzymanie combo | 15 monet |

- Bonusy wchodzą w życie od następnej rundy. Zakupy nie dodają XP, a progi poziomów pozostają takie same.
- Przycisk „Menu główne” w pauzie porzuca rundę bez wypłaty monet.
- W sklepie w zakładce „Kolory dzika” można kupić Śnieżnego, Miedzianego lub Nocnego. Każdy kolor kosztuje 18 000 monet, czyli równowartość około 1 800 000 zł szkód zebranych w rundach. Zakup od razu zakłada kolor. Do kupionych kolorów i brązowego można później wrócić za darmo. Zakupy i wybrany kolor zapisują się w portfelu. Kolory są kosmetyczne.

## CrazyGames i ekran główny

- Integracja CrazyGames zgłasza start, pauzę, wznowienie i koniec rozgrywki. „Jeszcze raz” zgłasza prośbę o reklamę między rundami. Brak reklamy lub błąd SDK pozwalają rozpocząć nową rundę. Zawalenie bloku uruchamia `happytime`. GitHub Pages działa samodzielnie. [Dokumentacja CrazyGames HTML5 SDK v3](https://docs.crazygames.com/sdk/intro/)
- Manifest i ikony dzika (192 × 192 oraz 512 × 512) pozwalają dodać grę do ekranu głównego w obsługiwanej przeglądarce. Uruchom grę przez HTTPS i wybierz „Dodaj do ekranu głównego” albo „Zainstaluj aplikację”. Gra pobiera silnik 3D z CDN.

## Ciężar klocków, nowe rośnięcie i finał z wieżowcem (Claude)
- Materiały mają masę (`mass`): cegła i metal lecą krócej i ciężej spadają, szkło i liście rozsypują się szerzej. Dzik kopie odłamek tylko raz na kontakt (`dkick`, przerwa 0,45 s), a prędkość odłamków ma limit, więc nic już nie „wystrzeliwuje”.
- Rozmiar zależy od `xp` (liczba rozwalonych klocków, auto w ruchu = 60), a nie od wyniku. Combo, misje i straszenie nabijają tylko wynik. Progi `TH=[0,300,900,1600,2900,4600]`, rośnięcie płynne bez skoków. W konsoli przy awansie jest log `[Rozwałka] poziom X po Y s` do wyważania.
- Wieżowiec (poziom 6, róg północno-zachodni, ok. 3800 klocków) przewraca się dopiero po podcięciu podstawy z dwóch stron (`toppleAt=0.55`). Kamera odjeżdża, wieża się przechyla, a duże bryły kruszą się stopniowo przy kontakcie z ziemią (`crumble`). Ostatnia misja: „FINAŁ: przewróć wieżowiec”.

## Minimapa, przybliżenie kamery i filmowy finał (Claude)
- Minimapa w lewym dolnym rogu (`updMini`, odświeżana co 0,12 s): budynki do rozwalenia (jasne), za duże na teraz (czerwone), zniszczone (wyblakłe), cel misji (pulsujący żółty), auta i strzałka gracza. Dotknięcie powiększa ją albo zmniejsza.
- Przycisk nad szarżą przełącza oddalenie kamery 1x / 2x / 3x (`ZOOMS`, zapis w localStorage).
- Przewracanie wieżowca to ujęcie filmowe: czarne pasy, kamera z boku linii upadku, zwolnione tempo (`cine`, `slowMotion`). Panel misji i strzałka chowają się na ten czas.

## Zakopane w głównej grze
- Po „Graj” wybierasz mapę: Miasteczko albo Zakopane (link z `#zakopane` od razu zaznacza Zakopane).
- Zakopane to układ mapy i mechaniki z wersji Claude (Krupówki, Gubałówka z kolejką, Wielka Krokiew ze skokiem dzika i rozbiegiem walącym się odcinkami, śnieg, Tatry, 10 misji) połączone z chatami góralskimi z wersji Codexa (`chata`).
- Pliki porównawcze `zakopane-claude.html` i `zakopane-codex.html` usunięto; są w historii repo.

## Efekt domina i kopce gruzu (Claude)
- `occ` to globalna mapa zajętych komórek (wszystkie obiekty). Spadające bryły (`updChunks`) sprawdzają, czy wchodzą w klocki innych obiektów, i miażdżą je (`domino`): pierwsze trafienie obiektu daje „DOMINO! +300” i combo, a trafiony obiekt może stracić podparcie i runąć dalej. Wieżowiec przesunięty na (-38,-27), żeby przewrócony na wschód trafiał w blok.
- Szybkie odłamki wybijają szyby i liście oraz, przy dużej prędkości, inne klocki; wolne odbijają się od ścian zamiast przez nie przenikać.
- Zatrzymane odłamki przechodzą do trwałej siatki gruzu (`rubble`, do 14 000 klocków) i podnoszą wysokość kopca (`hmap`), więc gruz się piętrzy i nie znika. Dzik rozkopuje kopce, a tornado podrywa gruz z powrotem w powietrze (`wakeRubble`).

## Twarde obiekty zamiast blokady i wolniejsze rośnięcie (Claude)
- Obiekt powyżej poziomu gracza nie jest już zablokowany, tylko twardy: każde staranowanie (co 0,28 s) zabiera klockom wytrzymałość `vhp` (dzik: 0,4, w szarży 0,95, podzielone przez różnicę poziomów^1,15). Klocki ciemnieją przy pękaniu i w końcu odpadają, więc mały dzik może podkopać blok, ale długo to trwa. Tornado kruszy twarde obiekty powoli. Auto w ruchu na poziomie 1 da się rozbić szarżą.
- Wolniejsze rośnięcie: progi `TH=[0,500,1500,2900,5000,8000]`, a klocki z zawaleń i kruszenia (`shatter`, `crumble`) dają tylko 0,4 xp, więc jeden zawalony budynek nie wystrzeliwuje już o dwa poziomy.

## Kampania i trzecia mapa „Nad morzem” (Claude)
- Kampania: każda mapa to rozdział (`MAPS`). Gwiazdki za rundę: ★ za 3 misje, ★★ za 6 misji, ★★★ za finał. Najlepszy wynik zapisuje się w `localStorage` (`rozwalka_kampania`). Kolejność kampanii: 1. Zakopane (od startu), 2. Nad morzem (2★ w Zakopanem), 3. Port Gdańsk (2★ nad morzem). Miasteczko to osobny tryb DEMOLKA. Adres z `?odblokuj` otwiera wszystkie mapy do testów.
- Nad morzem: plaża z parawanami, leżakami, parasolami i zamkami z piasku (nowy materiał piasek), budki z goframi, rybą i lodami, dwie wieże ratownika, molo na palach, statek Pirat, Grand Hotel, lunapark (karuzela, diabelski młyn) i finał: latarnia morska (`o.finale`, `toppleAt=0.55`). Dzik brodzi w morzu wolniej i chlapie, nad plażą latają mewy. 10 misji.
- Kołobrzeg ma szersze molo z otwartym wejściem od plaży i dwoma zadaszeniami na końcu. Statek Pirat ma dłuższy kadłub, nadbudówkę i dwa większe maszty. Oba obiekty pozostają celami misji na poziomie 4.
- Minimapa przeniesiona w prawy górny róg (pod panel misji), żeby nie przeszkadzała w sterowaniu kciukiem.

- Nad morzem dołożone budynki (ok. 6500 klocków więcej): 4 pensjonaty, 2 apartamentowce, smażalnia ryb, sklepy z pamiątkami, dmuchany zamek, bary plażowe, kosze plażowe i rowery wodne przy brzegu, żeby dało się dobić do 6. poziomu bez czekania na auta.

## Czas rundy
- Zakopane, morze i Port startują ze 100 s, ulepszenie Czas dodaje +5 s na poziom.
- Za misję +6 s (wcześniej +12 s). Po wykonaniu wszystkich misji runda kończy się sama po 4,5 s, a pozostały czas zamienia się na premię (+1% wyniku za każdą sekundę, maks. +60%, plus 500 zł/s; wcześniej 50 zł za sekundę (widać ją na ekranie końca rundy).

## Obrót kamery, okolice map, tornado do odblokowania (Claude)
- Kamera obraca się przyciskami ⟲ ⟳ (płynnie o 45°), przeciąganiem drugim palcem w trakcie jazdy albo klawiszami Q/E. Joystick i klawisze są liczone względem kamery (`camYaw`), a minimapa obraca się razem z widokiem.
- Okolice map (`decorRing`): niezniszczalne tło z domów i drzew za żywopłotem/granicą (Miasteczko: przedmieścia, Zakopane: las świerkowy i chaty, Nad morzem: miasteczko i las, morze na północy); drogi ciągną się dalej. Przy krawędzi gracz łagodnie zwalnia, a komunikat mówi, żeby wracał.
- Tornado dostępne jest od początku i ma własną kampanię.

## Mapa 4: Gdańsk (Claude)
- Klucz mapy dalej `port`. Odblokowanie: 2★ nad morzem. Zachód: Długi Targ (kamienice z przedprożami i pokojami, Ratusz, Fontanna Neptuna, stragany z bursztynem), Zielona Brama, Żuraw. Wschód: stocznia z finałem.
- Układ: `GD_OBJ` i `buildGdansk()`, teren `gdBuildLand()`, modele `GD_MAKE` (miasto po `o.gd`, stocznia po nazwie z `GD_YARD`). Klocki dźwigów, statku i zbiorników zostały stare, model leży na wierzchu.
- Fabuła (`gd`, `gdUpdate`, `gdPose`): w przelocie mewa kradnie trójząb. Misja „Mewa” wybiera dachy przez `gdPickRoof()` (tylko takie, które gracz może już zburzyć). Po zburzeniu fontanny Neptun schodzi na plac. Po upadku dźwigu `gdFilm()` oddaje trójząb i puszcza falę. Online: bez mewy, Neptun stoi z trójzębem.
- Woda: własny shader `gdSea()` (głębia, piana przy murze i kadłubach, odbicie drugiego brzegu, złota ścieżka); wspólna `waterPlane` jest tu ukryta. Przy najniższej jakości bez drobnych błysków.
- 11 misji. Boty: Dzik ok. 75-80 s, Tornado ok. 50-73 s.
- Wybuchy (tylko w porcie): obiekty z `o.explode={r,p,at}` wybuchają po zniszczeniu części (`at`). Wybuch (`explode`) kruszy klocki w promieniu przez `damageVoxel` (twarde obiekty słabiej: dzielone przez 1+0,6×różnica poziomów), odpycha gruz, odpala kolejne ładunki. Kolejne wybuchy w ciągu 1,6 s to łańcuch: popup „REAKCJA ŁAŃCUCHOWA xN!” i bonus 200×N. Rozbite auto w porcie też wybucha. Efekty z puli: kula ognia, dym, błysk światła. Klocki z wybuchów dają tylko 0,35 xp, żeby łańcuch nie wystrzeliwał dzika o kilka poziomów.

## Klimat świateł i sypiący się napis (Claude)

- Każda mapa ma własną porę dnia (`skyColors`): Zakopane to mroźny poranek z różowym niebem, morze to jasne popołudnie, Port Gdańsk to złota godzina z pomarańczowym słońcem, Miasteczko to ciepłe późne popołudnie. Słońce świeci pod kątem z kierunku `dir`, niebo ma tarczę słońca, a cienie mają chłodny odcień nieba.
- Cienie działają już od średniej jakości (mapa cieni 512 px), odłamki też rzucają cień.
- W menu z napisu ROZWAŁKA cały czas osypują się klocki, a co 3,2–6,4 s jedna litera lekko drży i odpada z niej większa garść. Efekt działa też przy włączonym ograniczeniu animacji w telefonie.

## Tryb DEMOLKA (Claude)

- Miasteczko nie jest już mapą kampanii, tylko trybem DEMOLKA (szeroki przycisk pod mapami, dostępny od startu): równe 70 s, bez misji, xp ×3,2, wynik to procent zniszczonych klocków. Gwiazdki: ★ za 35%, ★★ za 55%, ★★★ za 75%.
- Miasteczko jest większe: granica ±77 zamiast ±45, drogi, ruch aut i minimapa sięgają dalej (`decorRing` z `r:32`).
- Nowe obiekty na obrzeżach (`buildTownOuter`): stacja paliw z dystrybutorami, sklepem i zbiornikiem LPG, garaże, hurtownia, kamienice, stoiska z fajerwerkami, szkoła (blok), domy z butlami gazowymi, cysterna, wiejska gazownia i druga stodoła.
- Wybuchają: butle gazowe, dystrybutory, zbiornik LPG, fajerwerki, beczki, cysterna, gazownia i rozbite auta. Działa ten sam system reakcji łańcuchowych co w Porcie.
- W DEMOLCE wieżowiec wali się bez zwolnionego tempa i bez filmowej kamery.

## Materiały pękają po swojemu (Claude)

- Szkło pryska drobnymi, płaskimi odpryskami (część błyszczy), ma wysoki brzęk, a większość okruchów znika po upadku zamiast leżeć w kopcu.
- Drewno łamie się w podłużne drzazgi, które wirują i kładą się płasko, z suchym trzaskiem.
- Cegła i tynk osiadają: przy zawaleniu większej bryły wychodzi szeroka chmura pyłu i niski pomruk, a kopce gruzu z nich są wyższe (`SHAPE`, `shapeScale`, `toRubble`).
- Przy uderzeniu szkło daje niebieskobiałe błyski i wyraźniejszy brzęk, drewno jasne drzazgi, cegła gęstszy pył i niski łomot, a metal krótkie bursztynowe iskry. Efekty korzystają ze wspólnej puli pyłu i dotychczasowego limitu dźwięków.

## Czytelny HUD i „podróbka ray tracingu” (Claude)

- HUD: ciemny pas u góry, wynik i czas w plakietkach, misja jako pasek po lewej (bez zasłaniania środka), okrągły radar jak w GTA w prawym górnym rogu: wyśrodkowany na dziku, obraca się z kamerą, cel misji to żółta kropka (na krawędzi, gdy jest daleko). Czas na czerwono w ostatnich 10 s. Strzałka do celu nie wchodzi pod misję.
- Światło: przy budowie świata gra „puszcza promienie” z każdej odsłoniętej ściany klocka w niebo i przyciemnia miejsca, które widzą mało nieba (wnęki, parter pod daszkami, zaułki), a dół ścian łapie lekko kolor odbity od ziemi. Na najwyższej jakości dochodzi lekka korekta kolorów (kontrast i nasycenie).

## Mapa 4: Poznań nocą (Claude)

- „Koziołki się zacięły”: zegar na Ratuszu stanął na 11:59. Start na placu Wolności (jarmark: kramy z rogalami, piernikami, bombkami, zabawkami i herbatą, karuzela wenecka, lodowe rzeźby, zamarznięta fontanna, młyn), dalej ulica z torami i Stary Rynek (Ratusz, domki budnicze, kamienice, choinka miejska, szopka, pręgierz, studnia Bamberki).
- Odblokowanie: 2★ w Porcie Gdańsk. 10 misji, finał: Ratusz. Do ostatniej misji Ratusz jest nietykalny (`pozShield`), w trybie swobodnym i online nie.
- Koziołki (`poz.goats`): po biciu zegara zeskakują z wieży, biegną za graczem i lekko trykają. Uderzone lecą i miażdżą rzeczy do poziomu gracza+1. Liczy je ta sama funkcja co kule śniegowe w krainie (`rollStep`). W finale taranują Ratusz razem z graczem.
- Diabelski młyn: podcięty urywa się i toczy przez plac (`pozWheelStep`), zawsze tą samą drogą. Film nie zabiera czasu.
- Nocna bimba: tramwaj własnego projektu, da się go wykoleić. Wspólna logika z kolejką Wigilii (`trainStep`, `trainDerail`, trasa w `POZ_ROUTE`/`WIG_ROUTE`).
- Finał: pierwsze pęknięcie rusza wskazówkę, bije dwunasta, koziołki trykają się na gzymsie i Ratusz pada na rynek. Film jest zawsze, także gdy Ratusz sypie się kawałkami (`filmForce`, wspólne z Maszyną).
- Straż Miejska odpuszcza, gdy biegają koziołki, toczy się młyn i w finale (`pozCalm`).
- Dźwięk i muzyka: `pozSound`, `POZ_BANK`, `POZ_MUSIC`. Klip `ratusz` jest zgrany z filmem (tryki 1,5/2,25/3,2 s, przechył 3,2 s, uderzenie ok. 6,1 s od pierwszego pęknięcia).
- Online: ten sam układ dla obu graczy, bez koziołków, bimba jeździ jako dekoracja.
- Układ jest w tabeli `POZ_OBJ` (środki obrysów, bez losowania). Kontrola układu i mechaniki: `node tools/poznan.mjs`, z `-v` tabela i plan mapy.
- Gra świateł: materiał `LIGHT` świeci, a po rozwaleniu gaśnie. Pula 6 prawdziwych świateł punktowych (`nightPool`) co 0,2 s przypina się do najbliższych źródeł (`nightSrc`). Plamy światła na bruku to jedna warstwa (`setupPozPools`).

## Nowy model dzika (Claude)

- Dzik zbudowany z małych klocków według arkusza z ChatGPT (`voxMesh`, paleta `BC`): tułów z garbem, postrzępiona grzywa, ogon z kitką, duży łeb z różowym ryjem, kłami, czerwonymi oczami i brwiami, nogi z kopytami. Każda część (tułów, łeb, 4 nogi) to jedna siatka, więc animacja Codexa (`boarPose`, `boarBody`, `boarHead`, `legs`) działa bez zmian.
- Komiksowa czcionka Bangers: napisy nad wybuchami i zawaleniami („WALI SIĘ!”, reakcje łańcuchowe, +zł), licznik combo i duże komunikaty na środku ekranu.

## Woda, ledy w Poznaniu, kamera 3x (Claude)

- Woda (morze i port): odłamek, który wpada do wody, tonie i wyrzuca w górę białe i niebieskie „piksele wody” (`splash`, materiał `WATER`). Duża bryła walnięta do wody robi wielki wytrysk. Dzik brodzący w wodzie jest w niej zanurzony do połowy nóg i rozbryzguje wodę przy biegu i szarży (`wading`, na molo i pokładach nie tonie).
- Poznań: dwa razy więcej ledów (girlandy na kramach, cały diabelski młyn w lampkach, sople ledowe na kamienicach, bramy świetlne nad ulicą, świetlne renifery, gęstsze lampki na choince) i prezenty (pod choinką, przy szopce, przy diabelskim młynie i karuzeli; część wybucha jak niespodzianka). Nowa misja: rozwal 5 prezentów.
- Domyślnie kamera jest oddalona na 3x (nowy klucz zapisu `rozwalka_zoom3`).
- Zakopane: około 35 dodatkowych świerków w małych zagajnikach na wolnych placach (poza drogą, Krupówkami i skocznią).
- HUD: wynik zawsze w jednej linii (przy dużych kwotach mniejsza czcionka), licznik combo unosi się na środku i nie przesuwa reszty HUD-u. Przyciski w grze (szarża, zoom, obrót, pauza) są o około 20% mniejsze.

## Pościg (Claude)

- Od poziomu 3 gonią cię służby (`chasers`, `CHASE_LOOK`): w Zakopanem TOPR, nad morzem WOPR, w porcie straż pożarna, w Poznaniu straż miejska, w DEMOLCE policja. 2 pojazdy, od poziomu 4 trzeci. Migające koguty, na radarze czerwono-niebieskie kropki, w wodzie rozbryzgi.
- Poziom 3–4: dotknięcie spowalnia cię o połowę na 2 s i zeruje combo. Trzecie złapanie: dzik rozsypuje się na klocki, które po chwili wracają jak przewinięty film i składają go z powrotem (`scatterBoar`, ok. 2,3 s), potem 2 s nietykalności z miganiem.
- Poziom 3–4: szarża w pojazd odrzuca go i ogłusza na 3 s (+150 zł, sypią się szyby), więc masz czas uciec.
- Poziom 5: rozwalasz ich samym dotknięciem (+1000 zł, po 8 s przyjeżdża następny). Poziom 6: uciekają z mapy. Tornado wciąga ich zawsze.
- Mniejsze napisy: wyskakujące kwoty i „WALI SIĘ!” (17–26 px), combo 24 px, komunikat 21 px pod misją i radarem, krótsze teksty (np. „Twarde! Użyj szarży”).
- Mniejszy radar (86 px, po dotknięciu 170 px) i mniejszy panel misji.

## Online: pojedynek na żywo (Claude)

- Kafelek „ONLINE” na ekranie wyboru map → pokój z 4-literowym kodem (albo link `?pokoj=KOD`). Dwóch graczy gra DEMOLKĘ w tym samym Miasteczku (świat generowany z tego samego ziarna), 60 s. Widzisz niebieskiego dzika przeciwnika z nickiem i wynikiem, na radarze niebieską kropkę, a to, co on rozwala, rozpada się też u ciebie (bez punktów dla ciebie). Na końcu: WYGRANA / PRZEGRANA z oboma wynikami.
- Synchronizacja (`NET`): pozycja i wynik 10× na sekundę, rozwalone klocki paczkami (`rooms/KOD/br/uid`). Zawalenia i wybuchy liczą się lokalnie z tych samych uderzeń.
- Firebase: wklej konfigurację do `FIREBASE_CONFIG` w `index.html`, włącz logowanie anonimowe i Realtime Database z regułami:
  `{"rules":{"rooms":{"$code":{".read":"auth != null",".write":"auth != null"}}}}`
- Test bez Firebase: `?lokalnie` (dwie karty w tej samej przeglądarce łączą się przez BroadcastChannel).
- DEMOLKA: trzecia obręcz Miasteczka (68–77): fabryka z magazynami i dwoma kominami do przewrócenia, cysterna i beczki, 4 bloki, rząd kamienic, domy z butlami i druga stacja paliw. Czas rundy 70 s.

## Rekordy na mapach i top online (Claude)

- „Rekordy” → „Na mapach”: twój najlepszy wynik na każdej mapie (lokalnie, `rozwalka_mapy`) i obok top online z nickiem (Firebase `top/{mapa}`, zapis transakcją tylko gdy wynik jest wyższy). Nick do tabeli ustawiasz w Rekordach (ten sam co w pojedynku).
- Ekran końca rundy: „Rekord mapy” i linijka z topem online albo „NOWY TOP ONLINE na tej mapie!”.
- Reguły bazy muszą mieć gałąź `top` (patrz niżej w rozmowie / README).

## Pęknięcia przed zawaleniem i muzyka (Claude)

- Duża konstrukcja (ponad 150 klocków), która ma się przewrócić, najpierw przez ok. 1,3 s pęka: ciemne rysy biegną od podstawy w górę, odpadają kawałki tynku, unosi się pył, trzeszczy i drży kamera (`startCrack`, `updCracks`). Potem obiekt jest sprawdzany ponownie i dopiero wtedy się wali, więc można uciec albo jeszcze go dobić.
- Muzyka generowana na żywo (WebAudio, bez plików): osobny motyw dla każdej mapy (Zakopane góralskie moll, morze pogodne dur, port ostry, Poznań świąteczny z dzwonkami, DEMOLKA szybka punkowa). W pościgu tempo rośnie o 12% i dochodzi werbel. Przełącznik „Muzyka” w ustawieniach.
- Głośność: muzyka 0,5, efekty przez wspólną szynę sfxBus na 0,45 (muzyka wyraźnie głośniej niż efekty).
- Ekran końca rundy zwarty: mniejsze nagłówki i kafelki, krótsze teksty (premia, gwiazdki, top online w jednej linijce), wszystko mieści się na ekranie telefonu bez przewijania.

## Mapa 5: Kraków (Claude)

- „Smok jest głodny”: złota godzina na Rynku (Sukiennice, Kościół Mariacki, Wieża ratuszowa, Barbakan, Brama Floriańska), niżej Planty i ulica, na południu Wawel, Smocza Jama, warsztat szewca Skuby i Wisła. Start na Rynku między stoiskami.
- Odblokowanie: 2★ w Poznaniu. 10 misji, finał: nakarm Smoka 3 baranami. Kościół Mariacki to premia od poz. 6, nie misja.
- Barany z siarką (`krk.rams`): wypchane, lecą po uderzeniu i miażdżą rzeczy do poziomu gracza+1 (`rollStep`, wspólne z kulami śniegowymi i koziołkami). Tornado wciąga barana i wystrzeliwuje. Przy karmieniu lecą prosto do paszczy (szerokie wspomaganie, po pudle z każdej strony).
- Bez prześwitu przez budynki (Kraków i Poznań): gdy gracz jest za wysokim domem, kamera unosi się nad niego (`roofLift`), a zostaje znacznik kółka.
- Smok (`krk.dragon`): od misji 4 co ok. 25 s hejnał i lot nad Rynkiem: dwa razy zieje ogniem (krąg na ziemi 1,3 s wcześniej), porywa obwarzanka i wraca. Do misji „Otwórz Smoczą Jamę” Jama jest nietykalna (`krkShield`).
- Wisła: dno to optyczna miska (`krkBed`), a po każdym karmieniu lustro opada (`KRK_RIVER.levels`). Fizyka mapy zostaje płaska.
- Finał: przekłuty smok lata jak balon po całym Krakowie (`KRK_POP`, zgrane z klipem `balon`), zwala basztę, wpada w błoto i zostaje mały. Film jest zawsze.
- Dorożki (`krk.carts`): koń odbiega cały i zdrowy, pusty powóz się toczy. Od misji 9 niebo przechodzi w czerwony zmierzch (`krkSky`).
- Policja odpuszcza, gdy lata smok i w finale (`krkCalm`). Online: ten sam układ, bez smoka, baranów i dorożek.
- Układ jest w tabeli `KRK_OBJ`. Kontrola układu i mechaniki: `node tools/krakow.mjs`, z `-v` tabela i plan mapy.
- Wynik pojedynku online: duży baner na górze ekranu końca (zielony WYGRAŁEŚ! / czerwony PRZEGRAŁEŚ / REMIS) z oboma wynikami i nickiem zwycięzcy; liczony z wyniku zamrożonego w chwili końca rundy; nick przeciwnika nad jego dzikiem znika po końcu.
- Top 5 online na każdą mapę (Firebase `scores/{mapa}/{id}`: wynik, nick, czas; zapis tylko gdy wynik wchodzi do piątki, odczyt `orderByChild('score').limitToLast(5)`). W Rekordach zakładki map, lista 1–5 z podświetleniem twoich wyników i „Twój rekord”. Ekran końca: „NOWY TOP 1 ONLINE!” albo „Jesteś N. w top 5 online!”.
- Przy pierwszym uruchomieniu gra pyta „Jak nazywa się twój dzik?” (nick, min. 2 znaki), potem zmiana w Rekordach.
- Rundy Tornadem trafiają do osobnego rekordu mapy i osobnej tabeli top 5.
- Mapa nad morzem nazywa się teraz Kołobrzeg. Latarnia jest szersza i wyższa (promień 6, 74 klocki wysokości, biało-czerwone pasy, galeria) i stoi na ceglanym forcie.
- Wybór mapy: kampania u góry, pod paskiem „Inne tryby” wyraźne kafle DEMOLKA (czerwony, 70 s · bez misji) i ONLINE (niebieski).
- Samoaktualizacja: przy starcie gra pobiera świeży index.html (no-store); jeśli jego BUILD różni się od wczytanego, przeładowuje się z ?v=BUILD (omija 10-minutową pamięć podręczną GitHub Pages). BUILD podbijany przy każdym wydaniu.
- Kafle DEMOLKA i ONLINE w stylu kamiennych przycisków kampanii, ale zabarwione (pomarańczowo-czerwony i niebieski), pod paskiem „Inne tryby”.
- Samouczek przed pierwszą grą (4 plansze): małe rzeczy → rośniesz, potem duże budynki szybciej, szarża, pościg (szarżą ogłuszysz). Pokazuje się raz (`rozwalka_tut`), można pominąć.

## Warszawa – finał kampanii (rozdział 6)
- Odblokowanie: 2★ w Krakowie. Wieczór w neonach (światła nocne jak w Poznaniu, bez śniegu).
- Centrum z Pałacem Kultury i Nauki (finał, przewraca się po podcięciu ~55%), wieżowce, neony, Kioski Ruchu, wejścia do metra z czerwonym „M”.
- Stare Miasto: Zamek Królewski z wieżą zegarową, Kolumna Zygmunta (przewracalna), Syrenka.
- Okęcie: pas startowy, terminal, wieża kontroli lotów, 2 samoloty (wybuchowe), cysterna, wózki bagażowe.
- Stadion Narodowy (biało-czerwony, poziom 5).
- Metro: pociąg przejeżdża torem przez miasto i taranuje wszystko (bez punktów dla gracza), odpycha dzika; szarżą od poz. 3 (albo od poz. 5 samym dzikiem) rozwalasz go za +2000 i wraca po 14 s.
- 12 misji, ostatnia: przewróć Pałac Kultury. Mapa jest też dostępna w Tornado.
- Warszawa, średnie cele (poz. 2–3): wiaty przystankowe, budki z zapiekankami, stacje Veturilo, słupy ogłoszeniowe, tramwaj, autobus (wybucha). Dwie nowe misje: budki z zapiekankami i tramwaj (14 misji).
- Stadion Narodowy wali się sektorami trybun (18 sektorów): osuwa się tylko ta część, która straciła podparcie, reszta stoi. Murawa jest teraz na ziemi, nie z klocków.
- Rozwalone metro rozsypuje się na klocki w kształcie wagonów (z małym wybuchem), zamiast znikać.
- Kamera: nowy poziom oddalenia 4x (domyślny przy starcie), mgła odsunięta dużo dalej na wszystkich mapach.
- Wybór mapy mieści się na jednym ekranie (mapy po 3 w rzędzie, Demolka i Online obok siebie). Dzik/Tornado się tylko zaznacza, gra rusza dużym przyciskiem START (z podpisem postać · mapa).
- Finał Warszawy: po Pałacu Kultury ostatnia misja BOSS (+30 s). Czołg jedzie przez miasto, miażdży klocki i strzela pociskami (czerwony krąg = miejsce wybuchu); trzeba go trafić szarżą 3 razy. Dwa policyjne śmigłowce krążą nad dzikiem i co kilka sekund nurkują nisko: jedna szarża w nurkującego = zestrzelony. Wygrana kończy kampanię.
- Historia: intro przed pierwszą grą w Zakopanem (dzik rusza w Polskę po Napój Mocy) i outro po pokonaniu bossa. Obrazki: ui/intro.png i ui/outro.png (jeśli ich nie ma, karta pokazuje sam tekst).
- Demolka: wybór mapy Miasteczko (70 s) albo Demolka XL (1,5× większe miasto, 120 s, osobne rekordy i top 5 „mega”).
- Przechodnie są różni: dzieci i dorośli, różna tusza, kolory skóry i ubrań, fryzury, czapki, kaszkiety, czapki zimowe, kapelusze górali, plecaki, torby, szaliki; stroje zależą od mapy (zima, plaża, miasto, port). Chodząc, przebierają nogami.
- Potrącanie przechodniów: dzik w szarży (albo od poziomu 5 samym biegiem) wybija przechodnia w powietrze — fikołek, leży chwilę, wstaje i ucieka (+25, combo). Co czwarty rozsypuje się na klocki w kolorach ubrania i po 3 s składa się gdzie indziej (+50). Bez krwi, kreskówkowo.

## Rozdział II · Egipt

Egipt otwiera się po zdobyciu trzech gwiazdek w Warszawie. Mapa jest zrobiona od nowa (teren ±48): na południu bazar, na wschodzie Nil z felukami, pośrodku droga karawan, na północy Giza. Układ, nazwy, poziomy i rozmiary trzyma tablica `EZ_OBJ`, klocki i modele zestawy `EB_KIT` (bazar) i `EG_KIT` (Giza), ziemię i wodę `ezGround()` i `ezNile()`.

Pomysł: w Wielkiej Piramidzie od 4500 lat chrapie Złoty Dzik (`ezs`, `ezUpdate()`). Uderzonemu Sfinksowi odpada nos, który można kopać. Wielbłądy uciekają z zagród całe i zdrowe. Po zbiciu 10% klocków piramida pęka w filmie i odsłania skarbiec. Trzy stuknięcia budzą śpiocha: kicha burzą piaskową i zasypia z powrotem. W trybie swobodnym i online piramida pęka, ale dzika nie da się obudzić. Test: `node tools/egipt.mjs` (nakładanie się obiektów, dojścia, misje).

## Garaż 3D, globus i animacje menu

Garaż pokazuje rzeczywisty model dzika z gry na obrotowej podstawie. Można go obracać przeciągnięciem lub przyciskami Przód/Bok/Tył i sprawdzać kolory przed zakupem. Podgląd ma niezależne kolory, więc przymierzanie niczego nie kupuje ani nie zmienia w grze. W razie braku pomocniczego renderera dostępny jest statyczny podgląd.

W Mapach kampanii i Trybie swobodnym obracamy globus i wybieramy Polskę lub Egipt, również przez punkty na planecie. Każdy kraj pokazuje własne mapy. Warunek odblokowania Egiptu pozostaje taki sam. Globus i garaż współdzielą jeden pomocniczy renderer, który rysuje tylko na żądanie. Menu przechodzi między ekranami krótką animacją rozsypujących się kafelków, wyłączoną przy niskiej jakości i ograniczonym ruchu.

## Osobna kampania Tornada

Tornado osiąga maksymalnie poziom 2 po zdobyciu 3000 XP, z ograniczonym rozmiarem 1,8. Drugi poziom ma siłę niszczenia odpowiadającą poziomowi 4 dzika. Aktywny wir pomaga kruszyć najtwardsze konstrukcje, aby nadal można było ukończyć finały. Dzik i Tornado mają własne gwiazdki, odblokowania i rekordy na każdej mapie. Przełącznik postaci znajduje się na ekranie głównym oraz na globusie, a osobne top 5 w Rekordach. Stare lokalne dane i ścieżki online dzika pozostają; Tornado zapisuje gwiazdki w `rozwalka_kampania_tornado`, rekordy map w `rozwalka_mapy_tornado`, a wyniki online w `scores/tornado_<mapa>`.

## Rozdział II · Francja (Paryż)

Paryż jest drugim etapem światowej kampanii, odblokowanym po 2★ w Egipcie osobno dla dzika i tornada. Dziesięć misji prowadzi od francuskiego targu (bagietki, croissanty, stoliki bistro), przez kawiarnie, fontannę, Łuk Triumfalny i szklaną piramidę Luwru, po sam Luwr oraz Wieżę Eiffla. Każda z czterech nóg wieży ma osobną grupę klocków fundamentowych. Podcięcie co najmniej 70% podstawy zaznacza daną nogę jako zniszczoną. Wieża przewraca się dopiero po podcięciu wszystkich czterech podpór, z istniejącą kamerą filmową i rozpadem bryły. Radar i strzałka wskazują kolejną nogę. Paryż ma osobny wybór kraju na globusie, minimapę, motyw muzyczny i rekordy.
## Neony na poznańskim jarmarku

Co piąte dwa kramy mają kolorowe szyldy z nazwą towaru. Uszkodzona część neonu mruga i gaśnie, a odpowiadające jej światło przygasa. Przy ograniczonym ruchu segment gaśnie od razu.

### Oświetlenie nocne Poznania

Chłodne światło nieba i cieplejsze latarnie oraz koksowniki wydobywają kolor ulic. Na średniej i wysokiej jakości szyldy oświetlają bruk, kramy i postać kolorowymi światłami punktowymi Three.js. Ich moc podąża za stanem segmentów neonu. Światła wybierają się z dotychczasowej puli sześciu i dostają zasięg dopasowany do źródła.

### Pikselowy śnieg

Śnieg w Zakopanem i na zaspach Poznania ma pikselową fakturę, wyraźniejsze odciski racic i drobne kwadratowe drobiny. Dzik wyrzuca śnieg podczas biegu, a tornado podrywa go na średniej i wysokiej jakości. Ślad i cząsteczki korzystają z istniejących pul.
## Trawa w grze
Na trawnikach widać łaty darni, krótkie źdźbła i drobne kwiaty. Na średniej i wysokiej jakości przestrzenne kępki falują na wietrze, uginają się pod dzikiem i odchylają po łuku obok tornada. Na murawie stadionu trawa jest krótsza. Przy ograniczonym ruchu kępki pozostają nieruchome. Niska jakość zachowuje płaskie podłoże. Animację liczy GPU, a kępki całej mapy są rysowane jedną siatką instancjonowaną.
## Faktury budynków i oświetlenie
Na średniej i wysokiej jakości jedna tekstura atlasowa daje cegłom spoiny, drewnu słoje i deski, metalowi drobne żłobienia, tynkowi porowatość, a szybom pikselowe refleksy. Kolory obiektów nadal pochodzą z voxelowych materiałów. Atlas i typ materiału trafiają do istniejącej siatki instancjonowanej. Na niskiej jakości shader nie próbkuje atlasu.
W świetle dziennym poprawiono balans ciepłego słońca i chłodnego nieba. Obszar mapy cieni dopasowuje się do odległości kamery: z bliska cienie mają większą gęstość pikseli, a z daleka obejmują większą część miasta.
## HUD i kamera
Pasek doświadczenia ma jednolite złote wypełnienie, plakietkę bieżącego poziomu, procent do kolejnego poziomu i oznaczenie MAX na poziomie 6. Przyciski obrotu i przybliżenia są w jednym rzędzie pod minimapą, oddzielone od szarży. Przesuwają się wraz z powiększaniem minimapy.
## Dynamiczna pogoda
W Zakopanem nadciąga zamieć, a w Egipcie burza piaskowa. Przez kilka sekund wiatr narasta, na chwilę ogranicza widoczność i zmienia kolor nieba oraz jasność słońca, a potem słabnie. Fale powtarzają się w trakcie rundy, również w trybie swobodnym. Pogoda korzysta z jednej puli pikselowych cząstek animowanych przez GPU. Liczba punktów zależy od jakości (320–1600), przy ograniczonym ruchu zostaje tylko efekt atmosfery. Pauza zatrzymuje czas pogody, a kolejna runda zaczyna się od czystego nieba.

Komunikaty awansu dzika w Egipcie i Paryżu informują o obiektach dostępnych na danym poziomie, zgodnie z lokalnymi misjami.

Podglądy globusa i garażu czyszczą przezroczyste płótno przy każdej klatce. Obrót globusa wzbudza fale na oceanach i wyrzuca małe krople, które opadają poza powierzchnią planety. Efekt wygasa po zakończeniu ruchu i szanuje ustawienie ograniczonego ruchu.

### Większy Egipt i Paryż
- Obszar gry na obu mapach: 124 × 124 jednostki zamiast 96 × 96, z dopasowanymi granicami, minimapą, trasą po rundzie, ruchem samochodów i 48 przechodniami. Nowe boczne dzielnice, domy z gliny, oaza, wielbłądy, kawiarnie, kamienice i parki.
- Wielka Piramida ma połączone schodkowe warstwy; po utracie podparcia fragmenty osuwają się sektorami i kruszą. Dziesięć misji kończy się zniszczeniem dwukrotnie większego Złotego Dzika, stojącego na placu obok piramidy. Dziewiąta misja dotyczy samej piramidy.
- Wieża Eiffla jest dwukrotnie wyższa i szersza (66 jednostek wysokości), przewraca się po podcięciu trzech dowolnych podpór i ma szersze ujęcie filmowe.
- Globus: osobna powierzchnia oceanu zmienia kształt podczas obrotu, ma połysk, bezwładność i tłumienie fal; rozciągnięte krople przypominają ciecz. Nadal ograniczona pula 48 kropli i obsługa ograniczonego ruchu.

### Czytelniejsze menu
Menu główne ma jeden wybór postaci, duży przycisk kampanii, wejście do map oraz podmenu „Inne tryby” (Demolka, swobodny, online). Garaż, rekordy i ustawienia znajdują się w dolnym rzędzie. Globus prowadzi bezpośrednio do dwóch regionów: Polska lub Świat. Świat pokazuje wszystkie zagraniczne mapy w jednym miejscu, również zablokowane; gwiazdki i warunki odblokowania są widoczne na większych kartach. Po wybraniu mapy dolny panel pokazuje jej rekord i liczbę misji oraz przycisk „Graj”. Wybór postaci i postęp kampanii pozostają zapisane osobno, bez zmian zasad gry.

Menu w motywie Demolki: wszystkie nowe ekrany nawigacyjne (regiony, pocztówki, inne tryby) oraz menu główne korzystają z istniejących grafik betonowych paneli i płyt z pasami ostrzegawczymi. Zachowane zostały układ, czytelność nazw, kontrast tekstu, blokady i przewijanie kart na małych ekranach.

Wykończenie menu: napisy są wyśrodkowane niezależnie od ikon, betonowe płyty mają stonowane grafitowe, brązowe i stalowe odcienie. Rekordy mają zwarty układ, bezpośredni wybór mapy z 11 kafelków oraz niezależnie przewijaną treść ze stale widocznym przyciskiem powrotu. Zapis rekordów i ranking online nie zmieniły się.

### Różne układy Egiptu i Paryża
- Egipt rozpoczyna się w glinianej osadzie na południowym zachodzie. Nieregularny szlak karawany prowadzi przez pojedyncze kramy do oazy na wschodzie oraz dalej do Sfinksa, piramidy i Złotego Dzika na osobnym placu na północnym wschodzie.
- Paryż zaczyna się przy Sekwanie na północnym wschodzie. Długi bulwar, kamienice i kawiarnie zastępują kratę straganów, a Wieża Eiffla stoi w zielonym parku na południowym zachodzie. Ruch samochodów, przechodnie i minimapy dopasowano do nowych tras.
- Mniej łatwych celów w pobliżu startu, więcej rozłożonych na dalszych odcinkach. Progi EXP, mnożniki wzrostu, 10 misji oraz mechanika finałów bez zmian.

## Kamera dzika i odczucia uderzeń

Dzik zaczyna w trybie **Auto**. Kamera pokazuje go z bliska, rozszerza kadr wraz z rozpędem i poziomem, a podczas szarży obniża kąt i pokazuje więcej drogi przed dzikiem. Przycisk między strzałkami przełącza kolejno Auto, 1×, 2×, 3× i 4×. Gra zapamiętuje wybór dzika osobno od Tornada.

Siła impulsu zależy od prędkości przed zderzeniem i materiału. Drewno daje lżejszy efekt niż mur i metal. Mocne trafienie dodaje krótki bas i wibrację zgodnie z ustawieniami. Zbliżenie trwa 0,28 s i działa tylko w Auto, poza skokami i ujęciami filmowymi. Systemowe ograniczenie ruchu wyłącza efekty kamery związane z prędkością i uderzeniami.

## HUD rozwałki
Zniszczenia w odstępach do 1,05 s tworzą jedną sumę pod paskiem EXP. Licznik przy kwocie oznacza liczbę obiektów w serii. Combo zmienia kolor przy ×10, ×25, ×50 i ×100. Pasek EXP ma 7 px i płynne wypełnienie.

Przycisk aparatu pod minimapą rozwija obrót i zoom. Panel zamyka się po czterech sekundach bezczynności. Niebieskie piktogramy oznaczają charakterystyczne obiekty w pobliżu, złoty punkt nadal wskazuje cel misji.

## Zniszczenia i wnętrza
Wybrane budynki z pustym środkiem mają wyposażone partery. Po przebiciu ściany widać meble, a w sklepach regały i ladę. Wyposażenie rozpada się po wtargnięciu gracza lub zniszczeniu budynku. To dekoracje w jednej siatce instancjonowanej, bez kolizji, punktów i EXP.

Duża bryła przy pierwszym uderzeniu w ziemię wzbudza rozchodzący się pierścień pyłu. Efekt wykorzystuje pulę cząstek i skaluje się z jakością grafiki. W wodzie i przy ograniczeniu ruchu dodatkowa fala jest wyłączona.

## Żywe ulice
W Poznaniu i Warszawie reflektory rozświetlają jezdnię. Hamujące samochody zapalają światła stopu. Miękkie cienie podkreślają kontakt obiektów z podłożem. Ptaki rozkładają skrzydła, a biegnący dzik i tornado podrywają liście i papierki.

Na niskiej jakości znikają snopy światła, drobiny i dodatkowe cienie pieszych oraz zabudowy. Przy systemowym ograniczeniu ruchu drobiny i skrzydła pozostają nieruchome.

## Ewolucja dzika
Warchlak ma krótsze kły i niższą grzywę. Poziom 2 przywraca klasyczny model z garażu. Od poziomu 3 rosną kły i barki, na 4 podnosi się grzywa, na 5 poszerza się kark i rozjaśniają się oczy, a na 6 zmieniają się tylko kły – są większe i zakrzywiają się do środka. Zmienia się geometria głowy i tułowia, z zachowaniem wybranego umaszczenia, animacji i zasad zdobywania EXP.

## Japonia – Tokio
W sekcji Świat zdobądź dwie gwiazdki w Paryżu, aby otworzyć Tokio dla wybranej postaci. Mapa ma dziesięć misji, osobny rekord, znacznik na globusie i nocne oświetlenie.

Od alei lampionów biegnij w stronę torów. Za przejazdem metra jest Shibuya z ukośnymi przejściami. Różowy szyld MANGA wskazuje regały z komiksami, błękitny GAME prowadzi do automatów. Dalej czekają bramy torii, wieżowce, czteropiętrowa pagoda i wielki robot. Uderzaj w nogi robota, żeby stracił równowagę.

## Bonus – Akademia Zaćmienia
Wybierz **Inne tryby → Demolka → Bonus · Akademia** (150 sekund) lub **Tryb swobodny → Akademia Zaćmienia** (bez zegara). Oba wejścia są dostępne od początku, poza kampanią. Wyniki rund na czas mają osobny kafelek „Akademia”.

Pięć wysp łączą mosty i cztery pary kolorowych portali. Na południu rozbijaj księgi i kryształy. Na zachodzie jest archiwum, na wschodzie obserwatoria, a na północy Iglica Zaćmienia. Poza wyspami i mostami ruch zwalnia do 42% prędkości, chyba że trwa szarża lub wir. Co 8 sekund czarodziej wyznacza złoty krąg. Wejście do niego odnawia umiejętność i pozwala utrzymać aktywne combo przez co najmniej 5 sekund od zebrania.

Lokalny mnożnik EXP to 1,25. Zdobyte doświadczenie przechodzi na pasek w tempie do 74 EXP na sekundę czasu rundy. Niewykorzystana pula nie przechodzi między rundami. Dzik ma sześć poziomów, tornado dwa. Na wyspach nie ma ruchu ulicznego ani pościgu.
- Pierwsze 30 sekund: zamiast 4 kart instrukcji nowy gracz od razu gra, a trener w grze prowadzi go krok po kroku: przeciągnij palcem → wbiegnij w czerwone butle z gazem postawione tuż przed dzikiem (reakcja łańcuchowa) → dotknij pulsującej SZARŻY → rośnij na małych rzeczach; przy poziomie 3 jedna podpowiedź o pościgu. Pokazuje się tylko raz (rozwalka_coach).
- Tornado: koniec Wiru wyrzuca cały krążący gruz na boki jak wybuch (fala uderzeniowa, „WYRZUT!”), szum wiatru narasta z prędkością i przy Wirze.
- Licznik FPS do testów na telefonie: dopisz do adresu `?fps` (FPS, najgorsza klatka w ms, liczba klocków).
- Tornado: twarz zawsze zwrócona do kamery (skręca w stronę ruchu najwyżej o ~30°) i większa; mina zależy od gry (mruganie w losowych odstępach, chrupanie przy wciąganiu, uśmiech przy combo ≥8, kręcące się oczy po złapaniu, wzrok w stronę skrętu); miękka mgła wewnątrz leja; Wir bez wybuchu (podmuch i wyrzut gruzu); limit wciągniętych klocków rośnie: 44 normalnie / 72 przy Wirze na poziomie 1, ×1,6 na poziomie 2.
- Dzik, nowe efekty: szarża ma żar pod racicami, smugi pędu za dzikiem i parsknięcie gorącą parą na starcie; twarde uderzenie w szarży daje gwiazdki i komiksowe „BACH!/ŁUP!/TRACH!”; awans to złota fala na ziemi i iskry; na postoju dzik co kilka sekund parska (w Zakopanem i Poznaniu widać parę). Tornado: więcej krążącego gruzu (72 / 120 przy Wirze).
- Chiny: 15 misji jak na innych mapach (lampiony, stragany, fajerwerki, riksze, gongi, bambus, snopy ryżu, domy herbaciane, armia z terakoty, pawilony, brama paifang, strażnice, Wielki Mur, Świątynia smoka, finał: tama i powódź). Nowe obiekty: riksze, gongi, skrzynie fajerwerków, 12 wojowników z terakoty i brama paifang przed tamą. Gwiazdki: 5 misji / 10 misji / finał.
- Nowy Jork (USA, Rozdział II, odblokowanie: Chiny 2★): Times Square z bilbordami i wieżami LED, teatr na Broadwayu, metro, taksówki, food trucki (wybuchowe), hydranty, wózki z hot dogami, kamienice z cegły, wieże ciśnień, Central Park z dorożkami, wieżowce, Chrysler Building i finał: Empire State Building. 14 misji, NYPD w pościgu, pinezka na globusie.
- Nowy Jork, więcej detali (~87 tys. klocków): biurowce w każdym kwartale (okna, gzymsy, klimatyzatory, drewniane wieże ciśnień na dachach), delikatesy z markizami i świecącym szyldem, schody pożarowe na kamienicach, sygnalizatory na skrzyżowaniach, niebieskie skrzynki pocztowe, pomarańczowo-białe kominy parowe, ławki i fontanna w Central Parku, czerwone schody na Times Square.

## Poprawki statyki i celu (Claude)
- Duplikaty: dwa klocki jednego obiektu w tej samej komórce są przy budowie świata scalane (zostaje późniejszy detal). Wcześniej niewidoczny dubel wisiał i odpadał przy pierwszym trafieniu (latarnia morska, karuzele, kramy z daktylami, stoiska z croissantami, riksze, fajerwerki, fontanna).
- Palmy w Egipcie, leżaki i konie na karuzeli są połączone ścianami, a nie po skosie. Lampki karuzeli weneckiej nie wiszą poza daszkiem.
- Samoloty na Okęciu mają koła główne połączone ze skrzydłami i koło ogonowe, więc nie przewracają się od pierwszego dotknięcia.
- Trybuny w Akademii: wieża z flagą nie przewraca się od pierwszego trafienia (`toppleAt=0.2`).
- Stadion Narodowy: strzałka i radar wskazują najbliższy stojący kawałek trybun zamiast murawy.

## Większy wycieczkowiec i neony w Tokio (Claude)
- M/S Laguna jest 1,5× dłuższy i szerszy (`LK`). Kadłub, baseny, lądowisko, minimapa, granice ruchu, kołysanie gruzu, przelot na starcie i film z tonięciem rosną razem ze statkiem. Obiekty mają ten sam rozmiar, a ich rozstaw jest większy.
- Więcej celów: trzeci rząd leżaków (30), szalupy wzdłuż całej burty (14), drugi rząd stołów w kasynie (16). Misje wymagają więcej: 12 leżaków, 8 parasoli, 5 barów, 6 szalup, 8 stołów, 8 stolików.
- Balans: wolniejsze rośnięcie na statku (wcześniej najszybsze ze wszystkich map) i 140 s na start zamiast 160 s.
- Tokio: neony, szyldy MANGA/GAME, okna wieżowców, automaty, lampiony i pagoda świecą ruchomymi kolorami (`animateTokyoNeons`). Kolory biegną po szyldach, napisy zapalają się litera po literze, po wieżowcach jedzie fala jasnych pięter, a stare świetlówki czasem się zająkną. Przy ograniczonym ruchu kolory stoją.
- Procent zniszczenia mapy: w trakcie gry plakietka pod radarem (wypełnia się na złoto, `updMapPct` razem z radarem co 0,12 s), a na ekranie końca rundy duży napis „X% mapy zniszczone” z paskiem i znacznikami premii 25/50/75/95%.
- Wygląd liniowca: czarna burta z czerwonym pasem przy linii wody i bulajami, pod pokładem trzy białe pokłady z rzędami balkonów, czerwone kominy z czarnym szczytem i pasem, szeroki mostek ze skrzydłami nad burtami, masztem i dwiema kopułami radarów, apartamenty jako białe bloki z balkonami.
- Wycieczkowiec jest na razie ukryty (`LINER_ON=false`): nie ma go w kampanii, na globusie ani w rekordach. Cały kod mapy zostaje, `LINER_ON=true` przywraca ją po Nowym Jorku.
- Oczy tornada: ciemny obrys, białko z zaokrąglonymi rogami, kolorowa tęczówka w kolorze skórki (Burzowy niebieska, Żar pomarańczowa, Zamieć turkusowa), źrenica z dwoma odblaskami i brwi. Wzrok idzie w stronę skrętu i czasem strzela w bok. Brwi unoszą się przy combo i falują przy zawrotach. Na Wirze tęczówki świecą, źrenice zwężają się w szparki, brwi ściągają się do środka, a powieki opadają.
- Premia za zniszczenia (zamiast progów 25/50/75/95% w monetach): 1000 zł za każdy procent zniszczonej mapy, czyli 43% daje 43 000 zł, a 100% daje 100 000 zł. Doliczana do wyniku na końcu rundy (`DAMAGE_ZL`), więc wpływa też na rekordy i monety. Bez premii w trybie swobodnym i online. Panel misji nie pokazuje już linijki z premią. Przycisk kamery stoi w jednym rzędzie z plakietką procentu pod radarem.
- Oczy tornada w stylu anime: wysokie białko, wielka tęczówka w trzech odcieniach (ciemna góra, jasny dół), gruba górna kreska rzęs z jaskółką, cienka dolna kreska, duży i mały odblask, cienkie brwi. Przy dużej radości (combo) oczy zamykają się w „^ ^”. Na Wirze bez zmian: świecące tęczówki, źrenice-szparki, złe brwi i opadnięte powieki.

## Nevada: Kosmodrom, Strefa 51 i Księżyc (Claude) – finał Świata
- Odblokowanie: 2★ w Nowym Jorku. Złoty zachód słońca nad pustynią z czerwonymi płaskowyżami. Pościg: agenci w czarnych SUV-ach.
- Południe: przydrożny postój (Bar UFO, motel, przyczepy kempingowe, stragany z pamiątkami UFO, kaktusy, znaki Strefy 51, pick-upy, beczki z paliwem, bilbordy). Północny wschód: kosmodrom (hala montażowa, centrum kontroli, zbiorniki i silosy paliwa, łaziki, ciężarówki, anteny, wieża startowa i wielka rakieta). Północny zachód: Strefa 51 za płotem (hangary z otwartą bramą, laboratorium, wrak UFO, słoje z kosmitami, wieże strażnicze).
- W połowie rundy (6 misji albo 70 s) nadlatuje UFO: niebo i światło płynnie przechodzą w zieleń, talerz krąży nad dzikiem, a jego promień spowalnia i wciąga. Szarża w promieniu wyrywa (+500).
- 12 misji na Ziemi, ostatnia: zburz wieżę startową. Rakieta startuje dopiero po wszystkich misjach Nevady (w trybie swobodnym po zburzeniu wieży): filmowy start, niebo gaśnie do czerni, biały błysk.
- Ta sama runda trwa dalej na Księżycu (`nev.phase='moon'`): +60 s, większy teren (±58), niska grawitacja gruzu (`gravMul=0.4`), Ziemia na niebie, kratery. Same duże cele pod dużego dzika (poziom 5–6): 6 spodków UFO na nogach, baza księżycowa (6 modułów z panelami słonecznymi, 3 wybuchowe reaktory, 3 wieże radarowe) i finał: ogromna UFO-matka na sześciu nogach do podcięcia. Trudniej: od lądowania krąży UFO z promieniem (co 9 s nalatuje nad dzika), a UFO-matka ostrzeliwuje dzika seriami zielonych wybuchów, gdy jest bliżej niż 42 m (trafienie jak w walce z bossem, 3 trafienia rozsypują dzika). Talerz UFO staje się półprzezroczysty, gdy wchodzi między kamerę a dzika. Procent mapy liczy Nevadę i Księżyc razem.
- Czas na start: 170 s. Gwiazdki: 3 misje / 6 misji / UFO-matka.

## Online: wyścig zniszczeń (Claude)
- Menu Online → tryb „Wyścig zniszczeń (70%)” albo dawny „Pojedynek na wynik (Demolka, 70 s)”. W wyścigu host wybiera mapę (każda mapa kampanii, Demolka, Demolka XL) i postać. Gość dostaje te same ustawienia z pokoju (`rooms/KOD`: `mode`, `map`, `char`, `seed`).
- Każdy gracz ma własną kopię tej samej mapy (to samo ziarno), zniszczenia nie są synchronizowane. Przeciwnik to niebieski duch z nickiem (tornado: półprzezroczysty lej) i kropka na radarze. Panel misji pokazuje „Ty X% · Przeciwnik Y%”.
- Wygrywa ten, kto pierwszy dojdzie do 70% mapy (`RACE_GOAL`, zapis `fin` z czasem serwera). Druga osoba kończy rundę od razu. Po 3 minutach (`RACE_T`) bez zwycięzcy wygrywa większy procent. Wyścig nie zapisuje rekordów, gwiazdek ani top 5, monety są wypłacane normalnie.

## Claude: twarz Tornada obraca się z ruchem (v113)
- Tornado płynnie skręca w kierunek jazdy o pełne 360°; twarz siedzi na przodzie leja.
- Gdy twarz jest odwrócona od kamery (jazda „plecami”), oczy delikatnie prześwitują przez lej (~20%, v114).

## Claude: 2× więcej klocków w wirze Tornada (v116)
- Limit niesionych klocków (v117): 216 (Wir 360) × (1+0,6×(poziom−1)), wcześniej 72/120. Pula odłamków (4200) bez zmian.

## Claude: Miasto 3.0 zastępuje 2.0 (v118)
- Scalony PR 74; kafelek Miasto 2.0 usunięty z Demolki i z rekordów. Kod city2 zostaje (wspólny z city3 przez inAurora()).

## Claude: licznik FPS (v121)
- Mały pasek na dole ekranu: średnie FPS z 0,5 s, najdłuższa klatka (ms), liczba wywołań rysowania (dc) i poziom jakości (q0–q3). Zielony ≥50, żółty 30–49, czerwony <30.

## Claude: bez zwalniania postaci (v123)
- Slow-mo po trafieniu budynku najwyżej co 2,5 s; postać ignoruje slow-mo (poza filmikami zawaleń).
- Limit kroku czasu 0,05 s: gra nie zwalnia przy 20–30 FPS.

## Claude: Styl 3.0 – wspólny silnik dla wszystkich map (v124)
Silnik Miasta 3.0 nie jest już przypięty do `city3`. Każda mapa włącza styl 3.0, rejestrując zestaw w `STYLE3_KITS[mapId]`
(obok `STYLE3_KITS.city3` w index.html). Wtedy automatycznie działa: kruszenie elewacji (`chipPane`), odsłanianie klocków
(`exposeCity`), przewracanie budynków razem z modelami (`carryPanes`), trafienia do 12 j. wysokości (`facadeReach`)
i Dzik niszczący bez szarży. `style3()` mówi, czy bieżąca mapa ma zestaw.

Zestaw (dla Codexa – tylko grafika, mechanika jest w silniku):
```js
STYLE3_KITS.nowyjork={
 car:col=>taxiModel(col),            // opcjonalnie: szczegółowe auto ruchu ulicznego
 fit(o,api){                          // wywoływane dla każdego obiektu mapy po zbudowaniu klocków
  if(budynek) api.floors(o,{x,z,floors,make:j=>({mesh,width,face})}); // piętro j = 3 j. wysokości, model na środku x,z
  else if(rekwizyt) api.model(o,mesh,x,z);                           // znika w całości przy pierwszym trafieniu
  else if(auto/drzewo) api.prop(o,mesh,x,z,isTree,i=>kolorOdłamka);  // kruszony lokalnie
 }
};
```
- Model piętra/rekwizytu musi pokrywać te same klocki, które budowniczy mapy postawił dla obiektu `o` (klocki pod modelem są ukrywane).
- `width` = połowa szerokości piętra w klockach×2 (jak w `cityFloor`), `face` = strona fasady z daszkiem/balkonami (0 = brak).
- Wszystkie kopie tej samej geometrii idą jednym draw callem – używaj wspólnych geometrii (cache jak `auroraModels`).
- Rzeczy tylko dla wyglądu Aurory (niebo, obrzeża `cityRing`, szyld, muzyka) zostały przypięte do `city3`; nowa mapa daje własne.

## Claude: Nowy Jork po PR 79 (v126)
- Kwartały Times Square bez dopychanych biurowców/delikatesów; w reszcie 2 j. odstępu między biurowcami (freeSpot ma parametr gap), 1,6 j. dla delikatesów.
- Usunięta budka z hot dogami z czerwonego dywanu teatru (zostaje 6, misja wymaga 4).

## Claude: Zakopane 3.0 – przygotowanie dla Codexa (v127)
Stan mapy (pomiar w grze, jeden losowy układ; voxel = 0,5 j., wymiary w j.: szer. × głęb. × wys.):

| Obiekt | szt. | wymiary | poziom | uwagi |
|---|---|---|---|---|
| Chata góralska | 10 | 6,5 × 5 × 8,8 | 3 | drewno + kamienny parter, stromy dach, **śnieg na dachu = osobne voxele `o.snowRoof`** (zsuwa się, `updRoofSnow`) |
| Pensjonat | 3 | 8 × 5 × 6,8 | 4 | drewno + cegła |
| Stacja kolejki | 1 | 8 × 5 × 4,2 | 4 | misja |
| Wagonik kolejki | 1 | 2 × 6 × 3,8 | 3 | misja |
| Trybuna | 3 | 7 × 4 × 2,2 | 4 | misja (2) |
| Wieża sędziowska | 1 | 3 × 3 × 11,2 | 5 | misja |
| Wielka Krokiew | 1 | 6 × 26,5 × 22,8 | 6 | **zostaje voxelowa** – finał, rozbieg do skoku (`jumpReady`, `toppleAt`) |
| Świerk | 21 stałych + do 45 losowych | 3,5 × 3,5 × 6,2 | 1 | zagajniki losowane co grę |
| Choinka | 1 | 5 × 5 × 10,8 | 2 | misja, bombki = szkło |
| Stragan z oscypkami | 8 | 1,5 × 3 × 2,8 | 1 | misja (3) |
| Bałwan | 7 | 1,5 × 1,5 × 2,8 | 1 | misja (3) |
| Auto | 3 | 4 × 4 × 2,2 | 2 | |
| Budka / Szyld / Sanki / Ławka / Luneta / Barierka / Latarnia | 3/8/3/2/2/3/27 | małe | 1–2 | |

Budżet stylu 3.0: piętra (po 3 j.) ≈ chaty 3 × 10 + pensjonaty 3 × 3 + stacja 2 ≈ 41 z 81. Lokalnie kruszone modele:
świerki ≤ 66 (losowe zagajniki ograniczone do 45 w v127) + choinka, auta, sanki, bałwany, stragany, budki ≈ 91 z 105.

Wymagania od strony rozgrywki:
- Nazwy obiektów i `minLevel` bez zmian (misje `MISSIONS_ZAK`, samouczek startuje na tej mapie).
- Budynek z modelem pięter musi dostać `o.facade` (jak w `nyFacade`) – inaczej nie działa zasięg trafień do 12 j.
- Śnieg na dachach chat: zostawić voxele `o.snowRoof` widoczne nad modelem albo dać mi znać, przepnę zsuwanie śniegu na model.
- Skocznia, rozbieg i trybuny skoku zostają voxelowe; mogą dostać tylko dekoracje obok.
- Obrzeża: góry/Giewont w tle i las – dekoracja bez kolizji (`background`).

## Claude: Ekonomia v2 i drzewko ulepszeń (v130)
- Monety za rundę: 0,1% wyniku (wcześniej 1%) × (1 + bonus monet z drzewka); +50 za każdą nową gwiazdkę i +200 za pierwsze przejście mapy.
- Futra: 2 000 monet (wcześniej 18 000).
- Drzewko: `upgrades` = 6 gałęzi (Dzik: Taran/Pęd/Spryt, Tornado: Siła wiatru/Pęd wiru/Spryt), po 5 węzłów, ceny `TREE_PRICES` 100/250/500/900/1500.
  Pełna gałąź: +6% zasięgu i +0,2 s szarży/Wiru · +6% prędkości i −0,2 s odnowienia · +6 s rundy, +0,15 s combo, +10% monet. Bonusy liczy `treeBonus(postać)` na starcie rundy.
- Migracja (`ECON_VERSION=2`): stare monety i ulepszenia = 0, lokalne rekordy (wynik, najlepsze na mapach) wyczyszczone. Gwiazdki/odblokowania i kupione futra zostają.
- Ekran drzewka: na razie karty gałęzi w sklepie (węzeł x/5, następny efekt, cena) – do przerobienia graficznie przez Codexa.

## Claude: Kołobrzeg 4.0 (v133)
Zestaw `STYLE3_KITS.morze` (funkcje `sea*` obok zestawu Zakopanego), zrobiony bez nowych klocków – modele leżą na istniejących obiektach.
- Budynki z kruszonymi fasadami (`seaBuilding`, lista detali dzielona na piętra po 3 j.): Grand Hotel (balkony, szyld), Apartamentowce (szklane), Pensjonaty (okiennice, balkony, czerwony gzyms), Domy (dach czterospadowy, komin), Smażalnia, Sklepy z pamiątkami, Kioski. Budżet: 40/81 pięter.
- Rekwizyty kruszone lokalnie: parawany, parasole, leżaki, kosze plażowe, zamki z piasku, rowery wodne, budki, bary, wieże ratowników, dmuchany zamek (69/105). Latarnie uliczne, kosze, ławki, kasa: model znikający przy trafieniu.
- Zostają voxelowe: Latarnia morska (finał), Statek Pirat, Molo, Diabelski młyn, Karuzela.
- Efekty 4.0 (`zakEffects`: pękające szyby, drobny gruz) działają też w Kołobrzegu (`fxMap()`).
- Misje bez zmian. Bot: Dzik 10/10 w 151 s, Tornado 10/10 w 127 s.

## Claude: Kołobrzeg – poprawki (v135)
- Ściany budynków 4.0 pękają: modele `sea:` dostały kotwice maski (`cityCutBox` w `cityModel`) – detale na zewnątrz obrysu (lico ściany, okna, balkony) pękają razem z klockiem ściany pod nimi. Wcześniej leżały poza komórkami maski i nigdy nie znikały.
- Nowy obiekt „Plac zabaw” (huśtawki, zjeżdżalnia, piaskownica, ważka; poziom 3, losowe miejsce w części miejskiej) i dwie misje przed statkiem: „Rozwal 3 domy” i „Rozwal plac zabaw” (12 misji). Bot Dzikiem: poziom 4 osiągnięty przed misją statku, 12/12 w 128 s.

## Claude: menu, online, bonus i meble (v136)
- Demolka: zostaje tylko Miasto 3.0 (60 s). Miasteczko i Demolka XL ukryte (kod zostaje).
- Akademia Zaćmienia (magia) = mapa bonusowa: odblokowana po zdobyciu gwiazdki na każdej mapie kampanii (`campaignDone()`, dowolną postacią); wcześniej kafelek z kłódką.
- Online: oba tryby (Wyścig i Pojedynek 70 s) na dowolnej mapie kampanii lub Mieście 3.0, z postacią wybraną przez hosta. Pojedynek: bez misji, wspólna mapa, licznik wyników w panelu misji. Wyniki online nie zapisują rekordów ani gwiazdek.
- Kołobrzeg: meble (`seaRoom`) – stoły z krzesłami, kanapy, kwiaty na każdym piętrze hotelu, pensjonatów i apartamentowców oraz w domach (~1400 elementów).

## Claude: Port Gdańsk 4.0 (v137)
Zestaw `STYLE3_KITS.port` (`portParts`, `portStreet`), na wspólnym silniku z Kołobrzegiem (`seaBuilding(o,api,gfx,partsFn)`, `seaBand` z opcjami tile/glass/frame).
- Budynki i pojazdy z kruszonymi modelami: spichlerze (cegła, drewniane luki, dach dwuspadowy), Żuraw (dwie ceglane wieże, drewniany środek, belka), magazyny (blacha, brama rolowana), biurowiec stoczni (szyld), cysterny, wagony, holownik. 33/81 pięter.
- Kontenery (kolor każdego piętra stosu), beczki paliwa, wózki widłowe – kruszone lokalnie (42/105).
- Efekty 4.0 włączone (`fxMap`). Misje bez zmian; bot Dzikiem 11/11 w 131 s.

## Claude: Rozdział III – Rzym (v138)
- Fabuła: każda historia to jedna strona (Pomiń zawsze dostępne). Nowe: „Napój UFO” po ukończeniu Nevady (też przed pierwszym Rzymem) i zakończenie „To był tylko sen?” po finale Rzymu (osobny tekst dla Tornada). Gdy dojdą kolejne epoki, zakończenie przeniesiemy na ostatnią mapę rozdziału.
- Nowa mapa `rzym` (kampania po Nevadzie, need nevada 1★, globus: Rzym · rok 80): Koloseum (finał, `o.ring` sektory, własny komunikat), 3 przęsła akweduktu, 2 świątynie, łuk triumfalny, termy z kopułą, 6 insul, ~12 domus, stragany, amfory, beczki wina, posągi, kolumny Forum, rydwany, cyprysy. Bez samochodów (ruch uliczny wyłączony), Rzymianie w togach, pościg: Legion.
- 13 misji; bot: Dzik 13/13 w 163 s, Tornado 13/13 w 125 s. Statyka: 0 luźnych, 0 niestabilnych.
- Kartka mapy: `ui/rzym.webp` (zrzut z gry).

## Claude: Rozdział III – Pompeje 79 r. (v140)
Mapa `rzym` przerobiona na Pompeje (id bez zmian, nazwa „Pompeje · 79 r.”).
- Styl 4.0 (`STYLE3_KITS.rzym`, `romeParts`/`romeStreet`): insule z dachówką, balkonami i sklepami, domus z portykiem, termy z kopułą, świątynie z kolumnadą i tympanonem, łuk triumfalny z kwadrygą; stragany z owocami, amfory, beczki wina, posągi, wozy z mułem, cyprysy, fontanny. Stare klocki: amfiteatr (dawne Koloseum), akwedukt, kolumny Forum. Detale przechodzące przez granicę piętra są dzielone na kawałki (pękają z własnym piętrem).
- Wezuwiusz w tle z kolumną dymu i żarem w kraterze (`romeBackground`, `pompSmoke`).
- Przebieg rundy (`updPompeii`): 25 s trzęsienie (wstrząsy, pęknięcia, padające kolumny), 45 s erupcja (popiół – pogoda `weatherLooks.rzym`, światło i nakładka `#ashTint` przechodzą w pomarańczowo-czarne), 65 s płonące odłamki (`pompBombs` → `queueBoom`), 80 s lawina pyłu z północy (niszczy po drodze, spycha gracza). Ostatnia misja: ucieczka przez portal czasu na południu (`m.portal`).
- Pościg: rydwany legionistów zamiast radiowozów (`CHASE_LOOK.rzym.chariot`).
- Misje: 14 (amfory → … → amfiteatr → portal). Bot: Dzik 14/14 w 112 s (poz. 6 w 85 s), Tornado 14/14 w 117 s.
- (v141) Lawa od 100 s: świecący shader `lavaMesh` rozlewa się z północy (1,6 j/s), topi obiekty po drodze. Zniszczenia lawą i inne zniszczenia środowiska w tej fazie nie dają punktów, XP, combo ani % mapy (`noCredit`, `o.lava`, `pomp.lavaBroken`); misje nadal się liczą, żeby nic się nie zablokowało.
- (v141) Finał: portal wciąga postać – przez 1,6 s dzik/tornado jest przyciągany do środka, wiruje, unosi się i maleje (`pomp.suck`, `suckK/suckSpin/suckLift`), dopiero potem misja się zalicza.

## Claude: optymalizacja (v142)
- Klocki (`stat`, ~50 tys. instancji): do GPU idą tylko zmienione fragmenty macierzy (`statChanged` → `addUpdateRange`), zamiast ~3 MB w każdej klatce, w której coś się niszczy.
- Cienie: mapa cieni odświeżana co klatkę na jakości 3, co 2. klatkę na 1–2, co 3. na 0 (`shadowMap.autoUpdate=false`, `fitVoxelShadows`). Najniższa jakość ma mały cień 256 zamiast wyłączenia – przełączanie jakości nie przebudowuje już wszystkich shaderów (to dawało kilkusetmilisekundowe zacięcia).
- Odbicia w wodzie: co 0,1 s poniżej jakości 3, wyłączone na jakości 0.
- Automatyczna jakość: po spadkach wolniej wraca w górę (5–8 okien po 2 s), żeby nie skakała tam i z powrotem.
- Krok czasu do 0,066 s: gra nie zwalnia aż do ok. 15 FPS.
- Pomiar logiki (Pompeje, Tornado, bot): ~1,8 ms na klatkę średnio – wąskim gardłem był GPU (wysyłanie danych, cienie, odbicia), nie JS.
- (v143) Kafelki mapy: klocki rysowane w kafelkach 16 × 16 j. (`buildStatChunks`, osobne InstancedMesh z własną sferą), więc GPU pomija to, co poza kadrem i poza zasięgiem cieni. `stat` zostaje magazynem danych (setMatrixAt/setColorAt kopiują do kafelka, `flushChunks` wysyła tylko zmienione zakresy). Trójkąty na klatkę: Nowy Jork 2,32 → 1,26 mln, Pompeje 1,44 → 0,57 mln, Kołobrzeg 1,03 → 0,52 mln, Miasto 3.0 1,96 → 1,23 mln.
- (v144) Dobicie resztek: budynek z fasadą 3.0/4.0 (`o.skins`) zniszczony w 60% (`CRUMBLE_AT`) osypuje się w całości od góry w dół w ~1,5 s (`crumbleFacade`/`updCrumbles`, do 90 klocków na klatkę) – bez samotnych ścian wiszących w powietrzu. Punkty liczą się normalnie.
- (v145) Cofnięte „dobicie resztek” z v144. Nowy region w kampanii: **Podróż w czasie · Rozdział III** (osobny przycisk pod Światem; mapy z `TIME_MAPS`, na razie Pompeje). Pompeje nie są już liczone do Rozdziału II.
- (v146) Koniec migających pasów trawy/chodnika (z-fighting): `planeLevel` przy budowie i `unstackPlanes` przed rundą rozsuwają nachodzące płaszczyzny na tej samej wysokości (mniejsza o 0,003 wyżej). Sprawdzone na wszystkich 14 mapach – 0 kolizji.

## Claude: Rozdział III – Dolina Dinozaurów (v147)
Nowa mapa kampanii `dino` (po Pompejach, region „Podróż w czasie”). Kod: sekcja `// ===== Rozdział III · Dolina Dinozaurów` w index.html.
- **Mapa** (`buildDino`): kanion ze skalnym mostem, rzeka i jezioro (`pond`, `dinoWet`), bagno z gejzerami, jaskinie, szkielety, kości, gniazda, olbrzymie drzewa, paprocie, sagowce, finałowa dolina ze Skałą Czaszką. Duże skały to skorupy (`dinoShell`), żeby oszczędzać klocki (~38 tys.).
- **Styl 4.0** (`STYLE3_KITS.dino`, `dinoStreet`): paprocie, sagowce, jaja i skałki jako modele (limit 100). Tło `dinoBackground`: wulkan z dymem, klify z wodospadami (przesuwana tekstura), ściana dżungli na instancjach. Nowe modele sześciu gatunków (`dnSpecs`, `dnGeo`) mają profilowane bryły, wspólną fakturę łusek i ruchome przeguby. Raptor ma segmentowany ogon. Polany mają nieregularne brzegi, klify warstwy skał i pnącza, a lawa płynie po zboczu wulkanu. Nowa ilustracja mapy i fabuły w `ui/dino.webp`.
- **Dinozaury** (`dino`, `updDinos`): raptor (stado, od poz. 2), triceratops (szarża od poz. 3), brachiozaur (przewraca drzewa), stegozaur (ogon), pteranodon (nurkuje). Poz. 4 – panika stada, poz. 5 – drżenie ziemi, mniejsze uciekają, poz. 6 – T-Rex. Limit 8/10/12 zależnie od jakości, AI co ~0,15 s, detale chowane w oddali.
- Niszczenie przez dinozaury (`dnSmash`, `netRemote`) **nie daje punktów ani XP** i nie liczy się do misji; zwykłe dinozaury nie ruszają obiektów od poz. 4 wzwyż (tylko T-Rex).
- **Boss T-Rex** (`rexUpdate`): 140 HP, pasek w miejscu paska poziomu (`#bossBar`), osobne 90 s na walkę (zegar rundy stoi). Fazy: 100–65% ugryzienia, 65–30% szarże/ogon/tupnięcie z falą, <30% szał + bomby z wulkanu. Każdy atak ma sygnał (czerwony krąg / ruch ciała); chybienie = oszołomienie (×1,6 obrażeń). Dzik: obrażenia szarżą; Tornado: wirem i niesionymi odłamkami.
- **Finał**: T-Rex pada i rozpada się na klocki, spada asteroida (10 s), portal czasu (`updTimePortal` – wspólny z Pompejami). Nie zdążysz – zagłada i koniec rundy.
- Koniec rozdziału (sen pod Giewontem) przeniesiony z Pompejów na Dolinę Dinozaurów; nowa karta fabuły `dino`.
- Poprawka: trzecia gwiazdka na mapach z portalem (Pompeje, Dinozaury) liczy się po ucieczce przez portal.
- (v150) Dolina Dinozaurów: w menu „Dino · 66 mln p.n.e.”, dzik rozsypuje się po 5 trafieniach dinozaurów/T-Rexa (wspólny licznik `hitsTaken`), T-Rex 110 HP.
- (v153) Fabuła: wersje dla Tornada kart 1–4 (`intro_t`, `outro_t`, `egipt_t`, `ufo_t`); outro bez powrotu pod Gubałówkę; Egipt – dzik/tornado budzi się bez pamięci, z pustą butelką, chce wrócić do domu; karta przed Doliną Dinozaurów usunięta – po karcie 4 już tylko zakończenie (`sen`/`sen_t`).
- (v154) „Ustawienia” → „Opcje”; suwaki głośności: ogólna, muzyka, efekty (`sfxBus`), rozwałka (`breakBus`, dźwięki klocków), wiatr tornada (`windBus`); zapis w `prefs.vol`.
- (v155) Pełny ekran: manifest `display: fullscreen` (+ `orientation: portrait`); w przeglądarce `goFull()` po pierwszym dotknięciu; przełącznik „Pełny ekran” w Opcjach (`prefs.full`). Nie działa w iframe (CrazyGames).
- (v156) Wydajność Tornada: twarz (canvas → tekstura) przerysowywała się prawie co klatkę w zwykłym ruchu (mruganie, chrupanie, rozglądanie), w wirze była zamrożona – stąd „wir płynniejszy”. Teraz max ~10 przerysowań/s (`lastFaceDraw`).
- (v168) Egipt: nowa misja „Zburz 3 domy z gliny” (poz. 3) przed obeliskami – podpowiedź, gdzie zebrać XP na poz. 4. Tło menu głównego: dół `ui/menu-demolka.jpg` podmieniony na render Krakowa 5.0 (Mariacki, Sukiennice, smok).

## Claude: skraj Aurory i komunikaty
- Chodnik i jezdnie za granicą (`outskirts`) używają tych samych materiałów co plansza, więc na ±55 nie ma szwu. Ulice ±52 zaczynają się od obwodnicy ±78.
- Domy tła (`edgeBuilding`): 4 scalone siatki z oknami, gzymsami i dachami. `edgeMaterial` robi prześwit (dithering), gdy dom lub drzewo stoi między kamerą a graczem.
- `UNLOCK_AURORA`: własne teksty awansu dzika. Podpowiedź `#coach` stoi nad `#toast`.
- `buildBarrier`: niewidzialna kopuła na ±53. `touchBarrier` zapala ją w miejscu dotyku, puszcza falę i odpycha gracza; poza tym siatka jest ukryta i nic nie kosztuje. Komunikat o granicy działa też w Demolce – wcześniej próg leżał poza zasięgiem gracza.
- Combo ×5: ten sam pomarańczowy co ×4, o ok. 4% jaśniejszy i z poświatą .52 zamiast .5.

## Claude: niszczenie 5.0 w Zakopanem
- `ruins5()` – lista map z głębokimi kraterami, rurami pod jezdnią, zerwanymi stropami, dymem z ruin i kopułą (Aurora, Zakopane). Kopuła skaluje się do `worldHalf()`.
- Zakopane: pod śniegiem brązowa ziemia (`deepSnow`), w chatach połamane deski (`s.wood`) zamiast betonu. `crushWall` zostaje tylko w Aurorze, żeby nie zaliczał misji.
- Bot, 4 rundy na postać: wszystkie misje przed i po, średni czas Dzika 96 → 95 s, Tornada 56 → 55 s.

## Claude: niszczenie podłoża na wszystkich mapach
- `deepDig()` – głębokie kratery wszędzie poza Wycieczkowcem i Akademią. Limit 24 tys. pól (12 tys. kończyło się w Chinach, Nowym Jorku i Pompejach).
- Rury pod jezdnią tylko na mapach współczesnych (`MODERN`), wzdłuż trafionej jezdni.
- `ruins5()` (kopuła, zerwane stropy, dym) nadal tylko Aurora i Zakopane.
- Auta zwalniają w dołach tylko w Aurorze. W kampanii zmniejszało to doświadczenie z rozbitych aut.

## Claude: menu główne
- Kolejność: postać, kampania z przyciskiem „Mapy”, Aurora, Online i Tryb swobodny, Garaż/Rekordy/Opcje. Ekran „Inne tryby” usunięty.
- Akademia Zaćmienia ukryta wszędzie, Nowy Jork Demolka zdjęta też z rekordów. Kod map i zapisane wyniki zostają.

## Claude: więcej mapy na ekranie
- Pasek poziomu i misja mają przezroczyste tło (czytelność daje cień tekstu). Procent zniszczeń jest na minimapie.
- Góra ekranu: szkody, czas na środku, kamera i pauza. Combo pod paskiem doświadczenia i misją.
- Kamera: przycisk przełącza widoki. Dwa palce położone razem przybliżają (`freeZoom`) i obracają; drugi palec w biegu tylko obraca. Klawisze Q/E bez zmian.
- Widok `5x` ma numer 5 (`FAR`), Auto zostaje pod 4, żeby zapisane ustawienia graczy się nie przesunęły. Kolejność wybiera `nextZoom`.

## Claude: parking, stacja i estakada w stylu Aurory
- Modele na klockach Codexa: `parkingModel`, `fuelRoofModel`, `fuelSignModel`, `fuelProp`, `viaductModel` (podpięte w `auroraLandmark`). Klocki, kolizje, punkty i wybuchy bez zmian.
- `layeredModel` dzieli części na kondygnacje po 3 j. `row` oznacza wiersz klocka, z którym detal pęka.
- Atlas masek Aurory używa też prawej połowy (do 162 kondygnacji), bo wieże zajmują 80 z 81 pól po lewej.

## Claude: mutacje w Aurorze (prototyp)
- Jeden kontener z energią na rundę (`dropCrate`). Trzy moce z `MUTATIONS` zmieniają się na nim co 0,35 s (`MUT_SPIN`), a gracz dostaje tę, która świeci w chwili rozbicia. W trybie swobodnym następny kontener pojawia się najwcześniej po 28 s; ta sama moc wzięta drugi raz daje stopień 2. Online i inne mapy: wyłączone (`mutOn`).
- Dzik: `boom` (wybuch przy uderzeniu w szarży), `volt` (`voltChain`, prąd od auta do auta), `meteor` (`startMeteor`/`flyMeteor`, skok zamiast szarży). Tornado: `fire`, `storm` (pioruny z nieba), `twin` (drugi wir sam szuka budynków).
- Stopień mocy dodaje 10% do punktów za klocki (`MUT_BONUS`). Wybuchy mocy (`own`) nie liczą się do reakcji łańcuchowej.
- Bot grający słabiej (pomiar z dwiema dostawami na rundę), średni wynik w tys. zł: Dzik bez mocy 1055, Meteor 1224, Wybuchowa szarża 1288, Piorun 1469; Tornado bez mocy 854, Ogniste 862, Bliźniaczy wir 929, Burza 1138.

## Codex: wygląd mutacji

- W Aurorze offline kapsuła pokazuje wylosowaną moc kolorem rdzenia, obudowy, słupa światła i ikony. Rozbicie uruchamia przemianę trwającą 390 ms. Animacja nie steruje czasem gry ani przyznawaniem mocy.
- Dzik ma rozżarzone szczeliny, dym i iskry przy racicach (Wybuchowa szarża), niebieskie kły i łuki elektryczne (Piorun) albo skalne płyty z lawą, ogon w locie i odłamki przy lądowaniu (Meteor).
- Tornado ma płomienie i dym, ciemną chmurę z piorunami lub dwa wiry połączone pulsującą wstęgą. Drugi wir powstaje przy przygotowaniu rundy.
- `mutLook` rysuje detale po animacji postaci w dwóch pulach `InstancedMesh`. Poświata korzysta z tekstury mgły. Przy niskiej jakości jest mniej cząstek, a ograniczenie ruchu wyłącza przemianę i ruch dodatkowych detali.
- `clearMutLook()` usuwa efekty i przywraca skórkę Tornada przy końcu rundy, powrocie do menu i resecie. Futro Dzika pozostaje pod detalami. Mutacje nie zapisują zmian w portfelu.

## Claude: Pożeracz (prototyp trzeciej postaci)
- Uruchamia się tylko z adresu `?pozeracz`: gra startuje od razu w Aurorze, a Dzika zastępuje Pożeracz (`eater`, w kodzie nadal `mode==='dzik'`). Runda nie zapisuje monet, rekordów, kariery ani rankingu. Kontener z mutacjami jest wyłączony.
- Przytrzymanie przycisku lub spacji: nurkowanie (`eatDive`), najwyżej 3,5 s. Po drodze zostaje rów, a ściany nad garbem tracą dolne klocki (`eatPlow`); drzewa i auta zostają do połknięcia. Krąg paszczy rośnie: zielony połknie, pomarańczowy oznacza bliski cel, migający czerwony za duży obiekt, biały brak celu, fioletowy Ostatni kęs. Puszczenie: kęs (`eatBite`). Zasięgi na poziomach: `EAT.r`.
- Połknięty obiekt to bryły w trybie `gulp` (`gulpChunk`), wysoki budynek dzieli się na sekcje po 6 j. Rytm wyznacza `gulpPace`: chwyt, potem 2–4 kęsy z zaciśnięciem szczęk. Klocki liczą się pod krawędzią paszczy. Bek (`burpVoice`) ma tony 500–1300 Hz, bo głośnik telefonu nie gra basu. Za duży budynek traci najbliższe podpory (`o.bitten` podnosi próg przewrócenia) i pęka.
- Ostatnie 10 s: „Ostatni kęs” o promieniu `EAT.lastR`, bez limitu poziomu. Nieużyty odpala się sam.
- Po przeglądzie: własne progi poziomów `EAT.th` (poziom 6 u bota po 15–26 s), krąg pomarańczowy = o poziom za duży lub nietrafiony w środek (budynek pada po drugim kęsie), czerwony mruga. Drobnicy wystarczy 25% w kręgu.
- W marszu tratuje drzewa, a od 3. poziomu też zaparkowane auta i kioski (`eatSoft`). Budynki dalej są ścianą.
- NURKUJ wciśnięty w trakcie kęsa czeka (`eat.want`). Runda nie kończy się w połowie kęsa (`eatBusy`, najwyżej 4,5 s). Ostatni kęs liczy punkty ×2 (`EAT.lastMul`); przy ×3 sama Iglica dawała 910 tys. zł.
- Bot, 6 rund: 1052–1399 tys. zł, 70–85% miasta, finał zwykle 150–180 tys. zł. Teksty tylko po polsku.

## Codex: wygląd Pożeracza

- Tylko prototyp w Aurorze pod `?pozeracz` wywołuje `eaterKit.prepare()`. Sześć modeli, paszcza, krąg, wypiętrzenia i pokrywa studzienki korzystają z buforów przygotowanych przed grą. Krótki render poza ekranem rozgrzewa je przed pierwszym kęsem.
- Z kamery AUTO widać jasne oczy i zmiany obrysu. Poziom 1 to puchata kulka, na 2 pojawia się różowy czub i rozstawione pazury, na 3 szerokie barki. Poziom 4 ma wydłużony grzbiet z płyt, 5 grzebień i ogon, a 6 boczne kolce, rozżarzone szczeliny i iskry. Zmiany proporcji są lokalne dla modelu.
- Po zakończeniu kęsa `popAge` steruje pękaniem nawierzchni, wychodzeniem głowy, skokiem i ugięciem łap. Boki rozszerzają się podczas przełykania. Ponowne nurkowanie zaczyna się z aktualnej wysokości, skali i pochylenia postaci. Animacja nie blokuje sterowania.
- `markWall` szuka ocalałych klocków ściany nad wyrwą w `eat.torn`. `wallFx` rysuje przez maksymalnie 5 s ślady zębów, odsłonięte pręty i osypujący się tynk. Efekt znika po utracie kotwicy lub zawaleniu budynku. Korzysta ze wspólnej puli efektów i nie zadaje obrażeń.
- `build(l)` łączy nieruchome detale w obrębie siedmiu ruchomych części. `step(dt)` animuje oddech, chód, mruganie, nurkowanie, wyskok, przełknięcie i beknięcie. Przemiana trwa 0,4 s czasu animacji. Kolory wierzchołków imitują żar bez dodatkowych świateł.
- Paszcza ma warstwy gardła, dziąsła i schodkowe zęby. Przy Ostatnim kęsie grafika uwzględnia zarówno przygotowanie (`eat.last === 2`), jak i samo ugryzienie (`eat.last === 3`). Krąg nadal pokazuje wynik skanowania.
- Niska jakość ogranicza liczbę odłamków i szczelin. Ograniczony ruch wyłącza m.in. wyskok, obrót pokrywy i rozbłysk awansu. Po wyjściu do menu i przy ponownym starcie `clear()` ukrywa modele oraz efekty.

## Claude: Pożeracz jak rekin (rycie i wyskok)
- Pod ziemią (`eat.ph==='down'`) czubek grzbietu wystaje nad asfalt. `eatPlow` zostawia rów szeroki jak stworek, łamie drzewa i podpory, a od 2. poziomu wyrzuca auta w powietrze (`eatFling`, korzysta z `skyCars`). Prędkość narasta z `EAT.pace` o `EAT.rush`.
- Po każdym kęsie jest nowa faza `leap`: `eatLeap` (wystrzał z dziury), `eatFly` (lot sterowany gałką, `eat.y`), lądowanie z falą `eatSmash` w promieniu `eatSlam()`. Za silny budynek zatrzymuje lot (`eatWallAir`). Po udanym kęsie stworek robi salto.
- Przytrzymanie NURKUJ w locie nurkuje zaraz po lądowaniu. Kolejne skoki w serii są wyższe (`eat.chain`, najwyżej +40%).
- Progi poziomów podniesione, bo stworek niszczy więcej po drodze. Przy ograniczonym ruchu skok jest niski, bez salta i latających aut.

## Studio: mapa „Rok 2050” (nocny cyberpunk)
Czwarta mapa Podróży w czasie (`rok2050`, po Dolinie Dinozaurów). Kod w index.html w dwóch miejscach: dane `// ===== Rok 2050: dane mapy` (przed `UNLOCK_BY_MAP`) i moduły `// ===== Rok 2050: …` (przed sekcją żyjących dinozaurów). Wszystkie nazwy zaczynają się od `y50`/`Y50`, a `in2050()` mówi, czy gramy na tej mapie.
- **Dane** (`Y50_LAYOUT`, `MISSIONS_2050`, `Y50_STAR3`, `Y50_GROWTH`, teksty): ok. 185 obiektów, 74 tys. klocków, 12 misji, 170 s.
- **Budynki** (`Y50_BUILD[typ](x,z,opcje)` i `STYLE3_KITS.rok2050`): klocki i modele tych samych brył, kruszone piętrami jak w Aurorze. Własny atlas pęknięć i shader świecenia.
- **Niebo i ulica** (`y50Background`, `y50Sky`): 96 latających aut, hologramy, odbicia na mokrej jezdni, deszcz i pioruny, kolej magnetyczna (wykoleja się na brakującym przęśle, +3000), megamiasto w tle. `power(k)` gasi miasto, `drop(x,z,r)` strąca auta, `storm(k)` steruje burzą.
- **Przebieg** (`y50.core`): 0 – tarcza Wieży Rdzeń działa, dopóki stoi któryś z 3 generatorów (`shield2050` chroni klocki wieży, `wallShield2050` odpycha gracza); 1 – tarcza pękła; 2 – wieża się wali, rdzeń się przeciąża i rusza fala EMP (wybija szyby, strąca auta, gasi neony); 3 – po impulsie. Online tarczy nie ma.
- **Dźwięk**: `y50Snd` (Web Audio) i własny utwór `music-2050.js`.
- Zakończenie ze snem przeniesione z Doliny Dinozaurów na tę mapę. Korona za rozdział III nie wymaga nowej mapy.
- Codex: wygląd poprawiaj w sekcjach „budynki i ulica” oraz „niebo”. Nie zmieniaj nazw obiektów (`Klub neonowy`, `Przęsło kolei` itd.), układu ani rozmiaru klocków.

## Wersja angielska (PL/EN)
- Język wybiera się automatycznie: telefon po polsku → PL, każdy inny → EN. Ręcznie: Opcje → „Język / Language” (Auto / Polski / English), albo `?lang=en` / `?lang=pl` w linku.
- Gra dalej jest pisana po polsku. `i18n.js` w trybie EN tłumaczy tekst w chwili wyświetlania (DOM, atrybuty, napisy na canvasie, kwoty „zł” → „$”). Logika (nazwy obiektów, misje) się nie zmienia.
- Słownik: `tools/i18n/en*.py`, budowanie: `python3 tools/i18n/build.py` (z katalogu repo) → `i18n.js`. Nowy tekst w grze = dopisać tłumaczenie do słownika i przebudować.
- Elementy z `translate="no"` nie są tłumaczone.

## Paczka CrazyGames
`python3 tools/crazygames.py demolka-crazygames.zip` buduje plik do wysłania. Nie dodawaj go do repozytorium.

## Reguły Firebase
`firebase-rules.json` wklej w konsoli: Realtime Database → Reguły. Test: `node tools/firebase-rules.mjs`.

### Codex: jajo Pożeracza przy Aurorze

Każda ukończona runda solo (kampania, Aurora, święta) daje jajku łup z tej mapy: `LOOT` w module `egg` (oscypek, gofr, obwarzanek…). Łup podaje się w okienku jajka, z ekranu wyniku albo z Trybów. Powtórka to 1 kęs, nowy smak 2, wyklucie po 12 kęsach. Skorupa zostaje jajem, a Pożeracza (`eaterKit.hatchling()`) widać przez pęknięcia `gaps`: oczy od 3 kęsów, paszcza od 6, łapy od 9. Zapis `rozwalka_jajo_v1`: `rounds` (kęsy), `queue` (łupy do podania), `tastes` (próbowane mapy). Stary zapis z samym `rounds` działa. Trening swobodny, online i sam Pożeracz nie dają łupów. Test: `node tools/jajo.mjs`.

Po wykluciu przycisk obok Aurory zaznacza lub odznacza Pożeracza. Kafel Aurory uruchamia rundę, a „Jeszcze raz” zachowuje postać. Wybór Dzika lub Tornada wyłącza zaznaczenie. Kampania nadal korzysta z własnej postaci. Pożeracz zachowuje zasady prototypu bez monet, rekordów i rankingu. Link `?pozeracz` nadal służy do testów i omija jajo bez odblokowania go.

## Studio: Zakopane 5.0
- Śnieg: `zakSnowPaint()` to jedna tekstura 2080 px nałożona w shaderze `DRIFTS` (0,5 = bez zmian). Są na niej ścieżki, ślady nart, zaspy, pryzmy przy jezdni, staw (`ZPOND`) i trop dzika od południa. Kratery wycinają ją tak samo jak śnieg.
- Tło: `gubalowka(x,z)` podaje wysokość zbocza za stacją, `zakLift` ustawia na nim las i zostawia puste trasy. Tatry z Giewontem mają światło zapisane w kolorach ścian i własną mgłę. Wagonik na zboczu jest dekoracją.
- `zakLights`: girlandy między latarniami na Krupówkach. Każda zna swoje dwie latarnie i spada, gdy jedna z nich pęknie.
- Stacja: wieżyczka, lukarny i lampki w `zakStation` przypięte do klocków dachu. Drzewa nie wyrastają już na torach, przed stacją i na zeskoku.
- Skocznia: `zakKrokiew` dzieli model na 33 kawałki (`o.sectorSkins`) zgodnie z `toppleSplit`. Klocki i kolizje bez zmian, inne są tylko kolory. Trybuny (`zakStand`, `zakFan`), wieża sędziowska (`zakJudges`), zeskok (`zakLanding`).
- Przelot startowy w Zakopanem zaczyna się nisko nad Krupówkami, żeby pokazać Krokiew i Giewont.

## Studio: Kraina Mikołaja (mapa bonusowa `kraina`)

Druga część poziomu „Wigilia w salonie”. Salon (`wigilia`) i kraina to dwa mapId, ale jedna gra: wejście w kominek po cichu rozlicza salon (`xmasSettle`: monety, kariera, rekord, gwiazdki raz), zamieć `#blizzard` zasłania wczytanie, a gracz wyskakuje z komina. Blok `// ===== Święta: … =====`: `xmas.trip` (suma z salonu, żyje do menu lub zmiany mapy), `xmas.pass` (stan przejścia), `xmasReport` (suma i gwiazdki obu części). `score` w krainie to tylko kraina, HUD dolicza salon. „Jeszcze raz” zawsze zaczyna od salonu (decyzja użytkownika). Wspólny rekord poziomu: klucz `swieta` w `rozwalka_mapy`.

Wejście w kominek zapisuje odkrycie (`rozwalka_odkryta_kraina`, wspólne dla obu postaci): otwiera krainę w trybie swobodnym i online. `?odblokuj#kraina` otwiera mapę od razu.

- Kod: bloki `// ===== Kraina: … =====` po blokach Wigilii. `KRA_OBJ` (116 obiektów, 20 typów, pozycje = środki), `kraBuildLand()` (teren w `kraLand`), `kraUpdate(dt,roundDt)`, `kraReset()`. Z Wigilii współdzieli `wigPeek` (prześwit), `wigCalm`, `wigNoChase`, `wigBoxes`.
- Kule śniegowe (`kraBallStep`): kopnięte toczą się do 5 s, rosną, miażdżą obiekty do poziomu gracza+1 i lekko skręcają do celu. Odradzają się po 12 s w następnym miejscu z `KRA_BALLS`. Online ich nie ma.
- Lód (`KRA_LAKE`): +32% prędkości i zarzucanie w zakręcie (`kraSlide`). Pakowarki to pościg: jedno złapanie zamyka gracza w paczce na 1,7 s.
- Finał: `o.filmFall` (Maszyna i Wielka choinka) wymusza upadek na południe i film. `kraFinale` włącza film także wtedy, gdy Maszyna rozsypie się kawałkami. Potem kadr z Mikołajem (`kra.show`, 2,3 s) i odlot (`kra.ride`, 6 s), do pominięcia dotknięciem.
- Podział: mechanika trzyma stan `kra`, blok „animacje” rysuje (`kraUpdateAnim`, `kraEvent`, `kraLate`, `kraRidePose`) i tylko on rusza `suckK/suckLift/suckSpin`. Modele: `kraModel`, `kraParts`. Dźwięk: `kraSound`, `KRA_MUSIC`, zwalnianie pamięci w `wigAudioMap`.
- Test: `node tools/kraina.mjs` (z `-v` tabela typów i plan mapy).

## Studio: Wigilia w salonie (mapa bonusowa `wigilia`)
- Dostępna od razu z własnego kafla pod Aurorą (`#playWig`), w trybie swobodnym na liście Polski, w Online na liście map. Nie należy do `CAMPAIGN_MAPS`, więc niczego nie odblokowuje i nie jest wymagana. Ma gwiazdki, rekord i liczy się do kariery.
- Kod: bloki `// ===== Wigilia: … =====`. `WIG_OBJ` (116 obiektów, bryły jako funkcje klocka), `wigBuildRoom()` (podłoga, dywan, ściany, kominek), `wigUpdate(dt,roundDt)` w `frame`, `wigReset()` na starcie każdej rundy. W kodzie wspólnym jest tylko warunek `mapId==='wigilia'`.
- Kolejka: `wig.train.mode` `jazda` → `slizg` (4 s) → `brak` → powrót po 14 s. Nie jest z klocków, nagrody 2000 zł, potem 1000 zł. Online stoi.
- Robot sprzątający korzysta z `chasers`: 1 od poz. 3 (Tornado od 2), drugi od poz. 5, w finale odjeżdża. Wyłącznik: `wig.robot=false`.
- Finał: po 8 misjach `finishT=20`, zegar stoi, po filmie `wigPortal.open()`. Wejście w kominek daje 5000 zł i kartę końcową. `wig.phase` czeka na `'kraina'`.
- Części ruchome: `wigParts` (przód wagonu to +Z). Haczyki, jeśli istnieją: `wigUpdateAnim(dt)`, `wigSound(nazwa,x,z)`, `wigEvent(nazwa,dane)` dla `reset`, `derail`, `respawn`, `treeFall`, `tableFall`, `lampOff`, `portalOpen`, `portalEnter`.
- Prześwit: `wigSee(shader)` wycina w szachownicę klocki i modele między kamerą a graczem, gdy zasłania go obiekt powyżej 300 klocków.
- Test: `node tools/wigilia.mjs`.

## Opowieść bacy (karty fabuły)
- Teksty: `BACA` w `index.html` (polski i angielski obok siebie, bez słownika i18n). Jeden tekst dla Dzika i Tornada. `ufo` ma dwie strony: koniec Świata i początek Podróży w czasie.
- `storyLines()` pokazuje tekst zdanie po zdaniu, dotknięcie odsłania całość. Bez nagrania zdania idą w tempie czytania, z nagraniem wchodzą razem z głosem.
- Głos: `audio/baca-*.mp3` (ElevenLabs v4, „Dziadek Wiktor”, plan Starter), po angielsku ten sam głos w plikach `-en`. `BACA_VOICE` trzyma plik i chwile startu zdań, więc po zmianie tekstu trzeba nagrać stronę od nowa i poprawić czasy.
- `storyTell()` puszcza głos, ognisko (`audio/ognisko.mp3`) i napisy, `bacaStop()` je zatrzymuje. Głos słucha „Dźwięku” i głośności ogólnej, ognisko także suwaka efektów. Muzyka pod głosem cichnie. Gdy pliku brakuje, zostają same napisy.
- Kliknięcia: `audio/klik.mp3` i `audio/start.mp3` (duże przyciski startu) w `menuTap()`.
- Baca opowiada tylko w grze, bez slajdów, za każdym razem (także po „Jeszcze raz”). Początki: Zakopane, Kołobrzeg, Gdańsk, Warszawa, Egipt, Pompeje, Rok 2050 (wywołanie w `startGame()`).
- Zakończenia: Warszawa, Nevada i Rok 2050. `epilogueRuns()` przejmuje koniec rundy: wynik jest zamrożony, pościg znika, gracz dalej rozwala, a po opowieści albo „Pomiń” `epilogueEnd()` woła `endGame()`. Wyjście z gry w tym czasie też od razu zapisuje wynik.

## Nagrane efekty (audio/, ElevenLabs, plan Starter)
- `BREAK_FILES` podmienia syntezę dla szkła, drewna, metalu, cegły, tynku, liści, śniegu, lamp, piasku i wody. Lekkie trafienie gra skrót 0,55 s, ciężkie całość. Suwak „Rozwałka”.
- `playFx(plik,x,z,głośność,przerwa,tempo,zasięg)` gra zdarzenie w świecie (auta, wybuchy, zawalenia, pociągi, syrena), najwyżej 9 naraz (gracz i bossowie do 14). Suwak „Efekty”.
- `cryOut()` to krzyki przechodniów: co 11–17 s ze słowami, co 6–12 s same okrzyki, nigdy podczas opowieści bacy. Polskie słowa (`krzyk-*`) na polskich mapach, angielskie (`cry-*`) w całej angielskiej wersji i czasem na mapach świata w polskiej.
- Pliki wczytują się po starcie pierwszej rundy. Bez pliku gra wraca do syntezy.

Muzyka: pętle `audio/muzyka-*.mp3` (Eleven Music) z dokładnym okresem w `MUSIC_LOOPS` i zapasem 0,2 s z obu stron pliku. `themeId()` wybiera utwór: menu, sklep, `boss` podczas walki (`bossFight()`), stałe utwory map z `MAP_MUSIC` (dinozaury, Nevada, Egipt i Rzym, Grunwald, Aurora, Japonia i Chiny) oraz `MAP_MIX` (Zakopane, Kołobrzeg, Gdańsk, Warszawa). Mapy z miksu i pozostałe mapy świata (`swiat`) w kolejnych rundach czasem grają wspólną „rozgrywkę”, losuje ją `drawMix()`. Poznań, Kraków, Wigilia, Kraina i Rok 2050 mają dawne utwory. Po rundzie `playJingle()` gra melodyjkę: wygrana (co najmniej jedna gwiazdka, 3 wersje) albo przegrana (bez gwiazdek lub przegrany pojedynek, 2 wersje). `drawJingles()` losuje je na początku rundy, inną niż ostatnio, i pobiera tylko wylosowane.

Postacie, drobiazgi i bossowie: `heroFx(nazwa)` gra dźwięki gracza (ryk, chrumkanie i galop dzika, wir i wyrzut tornada, poziom, misja, cios, skrzynia, bariera), a `playFx` dźwięki w miejscu na mapie. Nagrany wiatr (`wiatr.mp3`) jest zapętlony w `windStart()`. Dźwięki bossów są w `BOSS_FILES` i wczytują się tylko na ich mapie: czołg i śmigłowce (Warszawa), robot (Japonia), UFO (Nevada), dinozaury (Dolina), smok (Grunwald). Bez pliku gra wraca do syntezy.
