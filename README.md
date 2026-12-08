# Rozwałka: Dzik i Tornado

Przeglądarkowa gra 3D (three.js) w stylu voxel: grasz dzikiem albo trąbą powietrzną i rozwalasz miasteczko zbudowane z małych klocków.

- Cała gra jest w jednym pliku: `index.html` (three.js ładowany z CDN).
- Zagraj: https://tylkotak7.github.io/rozwalka/

## Mechanika
- Świat to tysiące voxeli (InstancedMesh), rozbite klocki stają się odłamkami z prostą fizyką.
- Obiekty mają wymagany poziom; rośniesz, zdobywając punkty za szkody (progi w `TH`).
- Duże budynki zapadają się, gdy zniszczysz ich odpowiednią część (`collapseAt`).
