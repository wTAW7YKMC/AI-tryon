/*
# 创建图片存储桶

1. 存储桶
    - `app-7ybiv31nv6yp_tryon_images` - 存储试衣相关图片（头像、个人照片、服装图片）

2. 安全策略
    - 所有认证用户可以上传图片
    - 所有人可以查看图片
    - 用户可以删除自己上传的图片

3. 配置
    - 最大文件大小：1MB
    - 允许的文件类型：image/jpeg, image/png, image/webp, image/gif
*/

-- 创建存储桶
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'app-7ybiv31nv6yp_tryon_images',
    'app-7ybiv31nv6yp_tryon_images',
    true,
    1048576,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

-- 允许所有认证用户上传图片
CREATE POLICY "认证用户可以上传图片" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (bucket_id = 'app-7ybiv31nv6yp_tryon_images');

-- 允许所有人查看图片
CREATE POLICY "所有人可以查看图片" ON storage.objects
    FOR SELECT
    USING (bucket_id = 'app-7ybiv31nv6yp_tryon_images');

-- 允许用户删除自己上传的图片
CREATE POLICY "用户可以删除自己的图片" ON storage.objects
    FOR DELETE TO authenticated
    USING (bucket_id = 'app-7ybiv31nv6yp_tryon_images' AND auth.uid()::text = (storage.foldername(name))[1]);