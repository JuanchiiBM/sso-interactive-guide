---
titulo: Cuentas en FAT
tema: parcial-2/fat-ufs
orden: 2
reconocer: pide el tamaño de la tabla FAT, el FS máximo, el espacio asignado o la fragmentación
resumen: Te dan la versión de FAT, el cluster y el disco; te piden tamaños.
trampas:
  - '**El FS real no es el disco:** es el mínimo entre el teórico y la partición.'
  - '**El tamaño de entrada sale del nombre:** FAT12 → 12 bits = 1,5 B, FAT16 → 16 bits = 2 B, FAT32 → 32 bits = 4 B.'
  - '**Una porción de la FAT** son entradas × tamaño de **entrada** (11 entradas de FAT32 = 44 B), no × cluster.'
  - '**FAT32 usa 28 bits**, aunque cada entrada ocupe 4 B.'
  - '**GiB, no GB:** 1 GiB = 2<sup>30</sup>; 1 GB = 10<sup>9</sup>.'
teoria:
  - versiones-bits-por-entrada
  - cuentas-en-fat
---

### Receta

| Pregunta              | Cuenta                                                            |
| --------------------- | ----------------------------------------------------------------- |
| FS teórico            | 2<sup>bits</sup> × cluster (FAT12 = 12, FAT16 = 16, FAT32 = 28)   |
| FS real               | mínimo(teórico, partición)                                        |
| Tamaño de la tabla    | clusters del FS real × tamaño de entrada (bits de la versión / 8) |
| Espacio asignado      | clusters del archivo × tamaño de cluster                          |
| Fragmentación interna | asignado − tamaño real del archivo                                |

### De dónde sale cada valor

|                    |                                                                                                                         |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `2^bits × cluster` | Hay una entrada por cluster: con b bits se numeran 2<sup>b</sup> clusters.                                              |
| tamaño de entrada  | El número de la versión son los bits de cada entrada: FAT16 → 16 bits = 2 B. FAT32 ocupa 4 B aunque direccione 28 bits. |
| `mínimo(…)`        | No se puede direccionar más disco del que hay, ni más del que numeran las entradas.                                     |
| asignado           | Se asignan clusters enteros: el último puede quedar a medias.                                                           |

Cluster más grande: tabla más chica, pero más fragmentación interna.

### Ejemplo chico

FAT16 con clusters de 4 KiB en un disco de 512 MiB, y un archivo de 10.000 B.

```pasos
titulo: Cuentas en una FAT16
pasos:
  - titulo: FS teórico
    texto: 'FAT16 numera 2¹⁶ clusters de 2¹² B: 2²⁸ = **256 MiB**.'
    grande: '2¹⁶ × 2¹² = 2²⁸ = **256 MiB**'
    resultado: teórico 256 MiB
  - titulo: FS real
    texto: 'No puede direccionar más de lo que numera: el mínimo entre 256 MiB y el disco de 512 MiB es **256 MiB**.'
    grande: 'mín(256 MiB, 512 MiB) = **256 MiB**'
    resultado: real 256 MiB
  - titulo: Tamaño de la tabla
    texto: 'FAT16 → cada entrada mide 16 bits = **2 B**. Una entrada por cluster del FS real: 2¹⁶ × 2 B = **128 KiB**.'
    grande: '2¹⁶ entradas × 2 B = **128 KiB**'
    resultado: tabla 128 KiB
  - titulo: Espacio asignado
    texto: 'Se asignan clusters enteros: 10.000 / 4096 = 2,44 → **3 clusters** = 12.288 B.'
    grande: '3 clusters × 4 KiB = **12.288 B**'
    resultado: asignado 12.288 B
  - titulo: Fragmentación interna
    texto: 'Lo que sobra del último cluster: 12.288 − 10.000 = **2.288 B**.'
    grande: '12.288 − 10.000 = **2.288 B**'
```
