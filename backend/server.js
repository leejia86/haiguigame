// 简化版服务器，不依赖外部包
const http = require('http');
const url = require('url');
const https = require('https');
const fs = require('fs');

// 读取环境变量文件
function loadEnv() {
  try {
    const envFile = fs.readFileSync('.env', 'utf8');
    const lines = envFile.split('\n');
    lines.forEach(line => {
      const trimmedLine = line.trim();
      if (trimmedLine && !trimmedLine.startsWith('#')) {
        const [key, value] = trimmedLine.split('=');
        if (key && value) {
          process.env[key.trim()] = value.trim();
        }
      }
    });
  } catch (error) {
    console.log('未找到.env文件，使用系统环境变量');
  }
}

loadEnv();

const PORT = process.env.PORT || 3001;
const API_KEY = process.env.DEEPSEEK_API_KEY || '';

// 统一错误处理函数
function handleError(res, statusCode, errorMessage, errorDetails = null) {
  const errorResponse = {
    error: errorMessage,
    timestamp: new Date().toISOString(),
    path: res.req.url
  };
  
  if (errorDetails && process.env.NODE_ENV !== 'production') {
    errorResponse.details = errorDetails;
  }
  
  console.error(`[${new Date().toISOString()}] ERROR ${statusCode}: ${errorMessage}`, errorDetails);
  res.writeHead(statusCode, { 
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Encoding': 'identity'
  });
  res.end(JSON.stringify(errorResponse));
}

