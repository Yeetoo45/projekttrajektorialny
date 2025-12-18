# Trajectory Generator - Instrukcja uruchomienia

## Wymagania
- Docker Desktop
- Java 11+
- IntelliJ IDEA (lub inny IDE)

---

## Krok 1: Pobierz dane OSM Małopolski

```powershell
# Utwórz katalogi
mkdir -p ors-data/files

# Pobierz dane Małopolski (~95MB)
Invoke-WebRequest -Uri "https://download.geofabrik.de/europe/poland/malopolskie-latest.osm.pbf" -OutFile "ors-data/files/malopolskie.osm.pbf"
```

---

## Krok 2: Zbuduj obraz Docker ORS

```powershell
docker build -f Dockerfile.ors -t ors-malopolska .
```

> **Uwaga:** Budowanie trwa kilka sekund. Obraz zawiera dane Małopolski.

---

## Krok 3: Uruchom kontener ORS

```powershell
docker run -d -p 8080:8082 --name ors-malopolska-container ors-malopolska
```

Poczekaj ~2 minuty na budowę grafów routingu. Sprawdź status:

```powershell
docker logs ors-malopolska-container --tail 10
```

ORS jest gotowy gdy zobaczysz wszystkie 3 profile:
```
[1] Profile: 'driving-car', Edges: 689082
[2] Profile: 'foot-walking', Edges: 1129376
[3] Profile: 'cycling-regular', Edges: 1107286
bounds:19.0589264,21.4403995,49.196875,50.5541784
```

> **Uwaga:** Budowa grafów dla 3 profili zajmuje ~3-5 minut.

---

## Krok 4: Uruchom generator trajektorii

1. Otwórz projekt w IntelliJ IDEA
2. Uruchom `pl.edu.agh.aolesek.bts.trajectory.gui.GUI`
3. Kliknij "Run generator"

---

## Zatrzymanie i restart

```powershell
# Zatrzymaj kontener
docker stop ors-malopolska-container

# Uruchom ponownie
docker start ors-malopolska-container

# Usuń kontener (jeśli potrzeba przebudowy)
docker rm ors-malopolska-container
```

---

## Pliki konfiguracyjne

| Plik | Opis |
|------|------|
| `config.cfg` | Główna konfiguracja (URL API, profile) |
| `ors-data/ors-config.yml` | Konfiguracja ORS (plik OSM, profile routingu) |
| `Dockerfile.ors` | Definicja obrazu Docker ORS |
| `profiles/*.json` | Profile użytkowników z zainteresowaniami |
| `startpoints.txt` | Punkty startowe trajektorii |

---

## Rozwiązywanie problemów

### ORS nie odpowiada
```powershell
docker logs ors-malopolska-container --tail 30
```

### Brak POI / "An error occurred while searching POIs"
To jest problem z **rate-limitingiem publicznego Overpass API**. Rozwiązania:

1. **Poczekaj 5-10 minut** - API się odblokuje
2. **Zmniejsz liczbę profili** - usuń część plików z `profiles/`
3. **Uruchom ponownie** - niektóre profile mogą zadziałać

### Błąd routingu HTTP 400
Sprawdź czy ORS ma wszystkie 3 profile (driving-car, foot-walking, cycling-regular):
```powershell
docker logs ors-malopolska-container | Select-String "Profile:"
```

### Błąd "at least 1 poi for planner"
Profil nie znalazł żadnych POI z powodu rate-limitingu Overpass. Poczekaj i spróbuj ponownie.
