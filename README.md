# LoveSong társkereső

Zenehallgatás alapú társkereső, fullstack webalkalmazás React és .NET alapokon

## Az alkalmazás futtatása

### Előzetes követelmények

- **.NET SDK 10** és Rider (vagy Visual Studio) a szerveroldalhoz.
- **Node.js** (az `npm`-hez) a kliensoldalhoz (npm: '11.19.1', node: '24.22.3' verziókkal biztosan működik).
- **Docker** az Essentia mikroszolgáltatáshoz.
- **Microsoft SQL Server 2022** (vagy konténerizált változata). A repóban lévő alapértelmezett kapcsolat egy privát Azure adatbázisra mutat, amit nem érsz el, szóval használj helyi SQL Servert.
- **Spotify**, **Groq** és **Resend** fiókok és API kulcsok a teljes funkcionalitáshoz.

### 1. Konfiguráció kitöltése (`appsettings.json`)

Nyisd meg a `BackEnd/WebApi/appsettings.json` fájlt. Minden érték `insert_your_..._here` helyőrzővel van kitöltve, ezeket ki **kell** cserélni, különben a backend nem indul el. Az adatbázis-kapcsolat az, ami az indulást blokkolja.

- `ConnectionStrings:DefaultConnection` – a saját SQL Serveredre mutasson.
- `JWT:Secret` – minimum 32 karakter hosszú, véletlenszerű karakterlánc.
- `Spotify`, `Groq`, `Resend` – saját kulcsaid.
- Helyi, Dockerben futó SQL Serverhez a `DefaultConnection` erre kell, hogy állítva legyen:

```
Server=localhost,1433;Database=lovesong-db;User Id=sa;Password=YourStrong!Pass1;TrustServerCertificate=True;Encrypt=False;MultipleActiveResultSets=true;
```

### 2. Az adatbázis elindítása

Hozz létre egy új SQL Server konténert a következőképp egy terminálból:
```bash
docker run -e "ACCEPT_EULA=Y" -e "MSSQL_SA_PASSWORD=YourStrong!Pass1" -p 1433:1433 --name sqlserver -d mcr.microsoft.com/mssql/server:2022-latest
```
Ha már van `sqlserver` nevű konténered, nem kell újat létrehozni, csak indítsd el: `docker start sqlserver`.


### 3. Az Essentia mikroszolgáltatás elindítása

Nyiss egy terminált az EssentiaService mappából és futtasd a következőt:
```bash
docker build -t essentia-service .
docker run -p 5000:5000 essentia-service
```

### 4. A szerveroldali alkalmazás indítása

Az adatbázis táblák frissítéséhez futtasd az alábbi parancsokat a BackEnd mappából:
```
dotnet tool install --global dotnet-ef
```
Vagy a `BackEnd/WebApi` mappából futtasd ezt a parancsot:
```bash
dotnet ef database update
dotnet run --launch-profile https
```
Vagy nyisd meg a `BackEnd/BackEnd.slnx` fájlt Riderben, és futtasd a `WebApi` projektet.
A `https://127.0.0.1:7160` címen fut. A Swagger a `https://127.0.0.1:7160/swagger` címen érhető el.

### 5. A kliensoldali alkalmazás elindítása

Nyiss egy terminált a `FrontEnd` mappából és futtasd a következő parancsokat:
```bash
npm install
npm run start
```
A `https://localhost:5175` címen nyitható meg.
Az adatbázis üres, így az ajánlás működésének megtekintéséhez több fiókot érdemes regisztrálni, mivel nincs email megerősítés, így hamis fiókokat is létre lehet hozni.