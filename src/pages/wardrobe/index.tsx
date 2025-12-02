import {Image, ScrollView, Text, View} from '@tarojs/components'
import Taro, {useDidShow} from '@tarojs/taro'
import type React from 'react'
import {useCallback, useEffect, useState} from 'react'
import {getPublicTryons} from '@/db/api'
import type {Tryon} from '@/db/types'

const Wardrobe: React.FC = () => {
  const [tryons, setTryons] = useState<Tryon[]>([])
  const [loading, setLoading] = useState(true)

  const loadTryons = useCallback(async () => {
    setLoading(true)
    const data = await getPublicTryons()
    setTryons(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    loadTryons()
  }, [loadTryons])

  useDidShow(() => {
    loadTryons()
  })

  const handleAddClick = () => {
    Taro.navigateTo({url: '/pages/tryon/index'})
  }

  return (
    <View className="min-h-screen bg-background">
      <ScrollView scrollY className="h-screen box-border" style={{background: 'transparent'}}>
        <View className="p-4">
          <View className="mb-4">
            <Text className="text-2xl font-bold text-foreground">AI衣橱</Text>
            <Text className="text-sm text-muted-foreground mt-1">探索AI试衣的精彩世界</Text>
          </View>

          {loading ? (
            <View className="flex items-center justify-center py-20">
              <Text className="text-muted-foreground">加载中...</Text>
            </View>
          ) : tryons.length === 0 ? (
            <View className="flex flex-col items-center justify-center py-20">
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
                  <Image src={tryon.result_image_url || ''} mode="aspectFill" className="w-full h-48" />
                  <View className="p-2">
                    <Text className="text-xs text-muted-foreground">
                      {new Date(tryon.created_at).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        <View className="h-20" />
      </ScrollView>

      <View
        className="fixed bottom-20 right-4 w-14 h-14 rounded-full bg-primary flex items-center justify-center"
        style={{boxShadow: 'var(--shadow-elegant)'}}
        onClick={handleAddClick}>
        <View className="i-mdi-plus text-3xl text-primary-foreground" />
      </View>
    </View>
  )
}

export default Wardrobe
