export default defineAppConfig({
  pages: [
    'pages/index/index',
    'pages/game/index',
    'pages/rules/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#4a90d9',
    navigationBarTitleText: '数独游戏',
    navigationBarTextStyle: 'white',
    backgroundColor: '#f5f5f5'
  },
  tabBar: {
    color: '#999',
    selectedColor: '#4a90d9',
    backgroundColor: '#fff',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/index/index',
        text: '关卡'
      },
      {
        pagePath: 'pages/rules/index',
        text: '规则'
      }
    ]
  }
})
