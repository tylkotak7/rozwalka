# Rozwałka: Dzik i Tornado

Przeglądarkowa gra 3D (three.js) w stylu voxel: grasz dzikiem albo trąbą powietrzną i rozwalasz miasteczko zbudowane z małych klocków.

- Cała gra jest w jednym pliku: `index.html` (three.js ładowany z CDN).
- Zagraj: https://tylkotak7.github.io/rozwalka/

## Mechanika
- Świat to tysiące voxeli (InstancedMesh), rozbite klocki stają się odłamkami z prostą fizyką.
- Obiekty mają wymagany poziom; rośniesz, zdobywając punkty za szkody (progi w `TH`).
- Duże budynki zapadają się, gdy zniszczysz ich odpowiednią część (`collapseAt`).

## Efekty rozwałki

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
