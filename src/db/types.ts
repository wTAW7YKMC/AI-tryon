export type UserRole = 'user' | 'admin'

export interface Profile {
  id: string
  phone: string | null
  email: string | null
  username: string | null
  avatar_url: string | null
  role: UserRole
  created_at: string
}

export interface Tryon {
  id: string
  user_id: string | null
  person_image_url: string
  cloth_image_url: string
  result_image_url: string | null
  task_id: string | null
  task_status: string
  is_public: boolean
  created_at: string
}

export interface TryonWithProfile extends Tryon {
  profile?: Profile
}
