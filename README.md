# 欢迎使用你的秒哒应用代码包
秒哒应用链接
    URL:https://www.miaoda.cn/projects/app-7ybiv31nv6yp

# AI试衣小程序

一款基于AI技术的在线试衣微信小程序，用户可以通过上传个人照片和服装图片，生成虚拟试穿效果，体验便捷的服装搭配服务。

---

## 功能特性

### 1. AI衣橱（首页）
- 以卡片形式展示所有用户发布的AI试衣图片
- 右下角悬浮+按钮，快速进入AI试衣页面
- 支持查看公开的试衣效果

### 2. AI试衣
- 提供2个图片上传区域（个人照片+服装图片）
- 智能图片压缩，确保上传成功
- 实时显示AI生成进度
- 生成完成后可保存到个人中心

### 3. 我的
- 未登录状态：显示登录引导
- 已登录状态：显示用户信息和个人试衣记录
- 支持编辑个人资料和退出登录

### 4. 个人资料设置
- 上传/更换头像
- 修改用户名
- 保存个人信息

---

## 技术栈

- **前端框架**: Taro + React + TypeScript
- **样式方案**: Tailwind CSS
- **数据库**: Supabase (PostgreSQL)
- **认证系统**: Supabase Auth + miaoda-auth-taro
- **AI服务**: Kolors Virtual Try-On API
- **包管理器**: pnpm

---

## 项目结构

```
├── src/
│   ├── app.config.ts               # 应用配置（路由+底部Tab）
│   ├── app.scss                    # 全局样式和设计变量
│   ├── app.tsx                     # 应用入口（含AuthProvider）
│   ├── client/
│   │   └── supabase.ts             # Supabase客户端配置
│   ├── db/                         # 数据库操作
│   │   ├── api.ts                  # 数据库API函数
│   │   └── types.ts                # 数据库类型定义
│   ├── pages/                      # 页面目录
│   │   ├── wardrobe/               # AI衣橱页面（首页）
│   │   ├── tryon/                  # AI试衣页面
│   │   ├── profile/                # 我的页面
│   │   ├── settings/               # 个人资料设置页面
│   │   └── login/                  # 登录页面
│   └── utils/                      # 工具函数
│       ├── upload.ts               # 图片上传工具
│       └── tryon-api.ts            # AI试衣API调用
└── supabase/
    └── migrations/                 # 数据库迁移文件
```

---

## 数据库设计

### profiles 表（用户信息）
- id: 用户ID
- phone: 手机号
- email: 邮箱
- username: 用户名
- avatar_url: 头像URL
- role: 用户角色（user/admin）
- created_at: 创建时间

### tryons 表（试衣记录）
- id: 记录ID
- user_id: 用户ID
- person_image_url: 个人照片URL
- cloth_image_url: 服装图片URL
- result_image_url: 生成结果URL
- task_id: AI任务ID
- task_status: 任务状态
- is_public: 是否公开
- created_at: 创建时间

---

## 路由配置

### TabBar页面
- `/pages/wardrobe/index` - AI衣橱（首页）
- `/pages/profile/index` - 我的

### 其他页面
- `/pages/tryon/index` - AI试衣
- `/pages/settings/index` - 个人资料设置
- `/pages/login/index` - 登录

---

## 开发指南

### 安装依赖
```bash
pnpm install
```

### 代码检查
```bash
pnpm run lint
```

### 开发运行
```bash
# 微信小程序
pnpm run dev:weapp

# H5
pnpm run dev:h5
```

### 构建
```bash
# 微信小程序
pnpm run build:weapp

# H5
pnpm run build:h5
```

---

## 设计规范

### 配色方案
- 主色调：活力橙 (#FF6B35)
- 背景色：时尚灰 (#F5F5F5)
- 圆角：8px
- 阴影：柔和阴影效果

### 视觉特点
- 卡片式布局
- 简约现代的图标风格
- 微动画反馈
- 清晰的信息层次

---

## 环境变量

项目使用 `.env` 文件管理环境变量：

```
TARO_APP_SUPABASE_URL=<Supabase项目URL>
TARO_APP_SUPABASE_ANON_KEY=<Supabase匿名密钥>
TARO_APP_NAME=AI试衣小程序
TARO_APP_APP_ID=app-7ybiv31nv6yp
```

---

## 注意事项

1. **首位用户自动成为管理员**
2. **图片上传限制**：默认1MB，超过自动压缩
3. **AI生成时间**：通常需要几秒到几十秒
4. **登录认证**：使用手机号或邮箱登录
