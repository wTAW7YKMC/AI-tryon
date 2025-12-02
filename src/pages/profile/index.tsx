import {Image, ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useCallback, useEffect, useState} from 'react'
import {getProfile, getUserTryons} from '@/db/api'
import type {Profile, Tryon} from '@/db/types'

const ProfilePage: React.FC = () => {
  const {user, isAuthenticated, login, logout} = useAuth()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [tryons, setTryons] = useState<Tryon[]>([])
  const [loading, setLoading] = useState(false)

  const loadData = useCallback(async () => {
    if (!user?.id) return

    setLoading(true)
    const [profileData, tryonsData] = await Promise.all([getProfile(user.id), getUserTryons(user.id)])

    setProfile(profileData)
    setTryons(tryonsData)
    setLoading(false)
  }, [user?.id])

  useEffect(() => {
    if (isAuthenticated && user?.id) {
      loadData()
    }
  }, [isAuthenticated, user?.id, loadData])

  useDidShow(() => {
    if (isAuthenticated && user?.id) {
      loadData()
    }
  })

  const handleAvatarClick = () => {
    if (!isAuthenticated) return

    Taro.showActionSheet({
      itemList: ['编辑', '退出登录'],
      success: (res) => {
        if (res.tapIndex === 0) {
          Taro.navigateTo({url: '/pages/settings/index'})
        } else if (res.tapIndex === 1) {
          logout()
        }
      }
    })
  }

  if (!isAuthenticated) {
    return (
      <View className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <View className="flex flex-col items-center mb-8">
          <View className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mb-4">
            <View className="i-mdi-account text-5xl text-muted-foreground" />
          </View>
          <View className="px-8 py-3 bg-primary rounded-full" onClick={login}>
            <Text className="text-primary-foreground font-medium">登录</Text>
          </View>
        </View>

        <View className="flex flex-col items-center">
          <View className="i-mdi-hanger text-6xl text-muted mb-4" />
          <Text className="text-muted-foreground">登录后查看您的试衣记录</Text>
        </View>
      </View>
    )
  }

  return (
    <View className="min-h-screen bg-background">
      <ScrollView scrollY className="h-screen box-border">
        <View className="p-4">
          <View className="flex flex-col items-center mb-6 pt-4">
            <View className="w-24 h-24 rounded-full bg-muted overflow-hidden mb-3" onClick={handleAvatarClick}>
              {profile?.avatar_url ? (
                <Image src={profile.avatar_url} mode="aspectFill" className="w-full h-full" />
              ) : (
                <View className="w-full h-full flex items-center justify-center">
                  <View className="i-mdi-account text-5xl text-muted-foreground" />
                </View>
              )}
            </View>
            <Text className="text-xl font-bold text-foreground">{profile?.username || '用户'}</Text>
          </View>

          <View className="mb-4">
            <Text className="text-lg font-bold text-foreground mb-3">我的试衣记录</Text>
            {loading ? (
              <View className="flex items-center justify-center py-10">
                <Text className="text-muted-foreground">加载中...</Text>
              </View>
            ) : tryons.length === 0 ? (
              <View className="flex flex-col items-center justify-center py-10">
                <View className="i-mdi-hanger text-6xl text-muted mb-4" />
                <Text className="text-muted-foreground">暂无试衣记录</Text>
              </View>
            ) : (
              <View className="grid grid-cols-2 gap-3">
                {tryons.map((tryon) => (
                  <View
                    key={tryon.id}
                    className="bg-card rounded-lg overflow-hidden"
                    style={{boxShadow: 'var(--shadow-card)'}}>
                    <Image
                      src={tryon.result_image_url || tryon.person_image_url}
                      mode="aspectFill"
                      className="w-full h-48"
                    />
                    <View className="p-2">
                      <View className="flex items-center justify-between">
                        <Text className="text-xs text-muted-foreground">
                          {new Date(tryon.created_at).toLocaleDateString()}
                        </Text>
                        {tryon.task_status === 'processing' && <Text className="text-xs text-primary">生成中</Text>}
                        {tryon.task_status === 'succeed' && <Text className="text-xs text-green-600">已完成</Text>}
                        {tryon.task_status === 'failed' && <Text className="text-xs text-destructive">失败</Text>}
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>

        <View className="h-20" />
      </ScrollView>
    </View>
  )
}

export default ProfilePage
