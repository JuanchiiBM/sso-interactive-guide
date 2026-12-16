import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import {
  armarParciales,
  examenesDeEnunciado,
  examenesDeFuente,
  ocultarExamenes,
  type EjercicioFuente,
} from './catalogo'

const DIR = 'src/content/ejercicios'
const ejercicios: EjercicioFuente[] = readdirSync(DIR, { recursive: true, encoding: 'utf8' })
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const fm = parse(
      readFileSync(join(DIR, f), 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/)![1],
    )
    return {
      id: f.replace(/\\/g, '/').replace(/\.md$/, ''),
      data: { ...fm, preguntas: fm.preguntas ?? [] },
    }
  })
const TEMAS = [
  ...[
    'arquitectura',
    'sistemas-operativos',
    'procesos',
    'planificacion',
    'hilos',
    'sincronizacion',
    'deadlock',
  ].map((t) => `parcial-1/${t}`),
  ...['memoria-real', 'memoria-virtual', 'filesystem', 'fat-ufs'].map((t) => `parcial-2/${t}`),
]
const parciales = armarParciales(ejercicios, TEMAS)

describe('citas de examen', () => {
  it('lee el prefijo de las preguntas, con uno o dos exámenes y aclaraciones', () => {
    expect(examenesDeEnunciado('(1P 1C2026 TM) ¿Qué…?')).toEqual(['1P 1C2026 TM'])
    expect(examenesDeEnunciado('(1R 2C2025, desarrollo 3) ¿…?')).toEqual(['1R 2C2025'])
    expect(examenesDeEnunciado('(1P 2C2025 TM, 1P 1C2026 TM) ¿…?')).toEqual([
      '1P 2C2025 TM',
      '1P 1C2026 TM',
    ])
    expect(examenesDeEnunciado('(2P 1C2025 TM; 2R 1C2026, single choice 3) ¿…?')).toEqual([
      '2P 1C2025 TM',
      '2R 1C2026',
    ])
    expect(examenesDeEnunciado('¿Sin cita?')).toEqual([])
  })

  it('lee la fuente de los ejercicios de parcial', () => {
    expect(examenesDeFuente('1° Parcial 1C2026 · TM')).toEqual(['1P 1C2026 TM'])
    expect(examenesDeFuente('1° Recuperatorio 2C2025')).toEqual(['1R 2C2025'])
    expect(examenesDeFuente('1° Parcial 1C2025 · TM y 1C2026 · TM')).toEqual([
      '1P 1C2025 TM',
      '1P 1C2026 TM',
    ])
    expect(examenesDeFuente('2° Parcial 1C2025 · TT')).toEqual(['2P 1C2025 TT'])
    expect(examenesDeFuente('2° Recuperatorio 2C2024')).toEqual(['2R 2C2024'])
    expect(examenesDeFuente('Guía de Ejercicios – Planificación (v.2C2026)')).toEqual([])
  })
})

const codigos = (numero: 1 | 2) => parciales.filter((p) => p.numero === numero).map((p) => p.codigo)

