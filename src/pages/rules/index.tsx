import { Component } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import './index.scss'

export default function Rules() {
  return (
    <View className='rules-container'>
      <ScrollView className='rules-content' scrollY>
        <View className='section'>
          <View className='section-header'>
            <Text className='section-icon'>📜</Text>
            <Text className='section-title'>游戏规则</Text>
          </View>
          
          <View className='rule-item'>
            <View className='rule-number'>1</View>
            <View className='rule-content'>
              <Text className='rule-title'>基本规则</Text>
              <Text className='rule-text'>
                数独是一种逻辑推理游戏。游戏在一个 9×9 的网格中进行，包含了 81 个格子。
                网格同时被划分为 9 个 3×3 的"宫"。
              </Text>
            </View>
          </View>

          <View className='rule-item'>
            <View className='rule-number'>2</View>
            <View className='rule-content'>
              <Text className='rule-title'>填数要求</Text>
              <Text className='rule-text'>
                玩家需要根据已经给出的数字，在空白的格子中填入 1-9 的数字，使得：
              </Text>
              <View className='rule-list'>
                <Text className='rule-list-item'>• 每一行的数字都包含 1-9，且不重复</Text>
                <Text className='rule-list-item'>• 每一列的数字都包含 1-9，且不重复</Text>
                <Text className='rule-list-item'>• 每个 3×3 的宫格都包含 1-9，且不重复</Text>
              </View>
            </View>
          </View>

          <View className='rule-item'>
            <View className='rule-number'>3</View>
            <View className='rule-content'>
              <Text className='rule-title'>唯一解</Text>
              <Text className='rule-text'>
                每道数独谜题都有且仅有一个正确答案。
                当所有格子都填满且符合规则时，游戏胜利！
              </Text>
            </View>
          </View>
        </View>

        <View className='section'>
          <View className='section-header'>
            <Text className='section-icon'>🎮</Text>
            <Text className='section-title'>游戏操作</Text>
          </View>

          <View className='operation-item'>
            <View className='operation-icon'>👆</View>
            <View className='operation-content'>
              <Text className='operation-title'>选择格子</Text>
              <Text className='operation-text'>点击空白格子选中它，被选中的格子会高亮显示</Text>
            </View>
          </View>

          <View className='operation-item'>
            <View className='operation-icon'>🔢</View>
            <View className='operation-content'>
              <Text className='operation-title'>填数</Text>
              <Text className='operation-text'>选中格子后，点击下方数字键盘输入数字</Text>
            </View>
          </View>

          <View className='operation-item'>
            <View className='operation-icon'>❌</View>
            <View className='operation-content'>
              <Text className='operation-title'>擦除</Text>
              <Text className='operation-text'>选中已填的数字格子后，点击"擦除"按钮可以删除数字</Text>
            </View>
          </View>

          <View className='operation-item'>
            <View className='operation-icon'>💡</View>
            <View className='operation-content'>
              <Text className='operation-title'>提示</Text>
              <Text className='operation-text'>点击"提示"按钮，可以获得一次填数提示（需要消耗提示次数）</Text>
            </View>
          </View>

          <View className='operation-item'>
            <View className='operation-icon'>🔄</View>
            <View className='operation-content'>
              <Text className='operation-title'>重置</Text>
              <Text className='operation-text'>点击"重置"按钮，可以清空所有填数，重新开始当前关卡</Text>
            </View>
          </View>
        </View>

        <View className='section'>
          <View className='section-header'>
            <Text className='section-icon'>💡</Text>
            <Text className='section-title'>解题技巧</Text>
          </View>

          <View className='tip-item'>
            <Text className='tip-title'>基础排除法</Text>
            <Text className='tip-text'>
              观察某一行、某一列或某一宫，找出只能填入唯一数字的格子。
              例如：如果某行已经有了 1-7，那么剩下的两个格子只能是 8 和 9。
              再结合列和宫的信息，就能确定具体位置。
            </Text>
          </View>

          <View className='tip-item'>
            <Text className='tip-title'>唯一余数法</Text>
            <Text className='tip-text'>
              观察某个空白格子，看看它所在的行、列和宫已经出现了哪些数字。
              如果排除了 8 个不同的数字，那么剩下的那个数字就是答案。
            </Text>
          </View>

          <View className='tip-item'>
            <Text className='tip-title'>从简单开始</Text>
            <Text className='tip-text'>
              建议从第一关开始，它包含详细的教程引导，可以帮助你快速理解数独的玩法。
              随着关卡递进，难度会逐渐增加。
            </Text>
          </View>

          <View className='tip-item'>
            <Text className='tip-title'>善用提示</Text>
            <Text className='tip-text'>
              如果遇到瓶颈，可以使用提示功能。提示会帮你填入一个正确的数字，
              但更重要的是思考为什么这个位置填这个数字，这样才能真正提高解题能力。
            </Text>
          </View>
        </View>

        <View className='section'>
          <View className='section-header'>
            <Text className='section-icon'>⭐</Text>
            <Text className='section-title'>关卡说明</Text>
          </View>

          <View className='difficulty-guide'>
            <View className='difficulty-tag tutorial'>
              <Text className='difficulty-label'>教程</Text>
              <Text className='difficulty-desc'>包含详细的引导步骤，适合新手入门</Text>
            </View>
            <View className='difficulty-tag easy'>
              <Text className='difficulty-label'>简单</Text>
              <Text className='difficulty-desc'>使用基础技巧即可解答，适合练习</Text>
            </View>
            <View className='difficulty-tag medium'>
              <Text className='difficulty-label'>中等</Text>
              <Text className='difficulty-desc'>需要一定的逻辑推理能力</Text>
            </View>
            <View className='difficulty-tag hard'>
              <Text className='difficulty-label'>困难</Text>
              <Text className='difficulty-desc'>挑战你的数独解题极限</Text>
            </View>
            <View className='difficulty-tag expert'>
              <Text className='difficulty-label'>专家</Text>
              <Text className='difficulty-desc'>只有真正的数独高手才能征服</Text>
            </View>
          </View>
        </View>

        <View className='footer-space'></View>
      </ScrollView>
    </View>
  )
}
