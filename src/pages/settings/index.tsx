import {Button, Image, Input, ScrollView, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useCallback, useEffect, useState} from 'react'
import {getProfile, updateProfile} from '@/db/api'
import type {Profile} from '@/db/types'
import {type UploadFileInput, uploadImage} from '@/utils/upload'

const SettingsPage: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [profile, setProfile] = useState<Profile | null>(null)
  const [username, setUsername] = useState('')
  const [avatarFile, setAvatarFile] = useState<UploadFileInput | null>(null)
  const [loading, setLoading] = useState(false)

  const loadProfile = useCallback(async () => {
    if (!user?.id) return

    const data = await getProfile(user.id)
    if (data) {
      setProfile(data)
      setUsername(data.username || '')
    }
  }, [user?.id])

  useEffect(() => {
    if (user?.id) {
      loadProfile()
    }
  }, [user?.id, loadProfile])

  const handleChooseAvatar = async () => {
    try {
      const res = await Taro.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera']
      })

      if (res.tempFiles && res.tempFiles.length > 0) {
        const file = res.tempFiles[0]
        const uploadFile: UploadFileInput = {
          path: file.path,
          size: file.size || 0,
          name: `avatar_${Date.now()}.jpg`,
          originalFileObj: (file as any).originalFileObj
        }
        setAvatarFile(uploadFile)
      }
    } catch (error) {
      console.error('选择头像失败:', error)
    }
  }

  const handleSave = async () => {
    if (!user?.id) return

    if (!username.trim()) {
      Taro.showToast({
        title: '请输入用户名',
        icon: 'none',
        duration: 2000
      })
      return
    }

    setLoading(true)

    try {
      let avatarUrl = profile?.avatar_url || null

      if (avatarFile) {
        const uploadResult = await uploadImage(avatarFile, user.id)
        if (uploadResult.success && uploadResult.url) {
          avatarUrl = uploadResult.url
        } else {
          throw new Error('上传头像失败')
        }
      }

      const success = await updateProfile(user.id, {
        username: username.trim(),
        avatar_url: avatarUrl
      })

      if (success) {
        Taro.showToast({
          title: '保存成功',
          icon: 'success',
          duration: 2000
        })
        setTimeout(() => {
          Taro.navigateBack()
        }, 2000)
      } else {
        throw new Error('保存失败')
      }
    } catch (error: any) {
      Taro.showToast({
        title: error.message || '保存失败',
        icon: 'none',
        duration: 2000
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <View className="min-h-screen bg-background">
      <ScrollView scrollY className="h-screen box-border">
        <View className="p-4">
          <View className="mb-6">
            <Text className="text-2xl font-bold text-foreground">个人资料</Text>
            <Text className="text-sm text-muted-foreground mt-1">编辑您的个人信息</Text>
          </View>

          <View className="mb-6">
            <Text className="text-base font-medium text-foreground mb-3">头像</Text>
            <View className="flex items-center">
              <View className="w-24 h-24 rounded-full bg-muted overflow-hidden" onClick={handleChooseAvatar}>
                {avatarFile ? (
                  <Image src={avatarFile.path} mode="aspectFill" className="w-full h-full" />
                ) : profile?.avatar_url ? (
                  <Image src={profile.avatar_url} mode="aspectFill" className="w-full h-full" />
                ) : (
                  <View className="w-full h-full flex items-center justify-center">
                    <View className="i-mdi-camera text-4xl text-muted-foreground" />
                  </View>
                )}
              </View>
              <Text className="text-sm text-muted-foreground ml-4">点击更换头像</Text>
            </View>
          </View>

          <View className="mb-6">
            <Text className="text-base font-medium text-foreground mb-3">用户名</Text>
            <View style={{overflow: 'hidden'}}>
              <Input
                className="w-full bg-card border border-border rounded-lg px-4 py-3 text-foreground"
                placeholder="请输入用户名"
                value={username}
                onInput={(e) => setUsername(e.detail.value)}
              />
            </View>
          </View>

          <Button
            className="w-full bg-primary text-primary-foreground py-4 rounded-lg break-keep text-base"
            size="default"
            onClick={handleSave}
            disabled={loading}>
            {loading ? '保存中...' : '保存'}
          </Button>
        </View>
      </ScrollView>
    </View>
  )
}

export default SettingsPage
