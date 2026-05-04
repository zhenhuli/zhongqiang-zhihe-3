import Taro from '@tarojs/taro'

const STORAGE_KEYS = {
  LEVEL_PROGRESS: 'sudoku_level_progress',
  CURRENT_LEVEL: 'sudoku_current_level',
  GAME_STATE: 'sudoku_game_state'
}

function isWebEnv(): boolean {
  return typeof window !== 'undefined' && typeof localStorage !== 'undefined'
}

export interface LevelProgress {
  levelId: number
  isCompleted: boolean
  isUnlocked: boolean
  bestTime: number | null
  completedAt: string | null
}

export interface GameState {
  levelId: number
  board: number[][]
  startTime: number
  hintsUsed: number
}

export function getLevelProgress(): LevelProgress[] {
  try {
    let data: string | null = null
    
    if (isWebEnv()) {
      data = localStorage.getItem(STORAGE_KEYS.LEVEL_PROGRESS)
    } else {
      const storageData = Taro.getStorageSync(STORAGE_KEYS.LEVEL_PROGRESS)
      data = storageData || null
    }
    
    if (data) {
      const parsed = JSON.parse(data)
      if (Array.isArray(parsed)) {
        return parsed.filter(item => item && typeof item === 'object' && 'levelId' in item)
      }
    }
  } catch (e) {
    console.error('Failed to get level progress:', e)
  }
  return []
}

export function saveLevelProgress(progress: LevelProgress[]): void {
  try {
    const data = JSON.stringify(progress)
    
    if (isWebEnv()) {
      localStorage.setItem(STORAGE_KEYS.LEVEL_PROGRESS, data)
    } else {
      Taro.setStorageSync(STORAGE_KEYS.LEVEL_PROGRESS, data)
    }
  } catch (e) {
    console.error('Failed to save level progress:', e)
  }
}

export function getCurrentLevel(): number {
  try {
    let data: string | null = null
    
    if (isWebEnv()) {
      data = localStorage.getItem(STORAGE_KEYS.CURRENT_LEVEL)
    } else {
      const storageData = Taro.getStorageSync(STORAGE_KEYS.CURRENT_LEVEL)
      data = storageData ? storageData.toString() : null
    }
    
    if (data) {
      const parsed = parseInt(data, 10)
      if (!isNaN(parsed)) {
        return parsed
      }
    }
  } catch (e) {
    console.error('Failed to get current level:', e)
  }
  return 1
}

export function setCurrentLevel(levelId: number): void {
  try {
    const data = levelId.toString()
    
    if (isWebEnv()) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_LEVEL, data)
    } else {
      Taro.setStorageSync(STORAGE_KEYS.CURRENT_LEVEL, data)
    }
  } catch (e) {
    console.error('Failed to set current level:', e)
  }
}

export function getGameState(): GameState | null {
  try {
    let data: string | null = null
    
    if (isWebEnv()) {
      data = localStorage.getItem(STORAGE_KEYS.GAME_STATE)
    } else {
      const storageData = Taro.getStorageSync(STORAGE_KEYS.GAME_STATE)
      data = storageData || null
    }
    
    if (data) {
      const parsed = JSON.parse(data)
      if (parsed && typeof parsed === 'object' && 'levelId' in parsed) {
        return parsed
      }
    }
  } catch (e) {
    console.error('Failed to get game state:', e)
  }
  return null
}

export function saveGameState(state: GameState): void {
  try {
    const data = JSON.stringify(state)
    
    if (isWebEnv()) {
      localStorage.setItem(STORAGE_KEYS.GAME_STATE, data)
    } else {
      Taro.setStorageSync(STORAGE_KEYS.GAME_STATE, data)
    }
  } catch (e) {
    console.error('Failed to save game state:', e)
  }
}

export function clearGameState(): void {
  try {
    if (isWebEnv()) {
      localStorage.removeItem(STORAGE_KEYS.GAME_STATE)
    } else {
      Taro.removeStorageSync(STORAGE_KEYS.GAME_STATE)
    }
  } catch (e) {
    console.error('Failed to clear game state:', e)
  }
}

export function initializeProgress(totalLevels: number): LevelProgress[] {
  const existingProgress = getLevelProgress()
  
  if (existingProgress.length === totalLevels && 
      existingProgress.every(p => p && typeof p === 'object' && 'levelId' in p)) {
    return existingProgress
  }

  const newProgress: LevelProgress[] = []
  for (let i = 1; i <= totalLevels; i++) {
    const existing = existingProgress.find(p => p && p.levelId === i)
    if (existing) {
      newProgress.push(existing)
    } else {
      newProgress.push({
        levelId: i,
        isCompleted: false,
        isUnlocked: i === 1,
        bestTime: null,
        completedAt: null
      })
    }
  }

  saveLevelProgress(newProgress)
  return newProgress
}

export function completeLevel(levelId: number, timeSpent: number): LevelProgress[] {
  const progress = getLevelProgress()
  const levelIndex = progress.findIndex(p => p && p.levelId === levelId)

  if (levelIndex !== -1 && progress[levelIndex]) {
    progress[levelIndex].isCompleted = true
    progress[levelIndex].completedAt = new Date().toISOString()
    if (!progress[levelIndex].bestTime || timeSpent < progress[levelIndex].bestTime) {
      progress[levelIndex].bestTime = timeSpent
    }

    if (levelIndex + 1 < progress.length && progress[levelIndex + 1]) {
      progress[levelIndex + 1].isUnlocked = true
    }

    saveLevelProgress(progress)
  }

  return progress
}
