# Phase 0: 基础架构

> 阶段目标：搭建技术底座，为后续开发提供支撑  
> 预计工期：1 周  
> 前置依赖：无

---

## 里程碑

**M1 - 技术架构就绪**：数据库设计完成，用户认证系统可用，基础组件库就绪

---

## 任务清单

### Task 0.1: 数据库设计与初始化
**负责人**：后端开发  
**工期**：2 天

#### 子任务
- [ ] **0.1.1** 设计用户表 `users`
  - 字段：id, username, email, password_hash, created_at, updated_at
  - 索引：email 唯一索引

- [ ] **0.1.2** 设计资产表 `assets`
  - 字段：id, user_id, name, type, amount, currency, account_id, created_at, updated_at
  - 类型枚举：cash, stock, fund, bond, option, crypto, real_estate, other
  - 索引：user_id, type

- [ ] **0.1.3** 设计负债表 `liabilities`
  - 字段：id, user_id, name, type, amount, currency, interest_rate, due_date, created_at, updated_at
  - 类型枚举：credit_card, loan, mortgage, other
  - 索引：user_id, type

- [ ] **0.1.4** 设计账户表 `accounts`
  - 字段：id, user_id, name, type, institution, created_at, updated_at
  - 类型枚举：bank, securities, crypto_exchange, other

- [ ] **0.1.5** 设计交易记录表 `transactions`（预留，Phase 2 使用）
  - 字段：id, user_id, type, category, amount, currency, date, description, asset_id, created_at
  - 类型枚举：income, expense, transfer

- [ ] **0.1.6** 设计净资产历史表 `net_worth_history`
  - 字段：id, user_id, date, total_assets, total_liabilities, net_worth
  - 索引：user_id, date

- [ ] **0.1.7** 编写数据库迁移脚本

#### 验收标准
- [ ] 所有表创建成功，字段类型正确
- [ ] 外键约束设置正确
- [ ] 迁移脚本可重复执行（幂等）

---

### Task 0.2: 用户认证系统
**负责人**：后端开发 + 前端开发  
**工期**：2 天

#### 子任务
- [ ] **0.2.1** 后端：用户注册 API
  - POST /api/auth/register
  - 参数：username, email, password
  - 返回：token + 用户信息

- [ ] **0.2.2** 后端：用户登录 API
  - POST /api/auth/login
  - 参数：email, password
  - 返回：token + 用户信息

- [ ] **0.2.3** 后端：JWT Token 验证中间件
  - 验证请求头中的 Authorization token
  - 未授权返回 401

- [ ] **0.2.4** 前端：注册页面
  - 表单：用户名、邮箱、密码、确认密码
  - 表单验证：必填、邮箱格式、密码强度
  - 注册成功后自动登录并跳转

- [ ] **0.2.5** 前端：登录页面
  - 表单：邮箱、密码
  - 记住我功能（LocalStorage 存储 token）
  - 登录失败错误提示

- [ ] **0.2.6** 前端：路由守卫
  - 未登录用户访问受保护路由时重定向到登录页
  - 已登录用户访问登录/注册页时重定向到首页

#### 验收标准
- [ ] 用户可以正常注册账号
- [ ] 用户可以使用邮箱+密码登录
- [ ] Token 有效期设置合理（如 7 天）
- [ ] 未登录无法访问需要认证的资源

---

### Task 0.3: 基础 UI 组件库
**负责人**：前端开发  
**工期**：2 天

#### 子任务
- [ ] **0.3.1** 布局组件
  - `Layout`：页面整体布局（含侧边栏/底部导航）
  - `Card`：卡片容器组件
  - `Container`：内容区容器

- [ ] **0.3.2** 表单组件
  - `Input`：文本输入框
  - `Select`：下拉选择器
  - `Button`：按钮（主按钮/次按钮/危险按钮）
  - `Form`：表单容器（含表单验证集成）

- [ ] **0.3.3** 图表组件（基于 ECharts/D3/Chart.js）
  - `LineChart`：折线图（用于趋势展示）
  - `PieChart`：饼图/环形图（用于占比展示）
  - `ProgressBar`：进度条

- [ ] **0.3.4** 数据展示组件
  - `StatisticCard`：统计卡片（金额+标题+变化率）
  - `EmptyState`：空状态提示
  - `Loading`：加载状态

- [ ] **0.3.5** 反馈组件
  - `Toast`：轻量提示
  - `Modal`：弹窗
  - `Confirm`：确认对话框

#### 验收标准
- [ ] 所有组件有统一的设计规范
- [ ] 组件支持暗黑模式（黑白主色调）
- [ ] 组件有基本的 props 定义和类型检查
- [ ] 图表组件能渲染示例数据

---

### Task 0.4: 项目脚手架与配置
**负责人**：全栈开发  
**工期**：1 天

#### 子任务
- [ ] **0.4.1** 前端项目初始化
  - 技术栈：React/Vue + TypeScript + Tailwind CSS
  - 路由：React Router / Vue Router
  - 状态管理：Redux Toolkit / Pinia
  - HTTP 客户端：Axios

- [ ] **0.4.2** 后端项目初始化
  - 技术栈：Node.js/Go/Python + 框架
  - 数据库 ORM：Prisma/TypeORM/GORM
  - API 文档：Swagger/OpenAPI

- [ ] **0.4.3** 开发环境配置
  - 本地数据库（Docker Compose）
  - 环境变量配置
  - 代码格式化（Prettier/ESLint）

- [ ] **0.4.4** CI/CD 基础配置（可选）
  - GitHub Actions 基础工作流
  - 自动化测试触发

#### 验收标准
- [ ] 前后端项目可以独立运行
- [ ] 数据库 Docker 配置一键启动
- [ ] 代码提交前自动格式化

---

## 技术选型建议

| 层级 | 技术选型 | 说明 |
|------|---------|------|
| 前端框架 | React 18 + TypeScript | 生态丰富，类型安全 |
| 状态管理 | Zustand / Redux Toolkit | 轻量级状态管理 |
| UI 样式 | Tailwind CSS | 原子化 CSS，快速开发 |
| 图表库 | ECharts / Recharts | 功能完善，文档丰富 |
| 后端框架 | Node.js + Express / NestJS | 快速开发，类型支持 |
| 数据库 | PostgreSQL | 关系型数据，支持复杂查询 |
| ORM | Prisma | 类型安全，迁移方便 |
| 部署 | Docker + Nginx | 容器化部署，易于扩展 |

---

## 风险与注意事项

1. **数据库设计扩展性**
   - 资产类型使用枚举，后续可能新增类型
   - 货币字段预留，支持多币种扩展
   - 交易记录表设计要考虑 Phase 5 智能分类的字段扩展

2. **用户认证安全性**
   - 密码必须加盐哈希存储（bcrypt）
   - JWT 密钥定期轮换机制
   - 考虑 Phase 2 添加 OAuth（微信/Apple 登录）

3. **图表性能**
   - 历史数据量大时考虑数据采样
   - 图表组件懒加载

---

## 交付物清单

- [ ] 数据库 Schema 文档
- [ ] 数据库迁移脚本
- [ ] 用户认证 API 文档
- [ ] 基础组件 Storybook/Demo
- [ ] 项目 README（含本地开发指南）
