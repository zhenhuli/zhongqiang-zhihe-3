import { useState, useEffect, useCallback } from 'react'
import { View, Text, Button } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { getCurrentInstance } from '@tarojs/taro'
import { getLevelById } from '@/data/levels'
import { SudokuBoard, SudokuCell, createBoard, isBoardComplete, isValidPlacement } from '@/utils/sudoku'
import { completeLevel, saveGameState, clearGameState, getGameState } from '@/utils/storage'
import './index.scss'

export default function Game() {
  const [levelId, setLevelId] = useState(1)
  const [board, setBoard] = useState<SudokuBoard | null>(null)
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null)
  const [startTime, setStartTime] = useState<number>(Date.now())
  const [elapsedTime, setElapsedTime] = useState(0)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [isComplete, setIsComplete] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [isTutorialMode, setIsTutorialMode] = useState(false)
  const [currentTutorialStep, setCurrentTutorialStep] = useState(0)
  const [showTutorialHint, setShowTutorialHint] = useState(false)
  const [sameNumberCells, setSameNumberCells] = useState<{ row: number; col: number }[]>([])

  useEffect(() => {
    const instance = getCurrentInstance()
    const params = instance?.router?.params
    const id = params?.levelId ? parseInt(params.levelId, 10) : 1
    setLevelId(id)
    initGame(id)
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      if (!isComplete) {
        setElapsedTime(Math.floor((Date.now() - startTime) / 1000))
      }
    }, 1000)

    return () => clearInterval(timer)
  }, [startTime, isComplete])

  const initGame = (id: number) => {
    const level = getLevelById(id)
    if (!level) return

    const savedState = getGameState()
    let initialBoard: SudokuBoard

    if (savedState && savedState.levelId === id) {
      initialBoard = createBoard(savedState.board, level.solution)
      setStartTime(savedState.startTime)
      setHintsUsed(savedState.hintsUsed)
    } else {
      initialBoard = createBoard(level.initialBoard, level.solution)
      setStartTime(Date.now())
      setHintsUsed(0)
    }

    setBoard(initialBoard)
    setIsComplete(false)
    setShowModal(false)
    setSelectedCell(null)
    setSameNumberCells([])

    if (level.isTutorial && level.tutorialSteps) {
      setIsTutorialMode(true)
      setCurrentTutorialStep(0)
      setShowTutorialHint(true)
    } else {
      setIsTutorialMode(false)
    }
  }

  const handleCellClick = (cell: SudokuCell) => {
    if (cell.isFixed || isComplete) return

    if (isTutorialMode) {
      const level = getLevelById(levelId)
      const tutorialSteps = level?.tutorialSteps
      if (tutorialSteps && currentTutorialStep < tutorialSteps.length) {
        const step = tutorialSteps[currentTutorialStep]
        if (cell.row !== step.row || cell.col !== step.col) {
          Taro.showToast({
            title: '请按提示选择正确的格子',
            icon: 'none'
          })
          return
        }
      }
    }

    setSelectedCell({ row: cell.row, col: cell.col })

    if (cell.value !== 0) {
      const sameCells = getSameNumberPositions(cell.value)
      setSameNumberCells(sameCells)
    } else {
      setSameNumberCells([])
    }
  }

  const getSameNumberPositions = (num: number): { row: number; col: number }[] => {
    if (!board) return []
    const positions: { row: number; col: number }[] = []
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (board.cells[row][col].value === num) {
          positions.push({ row, col })
        }
      }
    }
    return positions
  }

  const handleNumberInput = (num: number) => {
    if (!selectedCell || !board || isComplete) return

    const { row, col } = selectedCell
    const cell = board.cells[row][col]

    if (cell.isFixed) return

    if (isTutorialMode) {
      const level = getLevelById(levelId)
      const tutorialSteps = level?.tutorialSteps
      if (tutorialSteps && currentTutorialStep < tutorialSteps.length) {
        const step = tutorialSteps[currentTutorialStep]
        if (num !== step.value) {
          Taro.showToast({
            title: `提示：这个位置应该填 ${step.value}`,
            icon: 'none'
          })
          return
        }
      }
    }

    const newBoard = { ...board }
    const newCells = newBoard.cells.map(r => r.map(c => ({ ...c })))

    const isError = !isValidPlacementForInput(newCells, row, col, num, board.solution)
    newCells[row][col] = {
      ...cell,
      value: num,
      isError
    }

    newBoard.cells = newCells
    setBoard(newBoard)

    const sameCells = getSameNumberPositions(num)
    setSameNumberCells(sameCells)

    saveCurrentGameState(newCells)

    if (isTutorialMode) {
      const level = getLevelById(levelId)
      const tutorialSteps = level?.tutorialSteps
      if (tutorialSteps && currentTutorialStep < tutorialSteps.length - 1) {
        setCurrentTutorialStep(currentTutorialStep + 1)
        setShowTutorialHint(true)
        setSelectedCell(null)
      } else {
        setIsTutorialMode(false)
        setShowTutorialHint(false)
      }
    }

    checkCompletion(newCells)
  }

  const isValidPlacementForInput = (
    cells: SudokuCell[][],
    row: number,
    col: number,
    num: number,
    solution: number[][]
  ): boolean => {
    const currentBoard = cells.map(r => r.map(c => c.value))
    currentBoard[row][col] = num

    if (solution[row][col] !== num) {
      return false
    }

    return true
  }

  const handleErase = () => {
    if (!selectedCell || !board || isComplete) return

    const { row, col } = selectedCell
    const cell = board.cells[row][col]

    if (cell.isFixed) return

    const newBoard = { ...board }
    const newCells = newBoard.cells.map(r => r.map(c => ({ ...c })))
    newCells[row][col] = {
      ...cell,
      value: 0,
      isError: false
    }

    newBoard.cells = newCells
    setBoard(newBoard)
    setSameNumberCells([])
    saveCurrentGameState(newCells)
  }

  const handleHint = () => {
    if (!board || isComplete) return

    const level = getLevelById(levelId)
    if (!level) return

    const emptyCells: { row: number; col: number }[] = []
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (!board.cells[row][col].isFixed && board.cells[row][col].value === 0) {
          emptyCells.push({ row, col })
        }
      }
    }

    if (emptyCells.length === 0) {
      Taro.showToast({
        title: '没有需要提示的格子',
        icon: 'none'
      })
      return
    }

    let targetCell: { row: number; col: number }
    if (isTutorialMode && level.tutorialSteps && currentTutorialStep < level.tutorialSteps.length) {
      const step = level.tutorialSteps[currentTutorialStep]
      targetCell = { row: step.row, col: step.col }
    } else {
      targetCell = emptyCells[Math.floor(Math.random() * emptyCells.length)]
    }

    const { row, col } = targetCell
    const correctValue = level.solution[row][col]

    const newBoard = { ...board }
    const newCells = newBoard.cells.map(r => r.map(c => ({ ...c })))
    newCells[row][col] = {
      ...newCells[row][col],
      value: correctValue,
      isError: false
    }

    newBoard.cells = newCells
    setBoard(newBoard)
    setHintsUsed(hintsUsed + 1)
    setSelectedCell(targetCell)

    const sameCells = getSameNumberPositions(correctValue)
    setSameNumberCells(sameCells)

    saveCurrentGameState(newCells)

    Taro.showToast({
      title: `位置 (${row + 1}, ${col + 1}) 应填 ${correctValue}`,
      icon: 'none',
      duration: 2000
    })

    if (isTutorialMode && level.tutorialSteps && currentTutorialStep < level.tutorialSteps.length - 1) {
      setCurrentTutorialStep(currentTutorialStep + 1)
      setShowTutorialHint(true)
    } else {
      setIsTutorialMode(false)
      setShowTutorialHint(false)
    }

    checkCompletion(newCells)
  }

  const handleReset = () => {
    Taro.showModal({
      title: '确认重置',
      content: '确定要重置当前关卡吗？所有填数都将被清除。',
      success: (res) => {
        if (res.confirm) {
          clearGameState()
          initGame(levelId)
        }
      }
    })
  }

  const saveCurrentGameState = (cells: SudokuCell[][]) => {
    const boardData = cells.map(r => r.map(c => c.value))
    saveGameState({
      levelId,
      board: boardData,
      startTime,
      hintsUsed
    })
  }

  const checkCompletion = (cells: SudokuCell[][]) => {
    const boardData = cells.map(r => r.map(c => c.value))
    if (isBoardComplete(boardData)) {
      setIsComplete(true)
      setShowModal(true)
      clearGameState()

      completeLevel(levelId, elapsedTime)

      Taro.vibrateShort()
    }
  }

  const handleNextLevel = () => {
    if (levelId < 10) {
      setShowModal(false)
      Taro.redirectTo({
        url: `/pages/game/index?levelId=${levelId + 1}`
      })
    } else {
      Taro.showModal({
        title: '恭喜通关！',
        content: '你已经完成了所有关卡！太厉害了！',
        showCancel: false,
        success: () => {
          Taro.switchTab({
            url: '/pages/index/index'
          })
        }
      })
    }
  }

  const handleBackToList = () => {
    Taro.switchTab({
      url: '/pages/index/index'
    })
  }

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const isSameNumberCell = (row: number, col: number): boolean => {
    return sameNumberCells.some(cell => cell.row === row && cell.col === col)
  }

  const isInSameRowColBox = (row: number, col: number): boolean => {
    if (!selectedCell) return false
    const { row: selRow, col: selCol } = selectedCell
    if (row === selRow || col === selCol) return true

    const selBoxRow = Math.floor(selRow / 3)
    const selBoxCol = Math.floor(selCol / 3)
    const boxRow = Math.floor(row / 3)
    const boxCol = Math.floor(col / 3)

    return selBoxRow === boxRow && selBoxCol === boxCol
  }

  const getTutorialStepInfo = () => {
    if (!isTutorialMode) return null
    const level = getLevelById(levelId)
    const tutorialSteps = level?.tutorialSteps
    if (!tutorialSteps || currentTutorialStep >= tutorialSteps.length) return null
    return tutorialSteps[currentTutorialStep]
  }

  const level = getLevelById(levelId)
  const tutorialStep = getTutorialStepInfo()

  if (!board) {
    return (
      <View className='loading'>
        <Text>加载中...</Text>
      </View>
    )
  }

  return (
    <View className='game-container'>
      <View className='game-header'>
        <View className='level-info'>
          <Text className='level-name'>第 {levelId} 关: {level?.name}</Text>
          <View className='difficulty-badge'>
            <Text className='difficulty-text'>{level?.difficulty}</Text>
          </View>
        </View>
        <View className='game-stats'>
          <View className='stat-item'>
            <Text className='stat-label'>时间</Text>
            <Text className='stat-value'>{formatTime(elapsedTime)}</Text>
          </View>
          <View className='stat-item'>
            <Text className='stat-label'>提示</Text>
            <Text className='stat-value'>{hintsUsed}</Text>
          </View>
        </View>
      </View>

      {showTutorialHint && tutorialStep && (
        <View className='tutorial-hint'>
          <View className='hint-header'>
            <Text className='hint-step'>引导步骤 {currentTutorialStep + 1}/{level?.tutorialSteps?.length || 0}</Text>
          </View>
          <Text className='hint-text'>{tutorialStep.hint}</Text>
          <Text className='hint-explanation'>{tutorialStep.explanation}</Text>
          <View className='hint-target'>
            <Text className='target-label'>目标位置：</Text>
            <Text className='target-pos'>
              第 {tutorialStep.row + 1} 行，第 {tutorialStep.col + 1} 列
            </Text>
          </View>
        </View>
      )}

      <View className='board-container'>
        <View className='sudoku-board'>
          {board.cells.map((row, rowIndex) => (
            <View key={rowIndex} className='board-row'>
              {row.map((cell, colIndex) => {
                const isSelected = selectedCell?.row === rowIndex && selectedCell?.col === colIndex
                const isSameNum = isSameNumberCell(rowIndex, colIndex)
                const isHighlighted = isInSameRowColBox(rowIndex, colIndex)
                const isTutorialTarget = isTutorialMode && tutorialStep && 
                  tutorialStep.row === rowIndex && tutorialStep.col === colIndex

                let cellClass = 'cell'
                if (cell.isFixed) cellClass += ' fixed'
                if (cell.isError) cellClass += ' error'
                if (isSelected) cellClass += ' selected'
                if (isSameNum && cell.value !== 0) cellClass += ' same-number'
                if (isHighlighted && !isSelected) cellClass += ' highlighted'
                if (isTutorialTarget) cellClass += ' tutorial-target'

                const isRightBorder = (colIndex + 1) % 3 === 0 && colIndex < 8
                const isBottomBorder = (rowIndex + 1) % 3 === 0 && rowIndex < 8

                return (
                  <View
                    key={colIndex}
                    className={cellClass}
                    style={{
                      borderRightWidth: isRightBorder ? '4px' : '1px',
                      borderBottomWidth: isBottomBorder ? '4px' : '1px'
                    }}
                    onClick={() => handleCellClick(cell)}
                  >
                    <Text className='cell-value'>
                      {cell.value === 0 ? '' : cell.value}
                    </Text>
                  </View>
                )
              })}
            </View>
          ))}
        </View>
      </View>

      <View className='control-panel'>
        <View className='action-buttons'>
          <View className='action-btn' onClick={handleHint}>
            <Text className='btn-icon'>💡</Text>
            <Text className='btn-text'>提示</Text>
          </View>
          <View className='action-btn' onClick={handleErase}>
            <Text className='btn-icon'>❌</Text>
            <Text className='btn-text'>擦除</Text>
          </View>
          <View className='action-btn' onClick={handleReset}>
            <Text className='btn-icon'>🔄</Text>
            <Text className='btn-text'>重置</Text>
          </View>
        </View>

        <View className='number-pad'>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
            <View
              key={num}
              className='number-btn'
              onClick={() => handleNumberInput(num)}
            >
              <Text className='number-text'>{num}</Text>
            </View>
          ))}
        </View>
      </View>

      {showModal && (
        <View className='modal-overlay' onClick={handleBackToList}>
          <View className='modal-container' onClick={(e) => e.stopPropagation()}>
            <View className='modal-content'>
              <Text className='result-icon'>🎉</Text>
              <Text className='result-title'>恭喜完成！</Text>
              <View className='result-stats'>
                <View className='result-stat'>
                  <Text className='result-label'>用时</Text>
                  <Text className='result-value'>{formatTime(elapsedTime)}</Text>
                </View>
                <View className='result-stat'>
                  <Text className='result-label'>提示使用</Text>
                  <Text className='result-value'>{hintsUsed} 次</Text>
                </View>
              </View>
              <View className='modal-buttons'>
                <Button className='modal-btn secondary' onClick={handleBackToList}>
                  返回列表
                </Button>
                {levelId < 10 && (
                  <Button className='modal-btn primary' onClick={handleNextLevel}>
                    下一关
                  </Button>
                )}
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  )
}
