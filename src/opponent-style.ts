import { Color, PieceType, Square } from 'tsshogi'
import type { FormationSide } from './definition.ts'
import { PieceInSquares } from './requirements.ts'

// 定義を先手から見たとき、相手の飛車の初期位置は8二。
// 相手自身から見た1〜4筋が居飛車、5〜9筋が振り飛車。後手の定義は要件が反転する。
const staticRook = new PieceInSquares(
  Square.all.filter((sq) => sq.file >= 6),
  [PieceType.ROOK],
  Color.WHITE,
)
const rangingRook = new PieceInSquares(
  Square.all.filter((sq) => sq.file <= 5),
  [PieceType.ROOK],
  Color.WHITE,
)

export function opponentRookRequirement(style?: FormationSide): PieceInSquares | undefined {
  if (style === 'ibisha') return staticRook
  if (style === 'furibisha') return rangingRook
  return undefined
}
