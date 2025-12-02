import Taro from '@tarojs/taro'
import {supabase} from '@/client/supabase'

export interface UploadFileInput {
  path: string
  size: number
  name?: string
  originalFileObj?: File
}

export interface UploadResult {
  success: boolean
  url?: string
  error?: string
}

const BUCKET_NAME = 'app-7ybiv31nv6yp_tryon_images'
const MAX_SIZE = 1024 * 1024

function generateFileName(originalPath: string): string {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 8)
  const ext = originalPath.split('.').pop() || 'jpg'
  return `${timestamp}_${random}.${ext}`
}

async function compressImage(filePath: string): Promise<string> {
  try {
    const result = await Taro.compressImage({
      src: filePath,
      quality: 80
    })
    return result.tempFilePath
  } catch (error) {
    console.error('图片压缩失败:', error)
    return filePath
  }
}

export async function uploadImage(file: UploadFileInput, userId: string): Promise<UploadResult> {
  try {
    let filePath = file.path
    const fileSize = file.size

    if (fileSize > MAX_SIZE) {
      Taro.showToast({
        title: '图片过大，正在压缩...',
        icon: 'loading',
        duration: 2000
      })
      filePath = await compressImage(filePath)
    }

    const fileName = `${userId}/${generateFileName(file.name || filePath)}`
    const fileContent = file.originalFileObj || ({tempFilePath: filePath} as any)

    const {data, error} = await supabase.storage.from(BUCKET_NAME).upload(fileName, fileContent, {
      contentType: 'image/jpeg',
      upsert: false
    })

    if (error) {
      console.error('上传失败:', error)
      return {success: false, error: error.message}
    }

    const {data: urlData} = supabase.storage.from(BUCKET_NAME).getPublicUrl(data.path)

    return {success: true, url: urlData.publicUrl}
  } catch (error) {
    console.error('上传异常:', error)
    return {success: false, error: String(error)}
  }
}

export function getPublicUrl(path: string): string {
  const {data} = supabase.storage.from(BUCKET_NAME).getPublicUrl(path)
  return data.publicUrl
}
