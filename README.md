# LoveSong társkereső

Zenehallgatás alapú társkereső, fullstack webalkalmazás React és .NET alapokon

## Az alkalmazás futtatása

### Előzetes követelmények

Az alkalmazás futtatásához szükséges(ek) a Rider (vagy Visual Studio és Visual Studio Code) alkalmazás(ok). 
Az adatbázis elindításához az Microsft SQL Server 2022-re, vagy ennek konténerizál

### Az adatbázis elindítása

1. ```sudo docker start sqlserver```

### Az Essentia mikroszolgáltatás elindítása

1. Egy terminált nyissunk meg az ./EssentiaService mappából.
2. Buildeljük a következő paranccsal: ```sudo docker build -t essentia-service .```
3. Futtassuk a következő paranccsal: ```sudo docker run -p 5000:5000 essentia-service```

### A szerveroldali alkalmazás indítása

A Rider

### A kliensoldali alkalmazás elindítása

1. Egy terminált nyissunk meg az ./Frontend mappából.
2. Első indításkor: ```npm install```
3. A futtatás: ```npm run start```
