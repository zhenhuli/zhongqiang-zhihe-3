export interface SudokuCell {
  value: number
  isFixed: boolean
  isError: boolean
  row: number
  col: number
}

export interface SudokuBoard {
  cells: SudokuCell[][]
  solution: number[][]
}

export interface LevelData {
  id: number
  name: string
  difficulty: string
  initialBoard: number[][]
  solution: number[][]
  isTutorial: boolean
  tutorialSteps?: TutorialStep[]
}

export interface TutorialStep {
  step: number
  row: number
  col: number
  value: number
  hint: string
  explanation: string
}

export function isValidPlacement(board: number[][], row: number, col: number, num: number): boolean {
  for (let x = 0; x < 9; x++) {
    if (board[row][x] === num && x !== col) return false
  }

  for (let x = 0; x < 9; x++) {
    if (board[x][col] === num && x !== row) return false
  }

  const startRow = Math.floor(row / 3) * 3
  const startCol = Math.floor(col / 3) * 3
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const checkRow = startRow + i
      const checkCol = startCol + j
      if (board[checkRow][checkCol] === num && (checkRow !== row || checkCol !== col)) {
        return false
      }
    }
  }

  return true
}

export function isBoardComplete(board: number[][]): boolean {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === 0 || !isValidPlacement(board, row, col, board[row][col])) {
        return false
      }
    }
  }
  return true
}

export function createBoard(initialData: number[][], solution: number[][]): SudokuBoard {
  const cells: SudokuCell[][] = []
  for (let row = 0; row < 9; row++) {
    cells[row] = []
    for (let col = 0; col < 9; col++) {
      cells[row][col] = {
        value: initialData[row][col],
        isFixed: initialData[row][col] !== 0,
        isError: false,
        row,
        col
      }
    }
  }
  return { cells, solution }
}

export function getAvailableNumbers(board: number[][], row: number, col: number): number[] {
  const available: number[] = []
  for (let num = 1; num <= 9; num++) {
    if (isValidPlacement(board, row, col, num)) {
      available.push(num)
    }
  }
  return available
}

export function getSameNumberPositions(board: number[][], num: number): { row: number; col: number }[] {
  const positions: { row: number; col: number }[] = []
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === num) {
        positions.push({ row, col })
      }
    }
  }
  return positions
}
