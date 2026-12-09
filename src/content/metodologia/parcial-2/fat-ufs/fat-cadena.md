---
titulo: Seguir la cadena en la FAT
tema: parcial-2/fat-ufs
orden: 1
reconocer: da la tabla FAT (o una lista de punteros como "0 - FIN - 9 - …") o una ruta, y pide los clusters del archivo, cuál es su primer cluster, dónde está un byte o cuántos clusters y accesos a la FAT hacen falta
resumen: Te dan una porción de la FAT; te piden la cadena del archivo, cuántos clusters ocupa o en cuál cae un byte.
trampas:
  - '**Una lista de punteros no es una cadena:** en `0 - FIN - 9 - 8 - …` la posición es el número de cluster y el valor es el siguiente (FAT[0] = 0, FAT[1] = FIN, FAT[2] = 9…).'
  - '**Si no te dan el primer cluster, se deduce:** un comienzo es un cluster ocupado al que ninguna entrada apunta. El archivo es la cadena con la cantidad de clusters que da su tamaño.'
  - '**Se cuentan los números, no las flechas:** el primer cluster cuenta y EOF no es un cluster.'
  - '**El bloque lógico cuenta desde 0:** el byte N está en el lógico N div tamaño de cluster.'
  - '**Con una ruta, primero se leen los directorios:** `C:\Win\lib.dll` son 2 directorios (raíz y Win) antes del archivo, un cluster cada uno si entran.'
  - '**A la FAT solo se va para saltar de cluster:** llegar al cluster lógico 1 cuesta 1 acceso; un directorio que entra en un cluster no cuesta ninguno.'
  - '**Las entradas que no aparecen en la cadena** son de otros archivos: no se suman.'
teoria:
  - entradas-de-directorio
  - la-tabla-fat
---

### Receta

1. **El primer cluster** está en la entrada de directorio del archivo. Si te dan una **ruta**, leé cada directorio desde la raíz (un cluster por directorio, si entra) hasta encontrar la entrada del archivo. **Si no te lo dan:** anotá todos los valores de la tabla; los clusters ocupados (ni 0, ni error) que no aparecen como valor son los comienzos. Seguí cada uno y quedate con la cadena de tamaño ÷ cluster clusters.
2. **Cada entrada de la FAT** guarda el siguiente cluster: FAT[n] = m. Seguí hasta EOF.
3. **Contá los números** de la cadena: esa es la cantidad de clusters.
4. **Un byte N** cae en el cluster lógico N div tamaño de cluster: es el que está en esa posición de la cadena, contando desde 0.
5. **Contá:** clusters leídos = directorios + el cluster del byte (los anteriores del archivo no se leen). Accesos a la FAT = saltos de la cadena hasta el cluster lógico (el lógico k cuesta k accesos).

### De dónde sale cada valor

|                      |                                                                                        |
| -------------------- | -------------------------------------------------------------------------------------- |
| primer cluster       | FAT no tiene inodos: el directorio guarda nombre, tamaño, atributos y el primero.      |
| `FAT[n] = siguiente` | Es una lista enlazada con los punteros juntos en una tabla aparte.                     |
| comienzo             | Nadie apunta al primer cluster: lo apunta la entrada de directorio, no la FAT.         |
| `N div cluster`      | Cada cluster guarda tantos bytes como mide; el cociente dice cuántos llenos hay antes. |

### Ejemplo chico

Clusters de 2 KiB. El archivo empieza en el cluster 7. ¿Dónde está el byte 5000?

```fat
titulo: Seguir la cadena hasta el byte 5000
tabla: { 3: 12, 4: 10, 7: 3, 9: EOF, 10: EOF, 12: 9 }
inicio: 7
bloque: 2048
byte: 5000
```

La cadena es 7 → 3 → 12 → 9: **4 clusters**. Las entradas 4 y 10 son de otro archivo.

**Sin el inicio:** los valores de la tabla son 12, 10, 3, 9 (y dos EOF). Los ocupados que no aparecen ahí son el **4** y el **7**: los dos comienzos. 4 → 10 tiene 2 clusters y 7 → 3 → 12 → 9 tiene 4, así que un archivo de 8 KiB (4 clusters de 2 KiB) empieza en el **7**.
