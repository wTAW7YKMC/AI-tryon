import {supabase} from '@/client/supabase'
import type {Profile, Tryon} from './types'

export async function getProfile(userId: string): Promise<Profile | null> {
  const {data, error} = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()

  if (error) {
    console.error('获取用户信息失败:', error)
    return null
  }

  return data
}

export async function updateProfile(
  userId: string,
  updates: Partial<Pick<Profile, 'username' | 'avatar_url'>>
): Promise<boolean> {
  const {error} = await supabase.from('profiles').update(updates).eq('id', userId)

  if (error) {
    console.error('更新用户信息失败:', error)
    return false
  }

  return true
}

export async function getPublicTryons(): Promise<Tryon[]> {
  const {data, error} = await supabase
    .from('tryons')
    .select('*')
    .eq('is_public', true)
    .eq('task_status', 'succeed')
    .order('created_at', {ascending: false})

  if (error) {
    console.error('获取公开试衣记录失败:', error)
    return []
  }

  return Array.isArray(data) ? data : []
}

export async function getUserTryons(userId: string): Promise<Tryon[]> {
  const {data, error} = await supabase
    .from('tryons')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', {ascending: false})

  if (error) {
    console.error('获取用户试衣记录失败:', error)
    return []
  }

  return Array.isArray(data) ? data : []
}

export async function createTryon(tryon: {
  user_id: string
  person_image_url: string
  cloth_image_url: string
  task_id?: string
  is_public?: boolean
}): Promise<Tryon | null> {
  const {data, error} = await supabase
    .from('tryons')
    .insert({
      user_id: tryon.user_id,
      person_image_url: tryon.person_image_url,
      cloth_image_url: tryon.cloth_image_url,
      task_id: tryon.task_id || null,
      task_status: 'processing',
      is_public: tryon.is_public ?? true
    })
    .select()
    .maybeSingle()

  if (error) {
    console.error('创建试衣记录失败:', error)
    return null
  }

  return data
}

export async function updateTryon(
  id: string,
  updates: Partial<Pick<Tryon, 'result_image_url' | 'task_status' | 'is_public'>>
): Promise<boolean> {
  const {error} = await supabase.from('tryons').update(updates).eq('id', id)

  if (error) {
    console.error('更新试衣记录失败:', error)
    return false
  }

  return true
}

export async function deleteTryon(id: string): Promise<boolean> {
  const {error} = await supabase.from('tryons').delete().eq('id', id)

  if (error) {
    console.error('删除试衣记录失败:', error)
    return false
  }

  return true
}