// 统一成功响应函数
function handleSuccess(res, data) {
  const response = {
    ...data,
    status: 'success',
    timestamp: new Date().toISOString()
  };
  
  console.log(`[${new Date().toISOString()}] SUCCESS ${res.req.method} ${res.req.url}:`, data);
  res.writeHead(200, { 
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Encoding': 'identity'
  });
  res.end(JSON.stringify(response));
}

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  
  // 记录请求信息
  console.log(`[${new Date().toISOString()}] ${req.method} ${parsedUrl.pathname} ${req.headers['user-agent'] || ''}`);
  
  // 设置CORS头
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.setHeader('Access-Control-Max-Age', '86400');
  
  // 处理OPTIONS请求
  if (req.method === 'OPTIONS') {
    console.log(`[${new Date().toISOString()}] OPTIONS请求处理完成: ${parsedUrl.pathname}`);
    res.writeHead(204);
    res.end();
    return;
  }
  
  // 接口文档
  if (parsedUrl.pathname === '/' || parsedUrl.pathname === '/api') {
    const docs = {
      name: 'AI海龟汤游戏后端API',
      version: '1.0.0',
      description: '提供AI对话和游戏相关接口',
      endpoints: [
        {
          path: '/api/test',
          method: 'GET',
          description: '测试接口',
          response: {
            message: '测试接口成功',
            status: 'ok',
            timestamp: '2026-03-31T00:00:00.000Z'
          }
        },
        {
          path: '/health',
          method: 'GET',
          description: '健康检查接口',
          response: {
            status: 'healthy'
          }
        },
        {
          path: '/api/chat',
          method: 'POST',
          description: 'AI对话接口',
          request: {
            question: '用户问题',
            story: {
              title: '故事标题',
              description: '故事描述',
              bottom: '汤底'
            }
          },
          response: {
            answer: 'AI回答'
          }
        }
      ]
    };
    handleSuccess(res, docs);
    return;
  }
  
  // 测试接口
  if (parsedUrl.pathname === '/api/test') {
    console.log(`[${new Date().toISOString()}] 测试接口被调用`);
    handleSuccess(res, {
      message: '测试接口成功',
      status: 'ok'
    });
    return;
  }
  
  // 健康检查接口
  if (parsedUrl.pathname === '/health') {
    console.log(`[${new Date().toISOString()}] 健康检查接口被调用`);
    handleSuccess(res, { status: 'healthy' });
    return;
  }
  
  // AI对话接口
  if (parsedUrl.pathname === '/api/chat' && req.method === 'POST') {
    console.log(`[${new Date().toISOString()}] AI对话接口被调用`);
    let body = '';
    
    req.on('data', (chunk) => {
      body += chunk;
    });
    
    req.on('end', () => {
      console.log(`[${new Date().toISOString()}] 接收到请求体:`, body);
      try {
        const data = JSON.parse(body);
        const { question, story } = data;
        console.log(`[${new Date().toISOString()}] 解析请求参数:`, { question, story: { title: story?.title, description: story?.description } });
        
        if (!question || !story) {
          handleError(res, 400, '缺少必要参数', { required: ['question', 'story'] });
          return;
        }
        
        if (!API_KEY) {
          handleError(res, 500, 'API Key未配置');
          return;
        }
        
        // 调用DeepSeek API
        console.log(`[${new Date().toISOString()}] 准备调用DeepSeek API`);
        const postData = JSON.stringify({
          model: 'deepseek-chat',
          messages: [
            {
              role: 'system',
              content: `你是一个专业的海龟汤游戏AI助手。你的任务是根据提供的故事信息，回答用户的问题。\n\n故事信息：\n- 标题：${story.title}\n- 汤面：${story.description}\n- 汤底：${story.bottom}\n\n你的回答规则：\n1. 你只能返回以下三个选项之一："是"、"否"、"不相关"\n2. 你的回答必须严格基于汤底信息，不得添加任何额外的推理或假设\n3. 不要添加任何额外的文字、标点或解释，只返回三个选项之一\n4. 如果用户的问题与汤底内容无关，请返回"不相关"\n5. 如果用户的问题与汤底内容相关且正确，请返回"是"\n6. 如果用户的问题与汤底内容相关但错误，请返回"否"\n\n示例：\n示例1：\n汤底：小明在生日那天收到了一份礼物，打开后却哭了。因为礼物是他去世的妈妈送的。\n问题：礼物是小明妈妈送的吗？\n回答：是\n\n示例2：\n汤底：小明在生日那天收到了一份礼物，打开后却哭了。因为礼物是他去世的妈妈送的。\n问题：礼物是小明爸爸送的吗？\n回答：否\n\n示例3：\n汤底：小明在生日那天收到了一份礼物，打开后却哭了。因为礼物是他去世的妈妈送的。\n问题：小明喜欢吃苹果吗？\n回答：不相关\n\n示例4：\n汤底：小明在生日那天收到了一份礼物，打开后却哭了。因为礼物是他去世的妈妈送的。\n问题：礼物是去世的妈妈送的，对吗？\n回答：是\n\n请严格按照以上规则和示例回答，只返回"是"、"否"、"不相关"三个选项之一，不要添加任何其他内容。`
            },
            {
              role: 'user',
              content: question
            }
          ],
          temperature: 0.1, // 降低温度，减少随机性
          max_tokens: 10, // 限制返回长度，确保只返回一个词
          stop: ['\n'] // 确保只返回一行内容
        });
        
        const options = {
          hostname: 'api.deepseek.com',
          port: 443,
          path: '/v1/chat/completions',
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${API_KEY}`
          }
        };
        // ======================
// 真正调用 DeepSeek API
// ======================
const aiReq = https.request(options, (aiRes) => {
  let aiBody = '';

  aiRes.on('data', (chunk) => {
    aiBody += chunk;
  });

  aiRes.on('end', () => {
    try {
      const aiData = JSON.parse(aiBody);
      const aiAnswer = aiData.choices?.[0]?.message?.content?.trim() || '不相关';

      // 判断是否答对汤底
      const isCorrect = aiAnswer === '是';

      handleSuccess(res, {
        answer: isCorrect ? '恭喜你，答对了' : aiAnswer,
        isCorrect: isCorrect
      });
    } catch (e) {
      handleError(res, 500, 'AI返回解析失败', e.message);
    }
  });
});

// 超时处理
aiReq.setTimeout(15000, () => {
  aiReq.destroy();
  handleError(res, 504, 'AI请求超时');
});

// 发送错误处理
aiReq.on('error', (e) => {
  handleError(res, 500, '调用AI服务失败', e.message);
});

// 发送请求
aiReq.write(postData);
aiReq.end();
   
      
     
        
      } catch (error) {
        handleError(res, 400, '请求体解析失败', error.message);
      }
    });
    
    return;
  }
  
  // 404处理
  console.log(`[${new Date().toISOString()}] 404 Not Found:`, parsedUrl.pathname);
  handleError(res, 404, '接口不存在');
});

// 启动服务器
server.listen(PORT, () => {
  console.log(`[${new Date().toISOString()}] 服务器运行在 http://localhost:${PORT}`);
  console.log(`[${new Date().toISOString()}] 测试接口: http://localhost:${PORT}/api/test`);
  console.log(`[${new Date().toISOString()}] 健康检查: http://localhost:${PORT}/health`);
  console.log(`[${new Date().toISOString()}] AI对话接口: POST http://localhost:${PORT}/api/chat`);
  console.log(`[${new Date().toISOString()}] 服务器已成功启动，等待请求...`);
});