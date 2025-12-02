import {View} from '@tarojs/components'
import {reLaunch, switchTab} from '@tarojs/taro'
import {LoginPanel} from 'miaoda-auth-taro'
import type React from 'react'

const Login: React.FC = () => {
  const handleLoginSuccess = async (_user: any) => {
    const path = '/pages/profile/index'
    try {
      switchTab({url: path})
    } catch (_e) {
      reLaunch({url: path})
    }
  }

  return (
    <View className="min-h-screen bg-background flex items-center justify-center p-4">
      <LoginPanel onLoginSuccess={handleLoginSuccess} />
    </View>
  )
}

export default Login
