# 后端服务器说明

## 项目结构
- `server.js` - 主服务器文件
- `package.json` - 项目配置和依赖管理

## 依赖项
- express - Web框架
- cors - 跨域资源共享中间件

## 如何运行

1. 安装依赖（如果尚未安装）
```bash
npm install
```

2. 启动服务器
```bash
npm start
```

3. 服务器将在 `http://localhost:3001` 运行

## 可用接口
- `GET /api/test` - 测试接口
- `GET /health` - 健康检查接口

## 注意事项
- 在生产环境中，应该修改CORS配置，将origin设置为具体的前端域名，而不是使用通配符 `*`
- 可以通过环境变量 `PORT` 来指定服务器端口，默认使用3001