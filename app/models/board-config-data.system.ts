export interface BoardConfigData {
  boardHeight: number
  boardWidth: number
  tileHeight: number
  unusedViewportHeight: number
  difficultyOptions: Array<{ key: string; value: number }>
}
