import { expect, test } from 'bun:test'
import { Color, Position } from 'tsshogi'
import {
  buildMoves,
  detectDefinitions,
  parseDefinitionFile,
  recordDefinitions,
} from '../src/index.ts'
import { loadScanner } from '../src/wasm/index.ts'

const definitions = [
  { name: '居', placements: [], opponentStyle: 'ibisha' },
  { name: '振', placements: [], opponentStyle: 'furibisha' },
] as const
const grid = Array(9).fill('. . . . . . . . .').join('\n')
test('opponent_style is independent of side and validated', () => {
  const parse = (headers: string) =>
    parseDefinitionFile('=== name: 例\n' + headers + '\n' + grid)[0]
  expect(parse('side: furibisha\nopponent_style: ibisha')).toMatchObject({
    side: 'furibisha',
    opponentStyle: 'ibisha',
  })
  expect(parse('')?.opponentStyle).toBeNull()
  expect(() => parse('opponent_style: invalid')).toThrow(/opponent_style/)
  expect(() =>
    parseDefinitionFile('=== name: 分類\ncategory: true\nopponent_style: ibisha'),
  ).toThrow(/category/)
})

test('only the opposing rook determines the condition, mirrored for White', async () => {
  const opts = { moverOnly: true }
  const usis = ['7g7f', '3c3d', '2h5h', '8b3b', '2g2f']
  const expected = [
    ['居', Color.BLACK, 1],
    ['居', Color.WHITE, 2],
    ['振', Color.WHITE, 4],
    ['振', Color.BLACK, 5],
  ]
  const labels = (hits: ReturnType<typeof recordDefinitions>) =>
    hits.map((h) => [h.definition.name, h.side, h.ply])
  expect(labels(recordDefinitions(definitions, buildMoves(usis), opts))).toEqual(expected)
  const scan = (await loadScanner()).compile(definitions)
  try {
    expect(labels(scan.record(usis, opts))).toEqual(expected)
  } finally {
    scan.release()
  }
})

test.each(['9', '1+r7'])('no unpromoted opposing rook on the board (%s)', (rank) => {
  const position = Position.newBySFEN(`4k4/${rank}/9/9/9/9/9/7R1/4K4 b - 1`)
  if (position === null) throw new Error('invalid test position')
  expect(detectDefinitions(definitions, position, Color.BLACK)).toEqual([])
  expect(detectDefinitions([{ name: '任意', placements: [] }], position, Color.BLACK)).toHaveLength(
    1,
  )
})
