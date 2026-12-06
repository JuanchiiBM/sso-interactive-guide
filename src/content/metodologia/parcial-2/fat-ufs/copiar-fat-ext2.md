---
titulo: Copiar un archivo de FAT a ext2
tema: parcial-2/fat-ufs
orden: 11
reconocer: muestra la tabla FAT, el contenido de los bloques y un inodo a medio llenar, y pide completarlo al copiar el archivo a ext2
resumen: Te dan una FAT dibujada y los primeros punteros del inodo destino; te piden los tamaños, los punteros del inodo y el contenido de los bloques nuevos.
trampas:
  - '**Los tamaños están en el dibujo:** "contiene todos sus dígitos" quiere decir que los dígitos hexa del puntero dan su tamaño; "ASCII de 8 bits" quiere decir que un bloque lleno de texto mide tantos bytes como caracteres.'
  - '**Un cluster con error o de otra cadena no se copia:** se copia solo lo que está en la cadena desde el primer cluster hasta FIN.'
  - '**El bloque de punteros se toma antes que su dato:** cuando se acaban los directos, el siguiente bloque libre es para el IS, y recién el próximo es el dato.'
  - '**En el bloque de punteros van números de ext2:** el puntero lleva al bloque nuevo donde quedó el dato, no al cluster de la FAT de donde vino.'
teoria:
  - la-tabla-fat
  - el-inodo
---

### Receta

1. **Tamaños:** puntero = dígitos hexa × 4 bits; bloque = caracteres de un bloque lleno × 1 B. Punteros por bloque = bloque / puntero.
2. **Cadena FAT:** desde el primer cluster hasta FIN. La cantidad de números es la cantidad de bloques de datos a copiar.
3. **Bloques nuevos en ext2:** desde el primer libre, en orden ascendente, en el orden en que se necesitan.
   - Los primeros datos van a los **directos**.
   - Cuando se acaban, el próximo libre es el **bloque de punteros del IS**, y los datos siguen después.
   - Lo que no se usa (por ejemplo, el ID) queda vacío.
4. **Contenido de los bloques:** el bloque del IS guarda los números de los bloques de datos ext2 que apunta; cada bloque de datos guarda el contenido de su cluster.

### De dónde sale cada valor

|                       |                                                                                                       |
| --------------------- | ----------------------------------------------------------------------------------------------------- |
| dígitos × 4           | Cada dígito hexa son 4 bits. Si dice "todos sus dígitos", los ceros de adelante cuentan.              |
| caracteres = bytes    | ASCII de 8 bits: un carácter, un byte. El bloque que se ve lleno mide eso.                            |
| primer libre          | Si dice "los primeros 100 bloques en uso" y numera desde 1, el primer libre es el 101 = 65h.          |
| IS antes que el dato  | Para guardar el dato que no entra en los directos, el SO primero necesita dónde anotar su puntero.    |
| números ext2 en el IS | Los punteros del inodo y del IS son del filesystem destino; los clusters de la FAT son de otro disco. |

### Ejemplo chico

El inodo destino tiene **2 directos** y un IS; el primero ya apunta a `0040h`. Un bloque lleno muestra `SISTEMAS`. En la FAT, el archivo arranca en el cluster 2: FAT[2] = 3, FAT[3] = 6, FAT[6] = 7, FAT[7] = FIN.

```pasos
titulo: Copiar 4 clusters a ext2
pasos:
  - titulo: Tamaños
    texto: '`0040h` tiene 4 dígitos hexa: 16 bits = **2 B**. `SISTEMAS` son 8 caracteres: bloque de **8 B**. Entran 8 / 2 = **4 punteros** por bloque.'
    grande: 'puntero **2 B** · bloque **8 B** · **4** punteros'
    resultado: 4 punteros por bloque
  - titulo: Cadena FAT
    texto: 'Desde el 2: 2 → 3 → 6 → 7 → FIN. Son **4 bloques de datos** para copiar.'
    tabla:
      titulo: Tabla FAT
      columnas: [Cluster, '2', '3', '6', '7']
      filas:
        - [Siguiente, '3', '6', '7', FIN]
    resultado: 4 datos
  - titulo: Directos
    texto: 'Los 2 primeros datos van a los directos, en orden desde el primer libre: el cluster 2 al **40h** y el 3 al **41h**.'
    tabla:
      titulo: Inodo destino
      columnas: [Puntero, Bloque ext2, Dato]
      filas:
        - [PD, 40h, cluster 2]
        - [PD, 41h, cluster 3]
        - [IS, '?', '']
      marca: [0, 1]
  - titulo: El IS se toma antes que su dato
    texto: 'No quedan directos. El próximo libre, **42h**, es el bloque de punteros del IS. Los datos siguen después: el cluster 6 va al **43h** y el 7 al **44h**.'
    tabla:
      titulo: Inodo destino
      columnas: [Puntero, Bloque ext2, Dato]
      filas:
        - [PD, 40h, cluster 2]
        - [PD, 41h, cluster 3]
        - [IS, 42h, punteros]
      marca: 2
    resultado: IS en 42h
  - titulo: Contenido del bloque del IS
    texto: 'El 42h guarda números **de ext2**: `0043h` y `0044h`, no los clusters 6 y 7 de la FAT. Los otros 2 lugares quedan sin usar.'
    tabla:
      titulo: Bloque 42h (IS)
      columnas: [Entrada, Apunta a]
      filas:
        - ['0', 0043h]
        - ['1', 0044h]
        - ['2', —]
        - ['3', —]
      marca: [0, 1]
    grande: 'IS → **0043h**, **0044h**'
```
