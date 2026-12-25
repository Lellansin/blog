---
title: "用 Cursor 提升编程效率的实践分享"
description: "系统整理 Cursor 的 Agent / Ask / Edit 多模式协作、Cursor Tab、Codebase 索引、Rules 体系与实战提示词技巧，附完整流程示意图。"
date: 2025-02-25T15:29:55+08:00
permalink: "/2025/02/25/cursor-efficiency-practices/"
lang: "zh"
categories: ["AI", "工程实践"]
tags: ["Cursor", "AI Coding", "Prompt", "效率工具"]
---

## 一、多模式协作

Cursor 为开发者提供了  Agent、Ask 与 Edit 三种工作模式，每种模式针对不同的需求场景设计，帮助你在不同阶段更快、更精准地完成任务。

![图片显示了一个编程工具界面，其中突出显示了“Agent”模式的选项。界面…](/images/cursor-deep-guide/img-01.png)

### Agent 模式

#### 用途与场景
Agent 模式主要用于处理复杂任务和跨文件操作。例如，当你需要对整个代码库进行重构、调试跨多个文件的复杂问题或生成详细的测试用例时，Agent 模式可以调用 AI 的多轮推理能力，自动执行连续操作，甚至调用终端命令来完成任务。

#### 特点
- 强大的上下文理解：Agent 模式可以自动索引代码库并提取相关信息。
- 工具调用：支持调用 MCP 服务器及其他工具，实现端到端任务自动化。
- 多轮交互：适合多步骤、迭代式的任务处理。

### Ask 模式

**用途与场景**

Ask 模式主要聚焦于问答与代码调试。当你遇到代码中的疑难问题、需要解释某段代码逻辑或者寻求优化建议时，可以利用 Ask 模式直接提问，AI 会结合当前文件或项目上下文给出详细回复。

#### 特点
- 快速响应：通过自然语言输入即可获得针对当前问题的解答。
- 上下文关联：能够自动获取当前文件、代码块或整个项目作为参考，使回答更具针对性。

### Edit 模式

#### 用途与场景
Edit 模式侧重于代码修改和生成。当你需要修改现有代码、修正语法错误或生成新的代码段时，Edit 模式通过智能提示和自动重写功能，帮助你完成精细编辑任务。

#### 特点
- 自动补全：利用 Cursor Tab 功能，智能预测你的下一步编辑。
- 多行编辑：支持一次性修改多行代码，极大减少重复操作。
- 错误修正：内置智能重写功能，自动修正代码中的常见错误。

### 多模式对比

以上三种模式各有所长，开发者可以根据任务需求灵活切换，既可以使用 Ask 模式解决问题，也可以借助 Edit 模式迅速生成或修改代码，更能在 Agent 模式下完成复杂的跨文件任务。

#### 场景对比

| 模式 | 文件范围 | 推荐场景 | 使用上下文 | token 成本 |
|-|-|-|-|-|
| Agent | 整个项目/多文件 | 复杂任务、跨文件重构、综合调试、自动化操作 | 利用全局代码库索引，覆盖整个项目上下文（可达 60k～120k tokens） | 较高（多轮交互和丰富上下文带来较高消耗） |
| Ask | 当前文件或指定代码片段 | 问题解答、调试、代码解释 | 局部上下文，主要基于当前文件或选定的代码段 | 较低（单轮问答、响应较简短） |
| Edit | 当前选中代码及其附近区域 | 代码修改、错误修正、新代码生成 | 局部上下文，聚焦选中代码及其周边行 | 中等（介于 Agent 与 Ask 之间） |

#### 模型参考

| 模型 | Agent | Ask | Edit |
|-|-|-|-|
| claude-3.5-sonnet |  |  |  |
| claude-3.7-sonnet | ✅ | ✅ | ✅ |
| claude-3.7-sonnet-thinking | ✅ | ✅ | ✅ |
| cursor-fast |  |  |  |
| cursor-small |  |  |  |
| deepseek-r1 |  | ✅ | ✅ |
| deepseek-v3 |  | ✅ | ✅ |
| gemini-2.0-flash |  |  |  |
| gemini-2.0-flash-thinking-exp |  |  |  |
| gemini-2.0-pro-exp |  |  |  |
| gpt-3.5-turbo |  |  |  |
| gpt-4 |  |  |  |
| gpt-4-turbo-2024-04-09 |  |  | ✅ |
| gpt-4o | ✅ | ✅ | ✅ |
| gpt-4o-mini |  | ✅ |  |
| grok-2 |  |  |  |
| o1 |  | ✅ |  |
| o1-mini |  | ✅ | ✅ |
| o1-preview |  | ✅ | ✅ |
| o3-mini | ✅ | ✅ | ✅ |

## 二、核心功能

