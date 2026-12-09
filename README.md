# Csomagkezelő rendszer

Egyetemi projekt: ASP.NET Core Web API backend (.NET 10) és React + Vite frontend.
## Indítás

## Szükséges eszközök

- .NET 10 SDK (vagy Visual Studio 2026, webes fejlesztés workloaddal)
- SQL Server Express LocalDB (`MSSQLLocalDB`)
- Node.js 24 LTS és npm

## Backend indítása

A projekt gyökeréből:

```powershell
dotnet tool restore
dotnet ef database update --project backend/Csomagkuldo
dotnet run --project backend/Csomagkuldo --launch-profile https
```

- Az API címe: `https://localhost:7259/api`
- Az első `database update` létrehozza a `Csomagkezelo_Uj` adatbázist LocalDB-ben.
- Ha a böngésző nem fogadja el a tanúsítványt: `dotnet dev-certs https --trust`

**Visual Studióból:** nyisd meg a `backend/Csomagkuldo/Csomagkuldo.slnx` fájlt, a Package Manager Console-ban futtasd az `Update-Database` parancsot, majd indítsd a projektet a **https** profillal.

## Frontend indítása

Egy másik terminálban:

```powershell
cd frontend
npm install
npm run dev
```

- Megnyitás: `http://localhost:5173`. A port rögzített, mert a backend CORS-beállítása ezt engedi.
- Eltérő API-címhez a `VITE_API_URL` környezeti változó használható.

## Asztali alkalmazásként (PWA)

A backend fusson, majd:

```powershell
cd frontend
npm install
npm run build
npm run preview
```

Chrome-ban vagy Edge-ben a `http://localhost:5173` oldalon kattints a címsor jobb szélén a telepítés ikonra (Edge-ben: ⋯ → Alkalmazások → Az oldal telepítése alkalmazásként). Ezután külön ablakban fut, és a Start menüből is indítható. A telepített app is a `http://localhost:5173` címet nyitja meg, ezért használat közben az `npm run preview` (vagy az `npm run dev`) és a backend is fusson.

## Tesztek

### Backend

A projekt gyökeréből:

```powershell
dotnet test backend/Csomagkuldo/Csomagkuldo.slnx
```

A tesztek LocalDB-n futnak, minden futás saját `Csomagkezelo_Tests_<azonosító>` adatbázist hoz létre, és a végén törli. A fejlesztői adatbázist nem érintik.

### Frontend

```powershell
cd frontend
npm test
```

- Csak a unit tesztek: `npm run test:unit`
- Csak az integrációs tesztek: `npm run test:integration`
- Figyelő módban, mentésre újrafutva: `npm run test:watch`

A frontendtesztekhez nem kell futó backend.
