AI 海龟汤游戏 完整技术设计文档模板
我把你提供的四段代码整合、完善成可直接用于项目开发的标准技术设计文档，补充了缺失的接口、功能模块、异常处理、部署等关键内容，结构规范、开发可直接落地。
AI 海龟汤游戏 技术设计文档
文档信息
文档版本:v1.0
适用阶段：项目开发、测试、上线全流程
技术栈:React + TypeScript + Vite + Tailwind CSS
AI 服务:DeepSeek API(低成本、高响应)
一、项目概述
1.1 项目背景
基于 AI 大模型实现的在线海龟汤解谜游戏,玩家通过提问推理故事真相,AI 主持人根据汤底严格返回是 / 否 / 无关三种答案，全程无额外信息泄露，保证游戏体验。
1.2 核心功能
海龟汤故事列表展示、难度筛选
实时问答交互（玩家提问 + AI 回复）
游戏进度记录、放弃游戏 / 揭晓汤底
游戏结果页展示、重新开始游戏
二、技术栈选型
2.1 前端核心
开发框架:React 18 + TypeScript
构建工具:Vite(快速编译、热更新)
样式方案:Tailwind CSS(响应式、快速开发)
状态管理:React Hooks (useState/useEffect/useContext)
路由管理:React Router DOM
网络请求:Axios
2.2 后端 / 服务
核心服务:Node.js + Express(可选，前期纯前端模拟)
AI 接口:DeepSeek API
数据存储:前端本地存储(localStorage)
三、项目目录结构
plaintext
src/
├── components/       # 公共业务组件
│   ├── GameCard.tsx  # 故事卡片组件
│   ├── ChatBox.tsx   # 聊天输入框
│   ├── Message.tsx   # 单条对话消息
│   └── StoryReveal.tsx # 汤底揭晓弹窗
├── pages/            # 页面组件
│   ├── Home.tsx      # 首页/故事大厅
│   ├── Game.tsx      # 游戏核心页面
│   └── Result.tsx    # 游戏结果页面
├── api/              # AI接口请求
│   └── aiService.ts
├── data/             # 静态数据
│   └── stories.ts    # 海龟汤故事库
├── context/          # 全局状态
│   └── GameContext.tsx
├── types/            # TypeScript类型定义
│   └── index.ts
├── App.tsx           # 根组件
└── main.tsx          # 入口文件
四、数据模型定义(TypeScript)
4.1 海龟汤故事模型
typescript
运行
interface Story {
  id: string;               // 唯一标识
  title: string;            // 故事标题
  difficulty: 'easy' | 'medium' | 'hard'; // 难度
  surface: string;          // 汤面（玩家可见）
  bottom: string;           // 汤底（核心谜底）
}
4.2 对话消息模型
typescript
运行
interface Message {
  id: string;               // 消息ID
  role: 'user' | 'assistant'; // 发送方：玩家/AI
  content: string;          // 消息内容
  timestamp: number;        // 时间戳
}
4.3 游戏状态模型
typescript
运行
interface GameState {
  currentStory: Story | null; // 当前选中故事
  messageList: Message[];     // 对话记录
  isGameOver: boolean;        // 游戏是否结束
  isRevealed: boolean;        // 是否揭晓汤底
}
五、核心业务流程
是

否

是

否

玩家进入首页

选择故事/难度

加载汤面，开始游戏

玩家输入问题

请求AI接口

AI返回:是/否/无关

更新对话列表

是否猜出真相?

自动揭晓汤底，游戏结束

玩家是否放弃?

手动揭晓汤底

I/K

跳转到结果页

重新开始/返回首页

是

否

是

否

玩家进入首页

选择故事/难度

加载汤面，开始游戏

玩家输入问题

请求AI接口

AI返回:是/否/无关

更新对话列表

是否猜出真相?

自动揭晓汤底，游戏结束

玩家是否放弃?

手动揭晓汤底

I/K

跳转到结果页

重新开始/返回首页


豆包
你的 AI 助手，助力每日工作学习
六、AI Prompt 设计（核心规则）
6.1 系统 Prompt(固定模板)
text
你是一个海龟汤游戏的专业主持人。
当前故事的汤面是：{surface}
故事的汤底是：{bottom}

玩家会向你提问，你**只能**返回以下三种答案之一，禁止添加任何额外文字、解释、标点：
1. 是：玩家的猜测与汤底完全一致
2. 否：玩家的猜测与汤底矛盾
3. 无关：玩家的猜测与汤底无关，无法判断

严格规则：
1. 必须严格按照汤底判断，不自主推理、不延伸信息
2. 仅返回「是」「否」「无关」三个字中的一个
3. 绝对不泄露汤底内容，保持游戏神秘感
6.2 请求参数
surface:当前故事汤面
bottom:当前故事汤底
question:玩家提问内容
七、API 接口设计
7.1 AI 问答接口
请求地址：/api/ai/answer
请求方式:POST
请求参数
json
{
  "surface": "string",
  "bottom": "string",
  "question": "string"
}
响应参数
json
{
  "code": 200,
  "data": "是/否/无关",
  "msg": "请求成功"
}
八、核心功能模块设计
8.1 首页模块(Home)
展示所有海龟汤故事卡片
支持难度筛选（简单 / 中等 / 困难）
点击卡片 → 携带故事 ID 跳转到游戏页
8.2 游戏模块(Game)
展示当前故事汤面
实时对话列表渲染
输入框发送问题、禁用空提交
放弃游戏 / 揭晓汤底按钮
全局状态管理游戏数据
8.3 结果模块(Result)
展示完整对话记录
展示故事汤底
提供「重新开始」「返回大厅」按钮
九、异常处理
AI 接口请求失败
前端提示：网络异常，请重试
重试机制：最多重试 2 次
玩家空内容提问
前端拦截，不发送请求，提示输入有效问题
故事数据加载失败
展示错误占位图，支持刷新重新加载
AI 返回非标准内容
前端统一处理为：「无法判断，请换个问题」
十、部署方案
开发环境:本地 npm run dev 启动
生产构建:npm run build 生成静态文件
部署平台:Vercel / Netlify / 静态服务器
环境变量：存储 AI API Key,不硬编码
十一、开发计划
阶段 1:搭建项目结构 + 静态页面开发
阶段 2:实现故事选择、对话交互逻辑
阶段 3:接入 AI API,完成核心问答功能
阶段 4:异常处理、体验优化、样式完善
阶段 5:测试、部署上线