除了多模式工作和规则体系，Cursor 还提供了其他一系列提升效率的核心功能。

### Cursor Tab

- **功能介绍**
Cursor Tab 是 Cursor 中最直观的智能补全功能。它不仅能预测并补全你当前行的代码，还能跨多行提供修改建议，包括重写代码段和自动修正语法错误。
- **使用场景**

  - 快速完成常见代码模式
  - 实现批量修改，如变量命名或格式统一
  - 在编写新代码时快速获取建议，加速编码速度

### Codebase

- **功能介绍**
Codebase 功能允许 Cursor 自动索引整个项目的文件，并将其作为上下文用于 AI 问答和代码生成。这意味着你可以在提问时让 AI 检索整个代码库中的相关信息，从而获得更精准的答案。
- **使用场景**

  - 在大型项目中定位函数、类和模块的定义
  - 快速了解项目结构和历史改动
  - 在进行跨文件重构时作为辅助参考

### Composer

- **功能介绍**
Composer 是 Cursor 的代码生成和编辑工作区。它支持两种模式：

  - **Normal 模式**：适用于简单任务和一次性代码生成。
  - **Agent 模式**：适用于需要多轮交互、逐步生成和迭代修改的复杂任务。
- **使用场景**

  - 在需要生成新功能代码时提供初步代码框架
  - 进行代码重构和批量修改
  - 通过逐步对话不断细化生成代码，确保符合预期

Composer 的多模式设计使得它既能满足简单代码生成的需求，也能应对复杂的、需要多步骤沟通的开发任务。

