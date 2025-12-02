import {Button, Image, ScrollView, Text, View} from '@tarojs/components'
import Taro from '@tarojs/taro'
import {useAuth} from 'miaoda-auth-taro'
import type React from 'react'
import {useState} from 'react'
import {createTryon, updateTryon} from '@/db/api'
import {createTryonTask, queryTryonTask} from '@/utils/tryon-api'
import {type UploadFileInput, uploadImage} from '@/utils/upload'

const TryonPage: React.FC = () => {
  const {user} = useAuth({guard: true})
  const [personImage, setPersonImage] = useState<UploadFileInput | null>(null)
  const [clothImage, setClothImage] = useState<UploadFileInput | null>(null)
  const [showPopup, setShowPopup] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [resultUrl, setResultUrl] = useState<string>('')
  const [_currentTryonId, setCurrentTryonId] = useState<string>('')

  const handleChooseImage = async (type: 'person' | 'cloth') => {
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
          name: `${type}_${Date.now()}.jpg`,
          originalFileObj: (file as any).originalFileObj
        }

        if (type === 'person') {
          setPersonImage(uploadFile)
        } else {
          setClothImage(uploadFile)
        }
      }
    } catch (error) {
      console.error('选择图片失败:', error)
    }
  }

  const handleConfirm = async () => {
    if (!personImage || !clothImage) {
      Taro.showToast({
        title: '请上传个人照片和服装图片',
        icon: 'none',
        duration: 2000
      })
      return
    }

    if (!user?.id) {
      Taro.showToast({
        title: '请先登录',
        icon: 'none',
        duration: 2000
      })
      return
    }

    setShowPopup(true)
    setGenerating(true)
    setResultUrl('')

    try {
      const personResult = await uploadImage(personImage, user.id)
      if (!personResult.success || !personResult.url) {
        throw new Error('上传个人照片失败')
      }

      const clothResult = await uploadImage(clothImage, user.id)
      if (!clothResult.success || !clothResult.url) {
        throw new Error('上传服装图片失败')
      }

      const taskResult = await createTryonTask(personResult.url, clothResult.url)
      if (!taskResult.success || !taskResult.taskId) {
        throw new Error(taskResult.error || '创建任务失败')
      }

      const tryonRecord = await createTryon({
        user_id: user.id,
        person_image_url: personResult.url,
        cloth_image_url: clothResult.url,
        task_id: taskResult.taskId
      })

      if (!tryonRecord) {
        throw new Error('保存记录失败')
      }

      setCurrentTryonId(tryonRecord.id)

      let attempts = 0
      const maxAttempts = 30
      const pollInterval = 3000

      const poll = async () => {
        if (attempts >= maxAttempts) {
          setGenerating(false)
          Taro.showToast({
            title: '生成超时，请稍后查看',
            icon: 'none',
            duration: 2000
          })
          return
        }

        attempts++
        const queryResult = await queryTryonTask(taskResult.taskId!)

        if (queryResult.success && queryResult.status === 'succeed' && queryResult.resultUrl) {
          setResultUrl(queryResult.resultUrl)
          setGenerating(false)
          await updateTryon(tryonRecord.id, {
            result_image_url: queryResult.resultUrl,
            task_status: 'succeed'
          })
        } else if (queryResult.status === 'failed') {
          setGenerating(false)
          await updateTryon(tryonRecord.id, {
            task_status: 'failed'
          })
          Taro.showToast({
            title: queryResult.error || '生成失败',
            icon: 'none',
            duration: 2000
          })
        } else {
          setTimeout(poll, pollInterval)
        }
      }

      poll()
    } catch (error: any) {
      setGenerating(false)
      Taro.showToast({
        title: error.message || '操作失败',
        icon: 'none',
        duration: 2000
      })
    }
  }

  const handleSave = () => {
    setShowPopup(false)
    Taro.switchTab({url: '/pages/profile/index'})
  }

  return (
    <View className="min-h-screen bg-background">
      <ScrollView scrollY className="h-screen box-border">
        <View className="p-4">
          <View className="mb-6">
            <Text className="text-2xl font-bold text-foreground">AI试衣</Text>
            <Text className="text-sm text-muted-foreground mt-1">上传照片，体验虚拟试穿</Text>
          </View>

          <View className="mb-4">
            <Text className="text-base font-medium text-foreground mb-2">个人照片</Text>
            <View
              className="w-full h-48 bg-muted rounded-lg flex items-center justify-center overflow-hidden"
              onClick={() => handleChooseImage('person')}>
              {personImage ? (
                <Image src={personImage.path} mode="aspectFill" className="w-full h-full" />
              ) : (
                <View className="flex flex-col items-center">
                  <View className="i-mdi-camera text-4xl text-muted-foreground mb-2" />
                  <Text className="text-sm text-muted-foreground">点击上传个人照片</Text>
                </View>
              )}
            </View>
          </View>

          <View className="mb-4">
            <Text className="text-base font-medium text-foreground mb-2">服装图片</Text>
            <View
              className="w-full h-48 bg-muted rounded-lg flex items-center justify-center overflow-hidden"
              onClick={() => handleChooseImage('cloth')}>
              {clothImage ? (
                <Image src={clothImage.path} mode="aspectFill" className="w-full h-full" />
              ) : (
                <View className="flex flex-col items-center">
                  <View className="i-mdi-hanger text-4xl text-muted-foreground mb-2" />
                  <Text className="text-sm text-muted-foreground">点击上传服装图片</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        <View className="h-20" />
      </ScrollView>

      <View
        className="fixed bottom-4 right-4 w-14 h-14 rounded-full bg-primary flex items-center justify-center"
        style={{boxShadow: 'var(--shadow-elegant)'}}
        onClick={handleConfirm}>
        <View className="i-mdi-check text-3xl text-primary-foreground" />
      </View>

      {showPopup && (
        <View className="fixed inset-0 bg-black bg-opacity-50 flex items-end justify-center" style={{zIndex: 1000}}>
          <View className="w-full bg-card rounded-t-2xl p-6 pb-8">
            {generating ? (
              <View className="flex flex-col items-center">
                <View className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
                <Text className="text-lg font-medium text-foreground mb-2">AI正在生成中...</Text>
                <Text className="text-sm text-muted-foreground">请稍候，这可能需要几秒钟</Text>
              </View>
            ) : resultUrl ? (
              <View className="flex flex-col items-center">
                <Image src={resultUrl} mode="aspectFit" className="w-full h-64 rounded-lg mb-4" />
                <Text className="text-lg font-medium text-foreground mb-4">生成完毕！</Text>
                <Button
                  className="w-full bg-primary text-primary-foreground py-3 rounded-lg break-keep text-base"
                  size="default"
                  onClick={handleSave}>
                  保存
                </Button>
              </View>
            ) : null}
          </View>
        </View>
      )}
    </View>
  )
}

export default TryonPage
