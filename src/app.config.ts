const pages = [
  'pages/wardrobe/index',
  'pages/profile/index',
  'pages/tryon/index',
  'pages/settings/index',
  'pages/login/index'
]

export default defineAppConfig({
  pages,
  tabBar: {
    color: '#999999',
    selectedColor: '#FF6B35',
    backgroundColor: '#ffffff',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/wardrobe/index',
        text: 'AI衣橱',
        iconPath: './assets/images/unselected/wardrobe.png',
        selectedIconPath: './assets/images/selected/wardrobe.png'
      },
      {
        pagePath: 'pages/profile/index',
        text: '我的',
        iconPath: './assets/images/unselected/profile.png',
        selectedIconPath: './assets/images/selected/profile.png'
      }
    ]
  },
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#ffffff',
    navigationBarTitleText: 'AI试衣小程序',
    navigationBarTextStyle: 'black'
  }
})
