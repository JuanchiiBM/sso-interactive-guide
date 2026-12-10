---
titulo: Traducir con paginación jerárquica
tema: parcial-2/memoria-virtual
orden: 6
reconocer: da una tabla de 1er nivel que apunta a tablas de 2do nivel (a veces con TLB y bitmap de frames) y pide la DF, los PF o los accesos a memoria
resumen: Te dan una DL en hexa y las tablas de dos niveles; te piden la DF, si hay page fault y cuántos accesos hacen falta.
trampas:
  - '**La DL se corta en 3, no en 2:** 1er nivel | 2do nivel | offset. Si el enunciado dice "igual cantidad de bits", los bits que no son offset se reparten a la mitad.'
  - '**Las entradas de 1er nivel dicen qué tabla usar:** no son frames.'
  - '**Con P = 0, el frame de la tabla es basura:** es un PF y el frame nuevo sale del bitmap (el primero libre), no de la tabla.'
  - '**Una entrada de la TLB de otro proceso no sirve:** la página tiene que coincidir y además el proceso.'
  - '**Accesos sin TLB = niveles + 1:** con dos niveles son TP1, TP2 y el dato. Con un hit en la TLB solo queda el dato.'
teoria:
  - paginación-jerárquica
  - tlb
  - atención-de-un-page-fault
---

### Receta

1. **Cortá la DL:** offset = log₂(tamaño de página) bits. Los bits de 1er nivel salen de la cantidad de entradas de la tabla de 1er nivel (256 → 8 bits). En hexa, cada dígito son 4 bits.
2. **TLB:** ¿está esa página **de ese proceso**? Si está, es un hit: tenés el frame y saltás al paso 5.
3. **Si es un miss:** TP1[1er campo] te dice dónde empieza la tabla de 2do nivel. TP2[2do campo] da el frame y la P.
4. **Si P = 0, es un PF:** el frame lo da el bitmap (el primero libre en el orden que pida el enunciado), y ese bit pasa a 1. Recién si no hay ninguno libre, corre el algoritmo de reemplazo. La página entra a la TLB con su proceso.
5. **DF = frame | offset:** se pega el frame adelante del offset.

### De dónde sale cada valor

|                       |                                                                                                |
| --------------------- | ---------------------------------------------------------------------------------------------- |
| tres campos en la DL  | La tabla se parte en dos niveles: un índice por nivel, más el offset dentro de la página.      |
| entradas de 1er nivel | Cada una apunta al comienzo de una tabla de 2do nivel; solo están en memoria las que se usan.  |
| bitmap de frames      | Un bit por frame (1 ocupado, 0 libre): es lo que mira el SO para elegir dónde cargar en un PF. |
| columna de proceso    | Sin ella, la TLB tendría que vaciarse en cada cambio de proceso.                               |

### Ejemplo chico

DL de 16 bits: 1er nivel (4) | 2do nivel (4) | offset (8): el 1er dígito hexa es el 1er nivel, el 2do es el 2do nivel y los dos últimos son el offset. Ejecuta A. La TLB tiene (12 → 09, A) y (3A → 05, B). TP1[3] apunta a una tabla de 2do nivel donde la entrada A tiene frame 07 y P = 0. El bitmap tiene F04 = 1, F05 = 1, F06 = 0. Cambiá de pestaña para ver un hit y un page fault.

```pasos
titulo: Traducir con dos niveles
variantes:
  - nombre: Hit en la TLB (127Fh)
    pasos:
      - titulo: Cortar la DL
        texto: '127Fh = **1** | **2** | **7F**: la página es la **12**, y el offset, 7F.'
        grande: '**1** | **2** | **7F**'
        resultado: [página 12, offset 7F]
      - titulo: TLB
        texto: 'Está la 12 y es **de A**: es un hit, con el frame 09. No se leen las tablas.'
        tabla:
          titulo: TLB
          columnas: [Pág, Frame, Proceso]
          filas: [['12', '09', A], ['3A', '05', B]]
          marca: 0
          foco: 1
        chequeo: { ok: true, texto: '12 de A: hit' }
        resultado: ✓ frame 09
      - titulo: DF
        texto: 'DF = frame | offset = 09 | 7F = **097Fh**. Hubo 1 acceso a memoria: el del dato.'
        grande: '09 | 7F = **097Fh**'
  - nombre: Page fault (3A10h)
    pasos:
      - titulo: Cortar la DL
        texto: '3A10h = **3** | **A** | **10**: la página es la **3A**, y el offset, 10.'
        grande: '**3** | **A** | **10**'
        resultado: [página 3A, offset 10]
      - titulo: TLB
        texto: 'Está la 3A, pero es **de B**: para A es un miss.'
        tabla:
          titulo: TLB
          columnas: [Pág, Frame, Proceso]
          filas: [['12', '09', A], ['3A', '05', B]]
          marca: 1
          foco: 2
        chequeo: { ok: false, texto: '3A es de B: miss' }
      - titulo: Las dos tablas
        texto: 'TP1[3] da la tabla de 2do nivel (1er acceso). TP2[A] tiene frame 07 pero **P = 0** (2do acceso): es un PF, y el 07 no sirve.'
        tabla:
          titulo: TP 2do nivel de la entrada 3
          columnas: [Pág, Frame, P]
          filas: [['9', '02', 1], ['A', '07', 0]]
          marca: 1
          foco: 2
        chequeo: { ok: false, texto: 'P = 0: PF' }
      - titulo: Bitmap
        texto: 'El primer frame libre es el **06**: pasa a 1, la página entra ahí y la TLB suma (3A → 06, A).'
        tabla:
          titulo: Bitmap de frames
          columnas: [F04, F05, F06]
          filas: [[1, 1, 0]]
          marca: 0
          foco: 2
        resultado: frame 06
      - titulo: DF
        texto: 'DF = 06 | 10 = **0610h**. Accesos: TP1, TP2 y el dato (más el reintento de la traducción después del PF).'
        grande: '06 | 10 = **0610h**'
```
