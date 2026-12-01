---
titulo: Contar accesos de una operación
tema: parcial-2/fat-ufs
orden: 10
reconocer: pide cuántos accesos a memoria y a disco hacen falta para guardar, copiar o migrar un archivo
resumen: Te dan una operación sobre un archivo; te piden los accesos a memoria y a disco, justificando cada estructura.
trampas:
  - '**Sin supuestos no hay cuenta:** ¿la FAT está en memoria?, ¿hay TLB?, ¿se lee el directorio? Escribilos antes de contar; si son razonables, te los toman.'
  - '**Leer una página son dos accesos** sin TLB: uno a la tabla de páginas y otro al frame.'
  - '**Páginas y bloques no son lo mismo:** el archivo se cuenta en páginas para leerlo de memoria y en bloques para escribirlo en disco.'
  - '**El bloque puede no estar en el enunciado:** sale de la FAT. Entradas = tamaño de la FAT / entrada (FAT32 → 4 B), y bloque = disco / entradas.'
teoria:
  - la-tabla-fat
  - entradas-de-directorio
---

### Receta

1. **Supuestos**, por escrito: dónde está la FAT, si hay TLB, si se lee o se escribe el directorio.
2. **Cantidades:** páginas = archivo / frame; bloques = archivo / bloque.
3. **Seguí el viaje del dato**, y por cada paso anotá estructura · memoria o disco · cantidad:
   - **leer** el archivo de memoria: tabla de páginas + frame, una vez por página;
   - **escribir** los datos: un acceso a disco por bloque;
   - **anotar** dónde quedó: la FAT (una entrada por bloque) o el inodo y sus bloques de punteros;
   - **nombre:** la entrada de directorio, una vez.
4. **Sumá** aparte los de memoria y los de disco.

### De dónde sale cada valor

|                         |                                                                                       |
| ----------------------- | ------------------------------------------------------------------------------------- |
| 2 accesos por página    | Sin TLB, la CPU traduce (tabla de páginas) y después lee el contenido (frame).        |
| 1 acceso por bloque     | El disco se escribe de a bloque: cada bloque del archivo es una escritura.            |
| FAT en memoria          | Encadenar un bloque es escribir su entrada en la tabla: acceso a memoria, no a disco. |
| 1 entrada de directorio | Ahí van el nombre y el primer cluster: se crea una vez para todo el archivo.          |

Si el enunciado pide "qué estructuras administrativas se accedieron", la respuesta es la misma tabla sin las cantidades.

### Ejemplo chico

Guardar un archivo de 8 KiB que está en memoria (frames de 2 KiB, sin TLB) en una FAT32 con clusters de 4 KiB y la FAT en memoria.

```pasos
titulo: Guardar 8 KiB en FAT32
pasos:
  - titulo: Supuestos y cantidades
    texto: 'Supongo la **FAT en memoria**, sin TLB, y que el directorio solo se escribe. El archivo son 8 KiB / 2 KiB = **4 páginas** y 8 KiB / 4 KiB = **2 bloques**.'
    grande: '**4 páginas** · **2 bloques**'
    resultado: 4 páginas, 2 bloques
  - titulo: Leer el archivo de memoria
    texto: 'Por cada página: un acceso a la **tabla de páginas** (traducir) y otro al **frame** (leer). 4 + 4 = **8** a memoria.'
    tabla:
      titulo: Accesos
      columnas: [Estructura, Dónde, Cantidad]
      filas:
        - [Tabla de páginas, memoria, 4]
        - [Frames del archivo, memoria, 4]
      marca: [0, 1]
    resultado: 8 a memoria
  - titulo: Escribir los bloques
    texto: 'Cada bloque del archivo es una escritura a disco: **2**.'
    tabla:
      titulo: Accesos
      columnas: [Estructura, Dónde, Cantidad]
      filas:
        - [Tabla de páginas, memoria, 4]
        - [Frames del archivo, memoria, 4]
        - [Bloques de datos, disco, 2]
      marca: 2
  - titulo: Encadenar en la FAT
    texto: 'Cada bloque necesita su entrada en la FAT, que está en memoria: **2** a memoria.'
    tabla:
      titulo: Accesos
      columnas: [Estructura, Dónde, Cantidad]
      filas:
        - [Tabla de páginas, memoria, 4]
        - [Frames del archivo, memoria, 4]
        - [Bloques de datos, disco, 2]
        - [Tabla FAT, memoria, 2]
      marca: 3
  - titulo: Crear la entrada de directorio
    texto: 'El nombre y el primer cluster van en la **entrada de directorio**, en disco: **1**.'
    tabla:
      titulo: Accesos
      columnas: [Estructura, Dónde, Cantidad]
      filas:
        - [Tabla de páginas, memoria, 4]
        - [Frames del archivo, memoria, 4]
        - [Bloques de datos, disco, 2]
        - [Tabla FAT, memoria, 2]
        - [Entrada de directorio, disco, 1]
      marca: 4
  - titulo: Sumar
    texto: 'Memoria: 4 + 4 + 2 = **10**. Disco: 2 + 1 = **3**.'
    grande: 'memoria **10** · disco **3**'
```
