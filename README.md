# 小新退休 v2.0

个人财务管理应用 - 帮助你记录资产、负债，追踪财务自由进度。

## ✅ Phase 1 已完成（验收通过）

### 已实现功能：

| 功能 | 状态 | 说明 |
|------|------|------|
| 用户注册/登录 | ✅ | JWT 认证 |
| 资产管理 CRUD | ✅ | 现金、股票、基金、债券、期权、加密货币、房产、其他 |
| 负债管理 CRUD | ✅ | 信用卡、贷款、房贷、其他 |
| 净资产计算 | ✅ | 自动计算总资产 - 总负债 |
| 资产分类统计 | ✅ | 按类型汇总占比 |
| 前端页面 | ✅ | React + TypeScript + Tailwind CSS |

### API 端点：

```
POST   /api/auth/register       # 注册
POST   /api/auth/login          # 登录
GET    /api/me                   # 获取当前用户

GET    /api/assets               # 获取资产列表
POST   /api/assets               # 创建资产
GET    /api/assets/:id           # 获取单个资产
PUT    /api/assets/:id           # 更新资产
DELETE /api/assets/:id           # 删除资产
GET    /api/assets/summary       # 资产汇总统计

GET    /api/liabilities          # 获取负债列表
POST   /api/liabilities          # 创建负债
GET    /api/liabilities/:id      # 获取单个负债
PUT    /api/liabilities/:id      # 更新负债
DELETE /api/liabilities/:id      # 删除负债
GET    /api/liabilities/summary  # 负债汇总统计
```

## 技术栈

- **前端**: React 19 + TypeScript + Tailwind CSS + Vite
- **后端**: Go 1.23 + Gin + GORM + SQLite
- **图表**: Recharts

## 快速开始

### 前置要求

- Node.js 20+
- Go 1.23+

### 启动后端

```bash
cd backend

# 首次运行需要编译
go build -o server .

# 运行（使用 SQLite，数据保存在 ./data/app.db）
mkdir -p data
./server
```

后端运行在 http://localhost:8080

### 启动前端

```bash
cd frontend
npm install
npm run dev
```

前端运行在 http://localhost:5173

### 或使用一键启动脚本

```bash
./start.sh
```

### 运行 API 测试

```bash
# 确保后端已启动
./test-api.sh
```

## 项目结构

```
.
├── backend/              # Go 后端
│   ├── config/           # 数据库配置
│   ├── controllers/      # API 控制器
│   ├── middleware/       # 认证中间件
│   ├── models/           # 数据模型
│   ├── routes/           # 路由配置
│   └── data/             # SQLite 数据库文件
├── frontend/             # React 前端
│   ├── src/
│   │   ├── components/   # UI 组件
│   │   ├── pages/        # 页面
│   │   └── utils/        # 工具函数
│   └── dist/             # 构建产物
├── design/               # 设计文档
├── start.sh              # 启动脚本
└── test-api.sh           # API 测试脚本
```

## 开发计划

| 阶段 | 功能 | 状态 |
|------|------|------|
| Phase 0 | 基础架构 | ✅ 完成 |
| Phase 1 | 核心数据录入 | ✅ **已完成并验收** |
| Phase 2 | 数据分析基础 | 📋 待开始 |
| Phase 3 | 目标与预算 | 📋 待开始 |
| Phase 4 | 高级金融分析 | 📋 待开始 |
| Phase 5 | 智能化功能 | 📋 待开始 |

## License

MIT
