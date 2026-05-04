import { Component, useState, useEffect } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { levels, getLevelById } from '@/data/levels'
import { initializeProgress, LevelProgress } from '@/utils/storage'
import './index.scss'

export default function Index() {
  const [progress, setProgress] = useState<LevelProgress[]>([])

  useEffect(() => {
    loadProgress()
  }, [])

  const loadProgress = () => {
    const initializedProgress = initializeProgress(levels.length)
    setProgress(initializedProgress)
  }

  const handleLevelClick = (levelId: number) => {
    const levelProgress = progress.find(p => p.levelId === levelId)
    if (!levelProgress?.isUnlocked) {
      Taro.showToast({
        title: '请先完成前面的关卡',
        icon: 'none'
      })
      return
    }

    const level = getLevelById(levelId)
    if (level) {
      Taro.navigateTo({
        url: `/pages/game/index?levelId=${levelId}`
      })
    }
  }

  const getDifficultyColor = (difficulty: string): string => {
    switch (difficulty) {
      case '教程':
        return '#17a2b8'
      case '简单':
        return '#28a745'
      case '中等':
        return '#ffc107'
      case '困难':
        return '#fd7e14'
      case '专家':
        return '#dc3545'
      default:
        return '#6c757d'
    }
  }

  const getStatusIcon = (item: LevelProgress | undefined): string => {
    if (!item) return '🔒'
    if (item.isCompleted) {
      return '✓'
    } else if (item.isUnlocked) {
      return '▶'
    } else {
      return '🔒'
    }
  }

  const formatTime = (seconds: number | null): string => {
    if (!seconds) return '--'
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const completedCount = progress.filter(p => p && p.isCompleted).length
  const unlockedCount = progress.filter(p => p && p.isUnlocked).length

  return (
    <View className='index-container'>
      <View className='header'>
        <Text className='title'>数独挑战</Text>
        <View className='progress-info'>
          <Text className='progress-text'>
            已完成: {completedCount}/{levels.length}
          </Text>
          <Text className='progress-text'>
            已解锁: {unlockedCount}/{levels.length}
          </Text>
        </View>
      </View>

      <ScrollView className='level-list' scrollY>
        <View className='level-grid'>
          {levels.map((level) => {
            const levelProgress = progress.find(p => p.levelId === level.id)
            const isCompleted = levelProgress?.isCompleted
            const isUnlocked = levelProgress?.isUnlocked

            return (
              <View
                key={level.id}
                className={`level-card ${isUnlocked ? '' : 'locked'} ${isCompleted ? 'completed' : ''}`}
                onClick={() => handleLevelClick(level.id)}
              >
                <View className='level-header'>
                  <Text className='level-number'>第 {level.id} 关</Text>
                  <Text className='status-icon'>{getStatusIcon(levelProgress!)}</Text>
                </View>
                <Text className='level-name'>{level.name}</Text>
                <View className='level-footer'>
                  <View 
                    className='difficulty-badge'
                    style={{ backgroundColor: getDifficultyColor(level.difficulty) }}
                  >
                    <Text className='difficulty-text'>{level.difficulty}</Text>
                  </View>
                  {isCompleted && (
                    <View className='best-time'>
                      <Text className='time-text'>
                        最佳: {formatTime(levelProgress?.bestTime || null)}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            )
          })}
        </View>
      </ScrollView>

      <View className='legend'>
        <View className='legend-item'>
          <View className='legend-color completed'></View>
          <Text className='legend-text'>已完成</Text>
        </View>
        <View className='legend-item'>
          <View className='legend-color unlocked'></View>
          <Text className='legend-text'>可挑战</Text>
        </View>
        <View className='legend-item'>
          <View className='legend-color locked'></View>
          <Text className='legend-text'>未解锁</Text>
        </View>
      </View>
    </View>
  )
}
