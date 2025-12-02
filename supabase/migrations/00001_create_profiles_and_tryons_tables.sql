/*
# 创建用户信息表和试衣记录表

1. 新建表
    - `profiles` - 用户信息表
        - `id` (uuid, primary key) - 用户ID，关联auth.users
        - `phone` (text, unique) - 手机号
        - `email` (text, unique) - 邮箱
        - `username` (text) - 用户名
        - `avatar_url` (text) - 头像URL
        - `role` (user_role, default: 'user') - 用户角色
        - `created_at` (timestamptz, default: now()) - 创建时间
    
    - `tryons` - 试衣记录表
        - `id` (uuid, primary key, default: gen_random_uuid()) - 记录ID
        - `user_id` (uuid, foreign key) - 用户ID，关联profiles表
        - `person_image_url` (text, not null) - 个人照片URL
        - `cloth_image_url` (text, not null) - 服装图片URL
        - `result_image_url` (text) - 生成结果图片URL
        - `task_id` (text) - AI任务ID
        - `task_status` (text, default: 'processing') - 任务状态
        - `is_public` (boolean, default: true) - 是否公开展示
        - `created_at` (timestamptz, default: now()) - 创建时间

2. 安全策略
    - 启用profiles表的RLS
    - 启用tryons表的RLS
    - 创建管理员检查函数
    - 所有用户可以查看公开的试衣记录
    - 用户可以查看和管理自己的试衣记录
    - 用户可以查看和更新自己的个人信息

3. 触发器
    - 创建触发器，首位注册用户自动成为管理员
*/

-- 创建用户角色枚举类型
CREATE TYPE user_role AS ENUM ('user', 'admin');

-- 创建profiles表
CREATE TABLE IF NOT EXISTS profiles (
    id uuid PRIMARY KEY,
    phone text UNIQUE,
    email text UNIQUE,
    username text,
    avatar_url text,
    role user_role DEFAULT 'user'::user_role NOT NULL,
    created_at timestamptz DEFAULT now()
);

-- 创建tryons表
CREATE TABLE IF NOT EXISTS tryons (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
    person_image_url text NOT NULL,
    cloth_image_url text NOT NULL,
    result_image_url text,
    task_id text,
    task_status text DEFAULT 'processing',
    is_public boolean DEFAULT true,
    created_at timestamptz DEFAULT now()
);

-- 启用RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tryons ENABLE ROW LEVEL SECURITY;

-- 创建管理员检查函数
CREATE OR REPLACE FUNCTION is_admin(uid uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$
    SELECT EXISTS (
        SELECT 1 FROM profiles p
        WHERE p.id = uid AND p.role = 'admin'::user_role
    );
$$;

-- profiles表策略
CREATE POLICY "用户可以查看自己的信息" ON profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "用户可以更新自己的信息" ON profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "管理员拥有完全访问权限" ON profiles
    FOR ALL TO authenticated USING (is_admin(auth.uid()));

-- tryons表策略
CREATE POLICY "所有人可以查看公开的试衣记录" ON tryons
    FOR SELECT USING (is_public = true);

CREATE POLICY "用户可以查看自己的所有试衣记录" ON tryons
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "用户可以创建自己的试衣记录" ON tryons
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "用户可以更新自己的试衣记录" ON tryons
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "用户可以删除自己的试衣记录" ON tryons
    FOR DELETE USING (auth.uid() = user_id);

-- 创建触发器函数：首位用户自动成为管理员
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
    user_count int;
BEGIN
    -- 只在 confirmed_at 从 NULL → 非 NULL 时执行
    IF OLD.confirmed_at IS NULL AND NEW.confirmed_at IS NOT NULL THEN
        -- 判断 profiles 表里有多少用户
        SELECT COUNT(*) INTO user_count FROM profiles;
        -- 插入 profiles，首位用户给 admin 角色
        INSERT INTO profiles (id, phone, email, username, role)
        VALUES (
            NEW.id,
            NEW.phone,
            NEW.email,
            COALESCE(NEW.raw_user_meta_data->>'username', '用户' || substring(NEW.id::text, 1, 8)),
            CASE WHEN user_count = 0 THEN 'admin'::user_role ELSE 'user'::user_role END
        );
    END IF;
    RETURN NEW;
END;
$$;

-- 绑定触发器到 auth.users 表
DROP TRIGGER IF EXISTS on_auth_user_confirmed ON auth.users;
CREATE TRIGGER on_auth_user_confirmed
    AFTER UPDATE ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION handle_new_user();

-- 插入初始示例数据（公开的试衣记录）
INSERT INTO tryons (user_id, person_image_url, cloth_image_url, result_image_url, task_status, is_public)
VALUES 
    (NULL, 'placeholder-person-1.jpg', 'placeholder-cloth-1.jpg', 'placeholder-result-1.jpg', 'succeed', true),
    (NULL, 'placeholder-person-2.jpg', 'placeholder-cloth-2.jpg', 'placeholder-result-2.jpg', 'succeed', true),
    (NULL, 'placeholder-person-3.jpg', 'placeholder-cloth-3.jpg', 'placeholder-result-3.jpg', 'succeed', true);