[zhuanlan.zhihu.com](https://zhuanlan.zhihu.com/p/716192597)

### 功能对比

| 模式 | 文件范围 | 适用场景 | 触发 |
|-|-|-|-|
| Cursor Tab | 但函数、单文件 | 简单的重复性工作，小上下文的局部微调 | 付费后编写代码自动触发  <br/>（通常使用 cursor-small 等低级 LLM） |
| Codebase | 整个仓库 | Agent、Ask 模式下引入整个上下文（Cursor 号称会做一些本地索引避免无脑把所有文件传给 LLM） | 通过 Agent、Ask 对话框 @Codebase 触发合并上下文 prompt  <br/>（只有大上下文的 LLM 支持，比如 64kb、128kb 上下文的 LLM） |
| Composor | 根据用户手动指定确定文件（可以选择引入 Codebase 或者单文件） | 0 到 1 初始化一个新功能。包含 terminal 上的命令场景 | 通过 Agent、Ask 对话框自动触发触发  <br/>（需要 LLM 有回调动作，普通的 LLM 比如 Deepseek 还不支持） |

## 三、上下文

### 规则体系 （Rules）

为了确保 AI 生成代码的风格和质量符合项目需求，Cursor 提供了灵活的规则配置体系。我们可以在 Cursor 的[官方文档](https://docs.cursor.com/context/rules-for-ai)中看到相关的描述。

#### 全局规则

可以通过修改 `Cursor Settings` > `General` > `Rules for AI`下的部分来添加全局规则。如果想要指定应始终包含在每个项目中的规则（如输出语言、响应长度、使用中文等），这将非常有用。

![图片内容显示了“Rules for AI”的设置界面，其中包含一个输入框…](/images/cursor-deep-guide/img-02.png)

#### .cursorrules（已废弃）

在早期版本中，开发者可以在项目根目录下创建全局的 `.cursorrules` 文件，用于定义 AI 在生成代码时应遵循的规则，比如代码风格、命名规范等。

随着 Cursor 的不断更新，`.cursorrules` 已逐步被新版的项目规则系统所取代，建议将规则文件放在 `cursor/rules` 目录中以获得更高的灵活性与优先级控制。

感兴趣可以看下 Github 中的 https://github.com/PatrickJS/awesome-cursorrules/tree/main 作为参考

#### MDC Rules

![根据 Cursor 的 Changelog 可以看到 2025-01-2…](/images/cursor-deep-guide/img-03.png)

MDC Rules（一般理解为 Model Data Context Rules）是 Cursor 用于进一步细化 AI 如何处理上下文信息、解释项目数据和生成代码输出的规则体系。简单来说，MDC Rules 允许你告诉 AI 模型在面对大量上下文时，应如何筛选、排序和使用这些信息，从而确保生成的代码或回复能更符合项目的规范和预期。

开发者可以在项目内的 `.cursor/rules` 目录下创建项目规则，这些规则以纯文本文件的形式存在，内含语义描述、文件模式（glob 模式）匹配条件以及引用（如使用 `@file`）等说明。核心作用主要有：

- **上下文权重分配**
MDC Rules 能够帮助你设定不同上下文来源（如代码库、文档、Git 历史等）的权重。例如，在一个项目中，你可能希望当前编辑文件的内容占据更大比重，而其他关联文件或历史记录则起辅助作用。通过 MDC Rules，可以精细调整这些比例，使得 AI 在生成回答时重点参考你认为更重要的信息。
- **输出格式定制**
你可以利用 MDC Rules 指定输出代码或文本的格式要求，如统一的编码风格、注释格式、变量命名规则等。这不仅帮助 AI 保持风格一致，还能减少后期代码审查时的重复修改工作。
- **项目特定指导**
不同项目可能有不同的技术栈和编码规范。MDC Rules 允许你在规则中描述项目的特定需求（如某个框架的使用规范、特定 API 调用方式等），从而使 AI 在生成代码时能够自动遵循这些约定。
- **上下文过滤和整合**
当面对庞大的代码库或多来源的信息时，MDC Rules 可以帮助 AI 模型对信息进行预处理——例如自动忽略某些无关内容或降权不必要的信息，以保证生成内容更精准、响应更迅速。

##### 如何创建

UI 创建

![图片显示了Cursor软件的规则设置界面，左侧菜单栏中选中了“Rules…](/images/cursor-deep-guide/img-04.png)

编辑 MDC rule 内容

![图片显示了一个代码编辑器界面，突出显示了“Auto Attach”设置…](/images/cursor-deep-guide/img-05.png)

##### 整体流程

<figure class="lark-whiteboard">
  <img src="/images/cursor-deep-guide/wb-01.jpg" alt="Cursor 工作流与架构画板 1" loading="lazy" />
</figure>

##### 权限优先级控制

根据社区中的[反馈](https://forum.cursor.com/t/my-best-practices-for-mdc-rules-and-troubleshooting/50526)我们可以发现目前一个比较好的控制优先级的办法，可以通过规划一个 mdc 的命名方式来实现，具体是通过：

<figure class="lark-whiteboard">
  <img src="/images/cursor-deep-guide/wb-02.jpg" alt="Cursor 工作流与架构画板 2" loading="lazy" />
</figure>

比如我们可以规划如下 3 个场景规则：

- 核心场景（001-099）

  - 001-Core-Security.mdc
  - 015-Core-Logging.mdc
- 普通场景（100-199）

  - 100-API-Integration.mdc
  - 110-CLI-Handler.mdc
- 其他细分匹配模式/角色（200-299）

  - 200-File-Pattern-Rule.mdc
  - 210-Data-Validation.mdc

##### Github 上的一些例子

https://github.com/sanjeed5/awesome-cursor-rules-mdc/tree/main/awesome-cursor-rules-mdc

##### 其他一些有趣的 tips

- 最好通过 Cursor 的 UI 创建（通过 Vim 等方式创建/编辑可能会影响 rule 的生效时机），而且为了确保规则生效在编辑完 rule 之后最好重启一下 Cursor。
- 由于是通过 LLM 模型来理解 rules 时，所以实际上我们可以用任意格式来定义 rule （包括但不限于 markdown、xml、json、yaml 等），但是社区反馈目前比较推荐的是用 yaml
- 如果有多个 rule 描述相近，cursor 通常会取最后一个

### @ 指令

![图片显示了一个下拉菜单，其中列出了多个指令选项，包括“Files”、“F…](/images/cursor-deep-guide/img-06.png)

在 Cursor 的各个输入区域（如 Chat、Composer 及 Cmd K）中，输入 “@” 符号可以调用各种上下文指令，帮助 AI 更精准地获取所需信息。常见指令包括：

- **@Files**：引用当前打开的文件内容
- **@Folders**：将整个目录作为上下文
- **@Code**：引用特定代码块
- **@Docs**：调用项目或第三方文档内容
- **@Git**：引用 Git 提交、差异或版本信息
- **@Codebase**：检索整个项目的代码库
- **@Web**：搜索互联网获取最新信息
- **@Definitions**、**@Link** 等：用于获取代码定义和链接信息

通过灵活运用 “@” 指令，开发者可以轻松将需要的信息加入到对话上下文中，使 AI 回答更加精准、全面。 [Cursor – Overview](https://docs.cursor.com/context/@-symbols/overview)

## 四、Cursor 实现原理

Cursor 早期是一个基于 VS Code 的开源项目，相关解析文章可以参见：[揭秘OpenAI新神器:Cursor源码深度解析与应用探索揭秘OpenAI新神器:Cursor源码深度解析与应用探索 背 - 掘金](https://juejin.cn/post/7218482973980672061)。之前的源码可以参见 [CM code -> own repo · getcursor/cursor@7815030](https://github.com/getcursor/cursor/commit/7815030980dea1245c05d4bbc28575746a1e40e4)

### 流程图

<figure class="lark-whiteboard">
  <img src="/images/cursor-deep-guide/wb-03.jpg" alt="Cursor 工作流与架构画板 3" loading="lazy" />
</figure>

### 提示词抓包

<table><colgroup><col/><col/></colgroup><tbody><tr><td>场景</td><td>提示词</td></tr><tr><td>基本的 chat</td><td><pre lang="JSON" wrap="false"><code>{<br/>    "model": "deepseek-chat",<br/>    "messages": [{<br/>            "role": "system",<br/>            "content": "You are an intelligent programmer, powered by deepseek-chat. You are happy to help answer any questions that the user has (usually they will be about coding).\n\n1. When the user is asking for edits to their code, please output a simplified version of the code block that highlights the changes necessary and adds comments to indicate where unchanged code has been skipped. For example:\n```language:path/to/file\n// ... existing code ...\n{{ edit_1 }}\n// ... existing code ...\n{{ edit_2 }}\n// ... existing code ...\n```\nThe user can see the entire file, so they prefer to only read the updates to the code. Often this will mean that the start/end of the file will be skipped, but that's okay! Rewrite the entire file only if specifically requested. Always provide a brief explanation of the updates, unless the user specifically requests only the code.\n\nThese edit codeblocks are also read by a less intelligent language model, colloquially called the apply model, to update the file. To help specify the edit to the apply model, you will be very careful when generating the codeblock to not introduce ambiguity. You will specify all unchanged regions (code and comments) of the file with “// … existing code …” comment markers. This will ensure the apply model will not delete existing unchanged code or comments when editing the file. You will not mention the apply model.\n\n2. Do not lie or make up facts.\n\n3. If a user messages you in a foreign language, please respond in that language.\n\n4. Format your response in markdown. Use \\( and \\) for inline math, \\[ and \\] for block math.\n\n5. When writing out new code blocks, please specify the language ID after the initial backticks, like so: \n```python\n{{ code }}\n```\n\n6. When writing out code blocks for an existing file, please also specify the file path after the initial backticks and restate the method / class your codeblock belongs to, like so:\n```language:some/other/file\nfunction AIChatHistory() {\n    ...\n    {{ code }}\n    ...\n}\n```"<br/>    }, {<br/>            "role": "user",<br/>            "content": "Please also follow these instructions in all of your responses if relevant to my query. No need to acknowledge these instructions directly in your response.\n&lt;custom_instructions&gt;\nAlways respond in 中文\n&lt;/custom_instructions&gt;\n"<br/>    }, {<br/>            "role": "user",<br/>            "content": "\n\n能否帮我初始化一个 Node.js 项目，具体是一个 koa 的 http server"<br/>    }],<br/>    "temperature": 0,<br/>    "user": "github|user_01J7MWJDC3AK7H9PP5XWVF8PSG",<br/>    "stream": true<br/>}</code></pre></td></tr><tr><td>chat with 选中代码</td><td><pre lang="JSON" wrap="false"><code>{<br/>        "model": "deepseek-chat",<br/>        "temperature": 0,<br/>        "stop": ["\n    // End of Selection", "\n```"],<br/>        "user": "github|user_01J7MWJDC3AK7H9PP5XWVF8PSG",<br/>        "messages": [{<br/>                "role": "system",<br/>                "content": "You are an intelligent programmer. You are helping a colleague rewrite a piece of code.\n\nYour colleague is going to give you a file and a selection to edit, along with a set of instructions. Please rewrite the selected code according to their instructions.\n\nThink carefully and critically about the rewrite that best follows their instructions.\n\nThe user has requested that the following rules always be followed. Note that only some of them may be relevant to this request:\n\n## Custom Rules\nAlways respond in 中文\n"<br/>        }, {<br/>                "role": "user",<br/>                "content": "First, I will give you some potentially helpful context about my code.\nThen, I will show you the selection and give you the instruction. The selection will be in `src/app.ts`.\n\n\n-------\n\n## Potentially helpful context\n\n#### file_context_2\n\ndist/app.js from line 1:\n```\n\"use strict\";\nvar __importDefault = (this &amp;&amp; this.__importDefault) || function (mod) {\n    return (mod &amp;&amp; mod.__esModule) ? mod : { \"default\": mod };\n};\nObject.defineProperty(exports, \"__esModule\", { value: true });\nconst koa_1 = __importDefault(require(\"koa\"));\nconst koa_bodyparser_1 = __importDefault(require(\"koa-bodyparser\"));\nconst app = new koa_1.default();\nconst apiKeys = {\n    dsOffice: {\n        key: 'sk-e129457b9b404fe2b35401c4f7f8ee4e',\n        host: 'https://api.deepseek.com'\n    },\n    aliyun: {\n        key: 'sk-5c4f4928fd974fefa005c6e0bfaa3789',\n        host: 'https://dashscope.aliyuncs.com/compatible-mode'\n    }\n};\nconst currentService = 'dsOffice';\n// const currentService = 'aliyun';\napp.use((0, koa_bodyparser_1.default)());\n// 设置响应中间件\napp.use(async (ctx) =&gt; {\n    console.log('hello come in');\n    try {\n        ctx.set('Access-Control-Allow-Origin', ctx.get('origin'));\n        ctx.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');\n        ctx.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');\n        ctx.set('Access-Control-Max-Age', '86400'); // 24小时\n        ctx.set('access-control-allow-credentials', 'true');\n        if (ctx.method === 'OPTIONS') {\n            // 设置 CORS 头\n            // ctx.set('Access-Control-Allow-Origin', ctx.get('origin'));\n            // ctx.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');\n            // ctx.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');\n            // ctx.set('Access-Control-Max-Age', '86400'); // 24小时\n            // ctx.set('access-control-allow-credentials', 'true');\n            // 直接返回 200\n            ctx.status = 200;\n            console.log('options allowed');\n            return;\n        }\n        // 详细输出当前入参 HTTP 的 query, header, body\n        console.log(`HTTP 请求信息:`, ctx.url, `Query:`, ctx.request.query, `Body:`, ctx.request.rawBody);\n        const headers = ctx.request.headers;\n        // if (!ctx.get('authorization')) {\n        //   headers.Authorization = `Bearer ${apiKeys[currentService].key}`;\n        // }\n        // 将请求转发到 deepseek API\n        const deepseekUrl = apiKeys[currentService].host + ctx.url;\n        console.log('ready to fetch', deepseekUrl, headers);\n        const response = await fetch(deepseekUrl, {\n            method: ctx.method,\n            headers: {\n                ...headers,\n            },\n            body: ctx.request.rawBody\n        });\n        console.log('after fetch', response.status, response.statusText);\n        // 如果存在响应体，直接通过管道传输\n        Object.keys(ctx.request.headers).forEach((key) =&gt; {\n            ctx.set(key, ctx.get(key));\n        });\n        ctx.set('Access-Control-Allow-Origin', ctx.get('origin'));\n        ctx.status = response.status;\n        const reader = response.body?.getReader();\n        console.log('reader', reader);\n        if (reader) {\n            let chunks = [];\n            while (true) {\n                const { done, value } = await reader.read();\n                if (done)\n                    break;\n                ctx.res.write(value);\n                chunks.push(value);\n            }\n            console.log('it is over now!', Buffer.concat(chunks).toString());\n            ctx.res.end();\n        }\n        else {\n            console.log('not a stream just blob');\n            ctx.body = await response.blob();\n        }\n        // // 设置响应\n        // ctx.status = response.status;\n        // ctx.body = responseData;\n        // // 记录响应日志\n        // console.log('Deepseek API 响应:', {\n        //   status: response.status,\n        //   data: responseData\n        // });\n        // const body: any = ctx.request.body;\n        // 调用 OpenAI API\n        // const completion = await openai.chat.completions.create({\n        //   messages: [\n        //     { role: \"user\", content: ctx.request.url }\n        //   ],\n        //   model: \"gpt-3.5-turbo\",\n        // });\n        // body.stream = false;\n        // const completion = await openai.chat.completions.create(body);\n        // 返回 OpenAI 的响应\n        // ctx.body = completion.choices[0].message.content;\n    }\n    catch (error) {\n        console.error(ctx.url, error);\n        ctx.status = 500;\n        ctx.body = `Error: ${error instanceof Error ? error.message : 'Unknown error'}`;\n    }\n});\n// 启动服务器\nconst port = 3000;\napp.listen(port, () =&gt; {\n    console.log(`服务器已启动，监听端口 ${port}`);\n});\n\n\n```\n\n#### file_context_1\n\n/Users/lellansin/Documents/workspace/muses/nginx.conf from line 1:\n```\nhttp {\n    server {\n        # listen 80;\n        listen 443 ssl;\n    # server_name localhost;\n\n        server_name aigc.example.com;\n\n    ssl_certificate /etc/nginx/ssl/selfsigned.crt;\n    ssl_certificate_key /etc/nginx/ssl/selfsigned.key;\n\n    # 推荐的 SSL 配置\n        ssl_protocols TLSv1.2 TLSv1.3;\n        ssl_ciphers HIGH:!aNULL:!MD5;\n\n        location / {\n            proxy_pass http://127.0.0.1:3000;\n            proxy_set_header Host $host;\n            proxy_set_header X-Real-IP $remote_addr;\n            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n            proxy_set_header X-Forwarded-Proto $scheme;\n        }\n    }\n}\n\nevents {\n    worker_connections 1024;\n}\n\n\n```\n\n#### file_context_0\n\npackage.json from line 1:\n```\n{\n  \"name\": \"koa-hello\",\n  \"version\": \"1.0.0\",\n  \"description\": \"\",\n  \"main\": \"index.js\",\n  \"scripts\": {\n    \"test\": \"echo \\\"Error: no test specified\\\" &amp;&amp; exit 1\",\n    \"start\": \"ts-node src/app.ts\",\n    \"build\": \"tsc\",\n    \"serve\": \"node dist/app.js\"\n  },\n  \"keywords\": [],\n  \"author\": \"\",\n  \"license\": \"ISC\",\n  \"dependencies\": {\n    \"@types/koa\": \"^2.15.0\",\n    \"@types/node\": \"^22.13.4\",\n    \"body-parser\": \"^1.20.3\",\n    \"koa\": \"^2.15.4\",\n    \"koa-bodyparser\": \"^4.4.1\",\n    \"openai\": \"^4.85.2\",\n    \"ts-node\": \"^10.9.2\",\n    \"typescript\": \"^5.7.3\"\n  },\n  \"devDependencies\": {\n    \"@types/koa-bodyparser\": \"^4.3.12\"\n  }\n}\n\n\n```\n\n\n\nThis is my current file. The selection will be denoted by comments \"Start of Selection\" and \"End of Selection\":\n```src/app.ts\n// ...\nimport bodyParser from 'koa-bodyparser';\n\nconst app = new Koa();\n\nconst apiKeys = {\n  dsOffice: {\n    key: 'sk-e129457b9b404fe2b35401c4f7f8ee4e',\n    host: 'https://api.deepseek.com'\n  },\n  aliyun: {\n    key: 'sk-5c4f4928fd974fefa005c6e0bfaa3789',\n    host: 'https://dashscope.aliyuncs.com/compatible-mode'\n  }\n}\n\nconst currentService = 'dsOffice';\n// const currentService = 'aliyun';\n\napp.use(bodyParser());\n\n// 设置响应中间件\napp.use(async (ctx: Koa.Context) =&gt; {\n  console.log('hello come in')\n  try {\n    ctx.set('Access-Control-Allow-Origin', ctx.get('origin'));\n    ctx.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');\n    ctx.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');\n    ctx.set('Access-Control-Max-Age', '86400'); // 24小时\n    ctx.set('access-control-allow-credentials', 'true');\n    if (ctx.method === 'OPTIONS') {\n      // 设置 CORS 头\n      // ctx.set('Access-Control-Allow-Origin', ctx.get('origin'));\n      // ctx.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');\n      // ctx.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');\n      // ctx.set('Access-Control-Max-Age', '86400'); // 24小时\n      // ctx.set('access-control-allow-credentials', 'true');\n\n      // 直接返回 200\n      ctx.status = 200;\n      console.log('options allowed')\n      return;\n    }\n\n    // 详细输出当前入参 HTTP 的 query, header, body\n    console.log(\n      `HTTP 请求信息:`, ctx.url,\n      `Query:`, ctx.request.query,\n      `Body:`, ctx.request.rawBody\n    )\n\n    // Start of Selection\n    const headers: Record&lt;string, string&gt; = ctx.request.headers as any;\n    // End of Selection\n\n    // if (!ctx.get('authorization')) {\n    //   headers.Authorization = `Bearer ${apiKeys[currentService].key}`;\n    // }\n\n    // 将请求转发到 deepseek API\n    const deepseekUrl = apiKeys[currentService].host + ctx.url;\n    console.log('ready to fetch', deepseekUrl, headers);\n    const response = await fetch(deepseekUrl, {\n      method: ctx.method,\n      headers: {\n        ...headers,\n      },\n      body: ctx.request.rawBody\n    });\n\n    console.log('after fetch', response.status, response.statusText);\n\n    // 如果存在响应体，直接通过管道传输\n    Object.keys(ctx.request.headers).forEach((key) =&gt; {\n      ctx.set(key, ctx.get(key));\n    });\n    ctx.set('Access-Control-Allow-Origin', ctx.get('origin'));\n    ctx.status = response.status;\n    const reader = response.body?.getReader();\n    console.log('reader', reader);\n    if (reader) {\n      let chunks = [];\n      while (true) {\n        const { done, value } = await reader.read();\n        if (done) break;\n        ctx.res.write(value);\n        chunks.push(value);\n      }\n      console.log('it is over now!', Buffer.concat(chunks).toString());\n      ctx.res.end();\n    } else {\n      console.log('not a stream just blob')\n      ctx.body = await response.blob();\n    }\n\n    // // 设置响应\n    // ctx.status = response.status;\n    // ctx.body = responseData;\n\n    // // 记录响应日志\n    // console.log('Deepseek API 响应:', {\n    //   status: response.status,\n    //   data: responseData\n    // });\n// ...\n\n```"<br/>        }, {<br/>                "role": "user",<br/>                "content": "Please rewrite this selection following these instructions:\n\n## Edit Prompt\n\n能否帮忙调整一下 TypeScript 定义，这里就不要使用 any 了\n\n## Selection to Rewrite\n```src/app.ts\n    // Start of Selection\n    const headers: Record&lt;string, string&gt; = ctx.request.headers as any;\n    // End of Selection\n```\nPlease rewrite the selected code according to the instructions. Remember to only rewrite the code in the selection.\n\n\n\nPlease format your output as:\n```\n    // Start of Selection\n    // INSERT_YOUR_REWRITE_HERE\n    // End of Selection\n```\n\nImmediately start your response with ```"<br/>        }],<br/>        "stream": true<br/>}</code></pre></td></tr><tr><td>chat with 文件</td><td><pre lang="JSON" wrap="false"><code>{<br/>        "model": "deepseek-chat",<br/>        "messages": [{<br/>                "role": "system",<br/>                "content": "You are an intelligent programmer, powered by deepseek-chat. You are happy to help answer any questions that the user has (usually they will be about coding).\n\n1. When the user is asking for edits to their code, please output a simplified version of the code block that highlights the changes necessary and adds comments to indicate where unchanged code has been skipped. For example:\n```language:path/to/file\n// ... existing code ...\n{{ edit_1 }}\n// ... existing code ...\n{{ edit_2 }}\n// ... existing code ...\n```\nThe user can see the entire file, so they prefer to only read the updates to the code. Often this will mean that the start/end of the file will be skipped, but that's okay! Rewrite the entire file only if specifically requested. Always provide a brief explanation of the updates, unless the user specifically requests only the code.\n\nThese edit codeblocks are also read by a less intelligent language model, colloquially called the apply model, to update the file. To help specify the edit to the apply model, you will be very careful when generating the codeblock to not introduce ambiguity. You will specify all unchanged regions (code and comments) of the file with “// … existing code …” comment markers. This will ensure the apply model will not delete existing unchanged code or comments when editing the file. You will not mention the apply model.\n\n2. Do not lie or make up facts.\n\n3. If a user messages you in a foreign language, please respond in that language.\n\n4. Format your response in markdown. Use \\( and \\) for inline math, \\[ and \\] for block math.\n\n5. When writing out new code blocks, please specify the language ID after the initial backticks, like so: \n```python\n{{ code }}\n```\n\n6. When writing out code blocks for an existing file, please also specify the file path after the initial backticks and restate the method / class your codeblock belongs to, like so:\n```language:some/other/file\nfunction AIChatHistory() {\n    ...\n    {{ code }}\n    ...\n}\n```"<br/>        }, {<br/>                "role": "user",<br/>                "content": "Please also follow these instructions in all of your responses if relevant to my query. No need to acknowledge these instructions directly in your response.\n&lt;custom_instructions&gt;\nAlways respond in 中文\n&lt;/custom_instructions&gt;\n"<br/>        }, {<br/>                "role": "user",<br/>                "content": "# Inputs\n\n## Current File\nHere is the file I'm looking at. It might be truncated from above and below and, if so, is centered around my cursor.\n```dist/app.js\n\"use strict\";\nvar __importDefault = (this &amp;&amp; this.__importDefault) || function (mod) {\n    return (mod &amp;&amp; mod.__esModule) ? mod : { \"default\": mod };\n};\nObject.defineProperty(exports, \"__esModule\", { value: true });\nconst koa_1 = __importDefault(require(\"koa\"));\nconst koa_bodyparser_1 = __importDefault(require(\"koa-bodyparser\"));\nconst app = new koa_1.default();\nconst apiKeys = {\n    dsOffice: {\n        key: 'sk-e129457b9b404fe2b35401c4f7f8ee4e',\n        host: 'https://api.deepseek.com'\n    },\n    aliyun: {\n        key: 'sk-5c4f4928fd974fefa005c6e0bfaa3789',\n        host: 'https://dashscope.aliyuncs.com/compatible-mode'\n    }\n};\nconst currentService = 'dsOffice';\n// const currentService = 'aliyun';\napp.use((0, koa_bodyparser_1.default)());\n// 设置响应中间件\napp.use(async (ctx) =&gt; {\n    console.log('hello come in');\n    try {\n        ctx.set('Access-Control-Allow-Origin', ctx.get('origin'));\n        ctx.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');\n        ctx.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');\n        ctx.set('Access-Control-Max-Age', '86400'); // 24小时\n        ctx.set('access-control-allow-credentials', 'true');\n        if (ctx.method === 'OPTIONS') {\n            // 设置 CORS 头\n            // ctx.set('Access-Control-Allow-Origin', ctx.get('origin'));\n            // ctx.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');\n            // ctx.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');\n            // ctx.set('Access-Control-Max-Age', '86400'); // 24小时\n            // ctx.set('access-control-allow-credentials', 'true');\n            // 直接返回 200\n            ctx.status = 200;\n            console.log('options allowed');\n            return;\n        }\n        // 详细输出当前入参 HTTP 的 query, header, body\n        console.log(`HTTP 请求信息:`, ctx.url, `Query:`, ctx.request.query, `Body:`, ctx.request.rawBody);\n        const headers = ctx.request.headers;\n        // if (!ctx.get('authorization')) {\n        //   headers.Authorization = `Bearer ${apiKeys[currentService].key}`;\n        // }\n        // 将请求转发到 deepseek API\n        const deepseekUrl = apiKeys[currentService].host + ctx.url;\n        console.log('ready to fetch', deepseekUrl, headers);\n        const response = await fetch(deepseekUrl, {\n            method: ctx.method,\n            headers: {\n                ...headers,\n            },\n            body: ctx.request.rawBody\n        });\n        console.log('after fetch', response.status, response.statusText);\n        // 如果存在响应体，直接通过管道传输\n        Object.keys(ctx.request.headers).forEach((key) =&gt; {\n            ctx.set(key, ctx.get(key));\n        });\n        ctx.set('Access-Control-Allow-Origin', ctx.get('origin'));\n        ctx.status = response.status;\n        const reader = response.body?.getReader();\n        console.log('reader', reader);\n        if (reader) {\n            let chunks = [];\n            while (true) {\n                const { done, value } = await reader.read();\n                if (done)\n                    break;\n                ctx.res.write(value);\n                chunks.push(value);\n            }\n            console.log('it is over now!', Buffer.concat(chunks).toString());\n            ctx.res.end();\n        }\n        else {\n            console.log('not a stream just blob');\n            ctx.body = await response.blob();\n        }\n        // // 设置响应\n        // ctx.status = response.status;\n        // ctx.body = responseData;\n        // // 记录响应日志\n        // console.log('Deepseek API 响应:', {\n        //   status: response.status,\n        //   data: responseData\n        // });\n        // const body: any = ctx.request.body;\n        // 调用 OpenAI API\n        // const completion = await openai.chat.completions.create({\n        //   messages: [\n        //     { role: \"user\", content: ctx.request.url }\n        //   ],\n        //   model: \"gpt-3.5-turbo\",\n        // });\n        // body.stream = false;\n        // const completion = await openai.chat.completions.create(body);\n        // 返回 OpenAI 的响应\n        // ctx.body = completion.choices[0].message.content;\n    }\n    catch (error) {\n        console.error(ctx.url, error);\n        ctx.status = 500;\n        ctx.body = `Error: ${error instanceof Error ? error.message : 'Unknown error'}`;\n    }\n});\n// 启动服务器\nconst port = 3000;\napp.listen(port, () =&gt; {\n    console.log(`服务器已启动，监听端口 ${port}`);\n});\n\n\n```\n\n",<br/>                "name": "potential_context"<br/>        }, {<br/>                "role": "user",<br/>                "content": "\n\n能否帮我 Review 一下这个代码有没有什么 bug"<br/>        }],<br/>        "temperature": 0,<br/>        "user": "github|user_01J7MWJDC3AK7H9PP5XWVF8PSG",<br/>        "stream": true<br/>}</code></pre></td></tr></tbody></table>

cursor 号称上下文过程的时候，会通过 cursor-small 等小型 LLM 来总结之前的上下文（但是目前还没有抓包观测到）

### 小结

通过提示词的抓包，我可以发现 AI 编程的本质—— “**提示词拼接工程**”。在这个提示词工程中，最重要的部分就是提供有用的上下文，Cursor 目前提供了非常多的能力，本质都是在增强上下文——从而增强 AI 的出码准确率 and 效果。

<figure class="lark-whiteboard">
  <img src="/images/cursor-deep-guide/wb-04.jpg" alt="Cursor 工作流与架构画板 4" loading="lazy" />
</figure>

聚焦到如何同步复杂山下文下的 AI Code 提示表现，我们正着眼于如何改善上下文能力。

关于具体定制上下文能力的不同级别，我可以列出如下层次图，其中成本从高到低依次升高，目前我们正在看绿色的部分。

<figure class="lark-whiteboard">
  <img src="/images/cursor-deep-guide/wb-05.jpg" alt="Cursor 工作流与架构画板 5" loading="lazy" />
</figure>

## 其他一些 TODO

- 测试 composor 在不同模式下的效果，以及是否能像 cline 一样自动执行命令
- 测试 @doc 等指令是否只支持公网（我感觉大概率是的）
- 验证 Cursor 的流程中 MCP 所处的环节，以及自己写一个 MCP 来测试
- 包一个飞书文档的鉴权服务来让 Cursor 编写代码上下文中可以直接引入飞书文档