describe('los 30 parciales del relevamiento', () => {
  it('del 1er parcial son 14, en orden cronológico', () => {
    expect(codigos(1)).toEqual([
      '1P 1C2024 TM',
      '1P 1C2024 TT',
      '1P 1C2025 TM',
      '1P 1C2025 TT',
      '1R 1C2025 TM',
      '1R 1C2025 TT',
      '1P 2C2025 TM',
      '1P 2C2025 TT',
      '1R 2C2025',
      '1P 1C2026 TM',
      '1P 1C2026 TT',
      '1R 1C2026 TM',
      '1R 1C2026 TT',
      '1P 2C2026 TM',
    ])
  })

  it('del 2do parcial son 16, en orden cronológico', () => {
    expect(codigos(2)).toEqual([
      ...['1C2024', '2C2024', '1C2025', '2C2025', '1C2026'].flatMap((c) => [
        `2P ${c} TM`,
        `2P ${c} TT`,
        `2R ${c}`,
      ]),
      '2R 2C2026',
    ])
  })

  it('cada uno tiene teoría y práctica', () => {
    for (const p of parciales) {
      expect(p.teoria.length, p.codigo).toBeGreaterThan(0)
      expect(p.practica.length, p.codigo).toBeGreaterThan(0)
    }
  })

  it('ningún ejercicio de parcial ni pregunta de simulacro queda sin examen', () => {
    const enParciales = new Set(parciales.flatMap((p) => p.practica))
    const deParcial = ejercicios.filter(
      (e) => e.data.dificultad === 'parcial' && !e.id.includes('simulacro'),
    )
    expect(deParcial.filter((e) => !enParciales.has(e.id)).map((e) => e.id)).toEqual([])
    const teoria = new Set(
      parciales.flatMap((p) => p.teoria.map((t) => `${t.ejercicioId}#${t.indice}`)),
    )
    const preguntas = ejercicios
      .filter((e) => e.id.includes('simulacro'))
      .flatMap((e) => e.data.preguntas.map((_, i) => `${e.id}#${i}`))
    expect(preguntas.filter((q) => !teoria.has(q))).toEqual([])
  })

  it('lo que cita dos exámenes aparece en los dos', () => {
    const de = (codigo: string) => parciales.find((p) => p.codigo === codigo)!
    expect(de('1P 1C2025 TM').practica).toContain('hilos/ej-11')
    expect(de('1P 1C2026 TM').practica).toContain('hilos/ej-11')
  })

  it('la práctica va en el orden de los temas', () => {
    const orden = (id: string) => TEMAS.findIndex((t) => t.endsWith(`/${id.split('/')[0]}`))
    for (const p of parciales) {
      const temas = p.practica.map(orden)
      expect(temas, p.codigo).toEqual([...temas].sort((a, b) => a - b))
    }
  })
})

describe('2do parcial', () => {
  const de2 = (id: string, guia: string, dificultad = 'parcial', preguntas: string[] = []) => ({
    id,
    data: {
      tema: 'parcial-2/fat-ufs',
      fuente: { guia, numero: 1 },
      dificultad,
      preguntas: preguntas.map((enunciado) => ({ enunciado })),
    },
  })
  const segundo = armarParciales(
    [
      de2('fat-ufs/ej-30', '2° Recuperatorio 1C2025'),
      de2('fat-ufs/simulacro', 'Parciales 2024–2026 (teoría)', 'parcial', ['(2P 1C2025 TM) ¿…?']),
    ],
    ['parcial-2/fat-ufs'],
  )

  it('arma el número, el título y el id desde el código', () => {
    expect(
      segundo.map(({ codigo, titulo, numero, id }) => ({ codigo, titulo, numero, id })),
    ).toEqual([
      { codigo: '2P 1C2025 TM', titulo: '2° Parcial 1C2025 · TM', numero: 2, id: '2p-1c2025-tm' },
      { codigo: '2R 1C2025', titulo: '2° Recuperatorio 1C2025', numero: 2, id: '2r-1c2025' },
    ])
  })
})

describe('exámenes ocultos', () => {
  const visibles = ocultarExamenes(ejercicios, ['1P 2C2026 TM'])
  const citas = visibles.flatMap((e) => [
    ...examenesDeFuente(e.data.fuente.guia),
    ...e.data.preguntas.flatMap((q) => examenesDeEnunciado(q.enunciado)),
  ])

  it('no queda ni un ejercicio ni una pregunta que lo cite', () => {
    expect(citas).not.toContain('1P 2C2026 TM')
    expect(visibles.map((e) => e.id)).not.toContain('sincronizacion/ej-38')
  })

  it('lo que también cita otro examen se queda, con esa cita sola', () => {
    const q = visibles
      .find((e) => e.id === 'procesos/simulacro-1')!
      .data.preguntas.find((p) => p.enunciado.includes('Sobre los planificadores'))!
    expect(q.enunciado).toMatch(/^\(1P 2C2025 TM\) /)
  })

  it('su parcial desaparece y los demás quedan', () => {
    const quedan = armarParciales(visibles, TEMAS).filter((p) => p.numero === 1)
    expect(quedan).toHaveLength(13)
    expect(quedan.map((p) => p.codigo)).not.toContain('1P 2C2026 TM')
  })
})
