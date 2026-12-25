---
title: "Claude Code 原理分析"
description: "深度剖析 Claude Code 的分层架构、React-in-Terminal 终端渲染、多平台 LLM 抽象层、MCP 传输状态机、数据转换管道与工具编排控制流。"
date: 2025-11-14T14:50:31+08:00
permalink: "/2025/11/14/claude-code-architecture-analysis/"
lang: "zh"
categories: ["AI", "工程实践"]
tags: ["Claude Code", "AI Agent", "MCP", "架构分析"]
---

## 整体分层架构

![图片展示了Claude Code的分层架构。最上层是User Inter…](/images/claude-code-architecture/img-01.png)

## 依赖组成：Claude Code 的基础底座

![图片展示了Claude Code的架构图。左侧为终端UI层，包含reac…](/images/claude-code-architecture/img-02.jpg)

### 终端 UI：React-in-Terminal 架构
与传统的命令式状态管理命令行工具不同,Claude Code利用React的状态协调算法来管理终端UI。Claude Code 在终端 (CLI) 界面中，采用了类似 Web 前端的技术栈：包括 React（版本 “^18.2.0”）、Ink（“^3.2.0”）、以及 Yoga（“^2.0.0-beta.1”）三者组合。

- 为什么这样做？

  - Terminal 中的虚拟 DOM ：每次 UI 更新都通过 React 的 diff 算法，再通过 Yoga-layout 引擎来计算字符位置。
  - 声明式管理 UI 状态（如权限弹窗、进度指示、并行工具执行）以声明式的方式进行管理。
  - 性能优化：Yoga 的 WebAssembly (WASM) 模块可在终端中实现亚毫秒级布局计算，即便 UI 较复杂。

### 多平台 LLM 抽象层 (Multi-Platform LLM Abstraction Layer)
![图片展示了Claude Code的LLM集成架构。上方为LLM Inte…](/images/claude-code-architecture/img-03.png)

根据其依赖我们可以分析发现 Claude Code 支持多供应商 (multi-vendor) 的 LLM 平台适配

| LLM 供应商 | SDK | Streaming | 特色 feature |
|-|-|-|-|
| Anthropic | @modelcontextprotocol/sdk(原生SDK) | 完整SSE | 思维模块,缓存控制 |
| AWS Bedrock | @aws-sdk/client-bedrock-runtime | 定制适配器 | 跨区域故障转移,SigV4认证 |
| Google Vertex | google-auth-library+自定义 | 通过适配器 | 自动令牌刷新 |

适配逻辑示例推断为：提供一个通用工厂类 (LLMClientFactory) 来根据 provider 选择相应适配器。

![图片展示的是Claude Code中LLMClientFactory类的…](/images/claude-code-architecture/img-04.png)

- 此设计的好处在于：

  - 容易切换或增加新的 LLM 提供商
  - 支持不同特性的 SDK（例如流式 SSE、跨区域故障切换、自动 token 刷新）

### 可观察性、错误追踪与性能监控
Claude Code 使用三个互补的系统实现了一个全面的可观测性策略：

```text Text
┌─ Error Tracking ──────────┐  ┌─ Metrics ─────────────┐  ┌─ Feature Flags ────┐
│ @sentry/node              │  │ @opentelemetry/api    │  │ statsig-node       │
│ ├─ ANR detection          │  │ ├─ Custom spans       │  │ ├─ A/B testing     │
│ ├─ Error boundaries       │  │ ├─ Token counters     │  │ ├─ Gradual rollout │
│ └─ Performance profiling  │  │ └─ Latency histograms │  │ └─ Dynamic config  │
└───────────────────────────┘  └───────────────────────┘  └────────────────────┘
           ↓                              ↓                          ↓
        Debugging                    Optimization              Experimentation

```

 Sentry（@sentry/node）用于错误追踪，OpenTelemetry（@opentelemetry/api）用于指标与追踪，Statsig（statsig-node）用于特性标志 & 实验。

### 数据转换管道

数据处理依赖关系构成了一个复杂的流程

![图片展示了Claude Code的数据转换管道逻辑。输入部分有Image…](/images/claude-code-architecture/img-05.png)

图片处理逻辑（根据通用的模式推测）：

```javascript
const imageProcessor = sharp(inputBuffer)
  .resize(1024, 1024, {
    fit: 'inside',
    withoutEnlargement: true
  })
  .jpeg({
    quality: 85,
    progressive: true // Better for streaming
  });

```

### MCP Transport Layer

无论底层通信方式如何，Claude Code 都通过 MCP 抽象成统一接口，并通过“能力协商”动态启用功能，使系统在多平台、多协议、多工具环境中灵活工作。

```typescript
// Transport abstraction pattern
interface MCPTransport {
  stdio: 'cross-spawn',     // Local process communication
  websocket: 'ws',          // Real-time bidirectional
  sse: 'eventsource'        // Server-sent events
}

// Capability negotiation appears to follow:
class MCPClient {
  async initialize() {
    const capabilities = await this.transport.request('initialize', {
      capabilities: {
        tools: true,
        resources: true,
        prompts: true,
        logging: { level: 'info' }
      }
    });

    // Dynamic feature detection
    this.features = this.negotiateFeatures(capabilities);
  }
}
```

### 性能优化 / 依赖加载策略 /安全模式
- Lazy loading 依赖：Claude Code 采用“按需加载” (lazy loading) 模式，将部分依赖包装为函数，直到实际需要时才 require/import。可提升初始加载速度与内存利用。
- 安全机制：例如限制 child_process 直接使用 (通过 cross-spawn)、禁止使用 eval（除受控 worker threads）、实现 keychain/环境变量方式读取 API key，而非硬编码。
- 性能／内存优化：解析器架构（如 fast-xml-parser 的常量内存使用）、布局模块预编译 (yoga-layout-prebuilt) 等设计，皆指向高性能与高可靠性。

## 数据结构与信息架构设计

关键的设计维度／概念，以及它们的意义何在。

| **概念** | **描述** | **为什么重要** |
|-|-|-|
| **三阶段消息表示（CLI → API →流积累）** | 用户在 CLI 看到的是 CliMessage，底层发送给 LLM 的格式是 apiMessage，而流式接收过程中则有 streamAccumulator。  | 这样设计可以把 UI 层（进度、交互、附件）和 LLM 通信层（清净 API 消息）分离，从而提升响应速度与可控性。 |
| **ContentBlock 类型系统** | 定义了消息内容可能的多种类型（文本、图片、工具调用结果、视频等）及其性能参数（例如是否支持流式、内存占用、序列化时间）｡  | 这种抽象使得系统可以统一处理多模态／多类型内容，同时优化不同类型的性能表现。 |
| **流式 JSON 解析（StreamingToolInputParser）** | 在工具调用中，输入可能以 chunk 的方式从 LLM 返回。也就是说 JSON 可能还未完整返回，需要分段处理。 | 实时工具调用、长对话和增量生成是现代 LLM 应用的重要需求，如何解析、累积、响应是关键。 |
| **消息生命周期 & 变更点（mutation points）** | 在系统中只有有限几个地方允许数据结构被“变更”：例如流积累、工具结果注入、成本计算。这样保证可控性。  | 限制变更点有助于系统可维护性、可追踪性、状态一致性。尤其在复杂 agent 架构里，这点尤为重要。 |

### 从用户输入到 LLM 返回

![图片展示了从用户输入到LLM返回的流程图。输入处理部分，用户文本输入经检…](/images/claude-code-architecture/img-06.png)

### MCP 状态机

![图片展示了MCP状态机的流程图。从Initializing状态开始，当t…](/images/claude-code-architecture/img-07.png)

### 流式状态机：消息如何转换

Claude Code 内部的一套 **消息与数据结构流水线**，大致是这样一条链路：

1. 你在 CLI 输入内容（命令、文本、粘贴的代码或图片）。
2. 内部先转换成 CliMessage：带有类型（user/assistant/attachment/progress）、时间戳、进度信息等。
3. 再转为干净的 APIMessage，发给后端 LLM（去掉 CLI 特有的调试字段、成本统计等）。
4. 模型以流式方式返回 ContentBlock：文本块、工具调用块、工具结果块、思考块、Guard/safety 块等。
5. 一个「流式累加器」组件不断把这些 delta 拼起来，同时把工具调用的 JSON 块缓冲并解析。
6. 工具执行产生的进度和结果，又被包装回 CliMessage，以进度条、日志、结果等形式展示在终端。

这套三层表示（CLI 内部 → API 线上的消息 → 流式累加状态）让 Claude Code 能在**保持 UI 高响应**的前提下处理复杂的流式协议和工具调用。

![图片展示了Claude Code的流式状态机流程图。从ToolExecu…](/images/claude-code-architecture/img-08.png)

## 控制流与编排引擎

Claude Code 的核心是 `tt` 这个 async function —— 一个复杂的状态机，负责协调整个对话流程。让我们来看一下它的实际结构：

```javascript
// 带有时间注释的主循环函数签名（重建版）
async function* tt(
  currentMessages: CliMessage[],         // 完整历史 - 内存占用：O(conversation_length)
  baseSystemPromptString: string,        // 静态提示词 - ~2KB
  currentGitContext: GitContext,         // Git 状态 - 通常 ~1-5KB
  currentClaudeMdContents: ClaudeMdContent[], // 项目上下文 - ~5-50KB
  permissionGranterFn: PermissionGranter, // 权限授予回调
  toolUseContext: ToolUseContext,         // 共享上下文 - ~10KB
  activeStreamingToolUse?: ToolUseBlock,  // 流式工具使用的恢复状态
  loopState: {
    turnId: string,        // 此轮的 UUID
    turnCounter: number,   // 递归深度
    compacted?: boolean,   // 历史是否已压缩？
    isResuming?: boolean   // 是否从保存状态恢复？
  }
): AsyncGenerator<CliMessage, void, void> {
  // ┌─ 阶段 1：上下文准备 [~50-200ms]
  // ├─ 阶段 2：自动压缩检查 [~0-3000ms（若触发）]
  // ├─ 阶段 3：System Prompt 组装 [~10-50ms]
  // ├─ 阶段 4：LLM 流式处理 [~2000-10000ms]
  // ├─ 阶段 5：工具执行 [每个工具 ~100-30000ms]
  // └─ 阶段 6：递归或结束 [~0ms]
}
```

### 关键阶段细节
#### 上下文窗口管理
首先判断是否需要对历史对话进行压缩（compaction），以控制 token 数量、消息数、成本阈值等。

如果满足触发条件（如超过消息数、token数、成本）就会触发压缩流程：标记要保留的消息、生成摘要、重建消息历史。

#### 系统提示组装
系统提示词（system prompt）不仅包括基本的静态内容，还有动态部分：项目内容（ClaudeMd），Git 上下文，工具定义，目录结构等。

同时采用缓存机制，加快重复计算，并根据模型类型（例如 ‘claude-3-opus’／‘claude-3-sonnet’ 等）调整风格、说明、token预算。

#### LLM 流式状态机
有一个 StreamEventProcessor 类，它对 LLM 的 streaming 事件进行监听和处理。状态包括：idle、message_start、content、tool_input、complete。

在此阶段，系统实时接收 LLM 输出（如文本增量 text_delta 或 JSON 输入 input_json_delta），并即时更新 UI 或触发工具调用预览。

```typescript
// Stream event processing state machine
class StreamEventProcessor {
  private state: {
    phase: 'idle' | 'message_start' | 'content' | 'tool_input' | 'complete';
    currentMessage: Partial<CliMessage>;
    contentBlocks: ContentBlock[];
    activeToolInput?: {
      toolId: string;
      buffer: string;
      parser: StreamingToolInputParser;
    };
    metrics: {
      firstTokenLatency?: number;
      tokensPerSecond: number[];
    };
  };

  async *processStream(
    stream: AsyncIterable<StreamEvent>
  ): AsyncGenerator<UIEvent | CliMessage> {
    for await (const event of stream) {
      switch (event.type) {
        case 'message_start':
          this.state.phase = 'message_start';
          this.state.metrics.firstTokenLatency = Date.now() - startTime;
          yield { type: 'ui_state', data: { status: 'assistant_responding' } };
          break;

        case 'content_block_start':
          yield* this.handleContentBlockStart(event);
          break;

        case 'content_block_delta':
          yield* this.handleContentBlockDelta(event);
          break;

        case 'content_block_stop':
          yield* this.handleContentBlockStop(event);
          break;

        case 'message_stop':
          yield* this.finalizeMessage(event);
          break;

        case 'error':
          yield* this.handleError(event);
          break;
      }
    }
  }

  private async *handleContentBlockDelta(
    event: ContentBlockDeltaEvent
  ): AsyncGenerator<UIEvent> {
    const block = this.state.contentBlocks[event.index];

    switch (event.delta.type) {
      case 'text_delta':
        // Direct UI update for text
        block.text += event.delta.text;
        yield {
          type: 'ui_text_delta',
          data: {
            text: event.delta.text,
            blockIndex: event.index
          }
        };
        break;

      case 'input_json_delta':
        // Accumulate JSON for tool input
        if (this.state.activeToolInput) {
          this.state.activeToolInput.buffer += event.delta.partial_json;

          // Try parsing at strategic points
          if (event.delta.partial_json.includes('}') ||
              event.delta.partial_json.includes(']')) {
            const result = this.state.activeToolInput.parser.addChunk(
              event.delta.partial_json
            );

            if (result.complete) {
              block.input = result.value;
              yield {
                type: 'ui_tool_preview',
                data: {
                  toolId: this.state.activeToolInput.toolId,
                  input: result.value
                }
              };
            }
          }
        }
        break;
    }
  }
}
```

#### 工具执行管道
工具调用分为 “读／只读（Read-Only）” 和 “写／有副作用（Write/Side-Effect）” 两种队列。

读类工具可并行执行（Parallel Pool），以提高效率；写类工具则顺序执行（Sequential Executor），保证副作用的正确顺序。

典型流程：LLM 请求工具 → 分类进入读／写队列 → 并行或顺序执行 → 返回结果给主循环。

![图片展示了Claude Code工具执行管道的流程。首先，Tool Us…](/images/claude-code-architecture/img-09.png)

### 整体时序图

![图片为Claude Code系统整体时序图，展示了从用户请求到最终响应的…](/images/claude-code-architecture/img-10.png)

### AgentTool 分层控制流

主代理接到复杂任务 → 通过 AgentTool 将任务自动分解 → 多个子代理并行执行子任务 → 最终通过综合阶段汇总与合成 → 回到主代理输出最终结果。

![图片展示了AgentTool分层控制流的流程。从AgentTool In…](/images/claude-code-architecture/img-11.png)

## 工具调用 & 执行

string -> Claude API -> string -> result

### 生命周期

![图片展示了Claude Code工具调用的核心控制流图。从Permiss…](/images/claude-code-architecture/img-12.png)

### 工具调用的核心文件

#### ReadTool: 多模态文件读取器

```typescript
// ReadTool implementation (reconstructed)
const ReadToolDefinition: ToolDefinition = {
  name: 'ReadFileTool',
  description: 'Read file contents with line numbers, supporting text and images',

  inputSchema: z.object({
    file_path: z.string().describe('Absolute path to the file'),
    offset: z.number().optional().describe('Starting line number (1-based)'),
    limit: z.number().optional().default(2000).describe('Maximum lines to read')
  }),

  async *call(input, context) {
    const { file_path, offset = 1, limit = 2000 } = input;

    // 进度条: 开始 read
    yield {
      type: 'progress',
      toolUseID: context.currentToolUseId,
      data: { status: `Reading ${path.basename(file_path)}...` }
    };

    // 检查文件是否存在
    const stats = await fs.stat(file_path).catch(() => null);
    if (!stats) {
      throw new Error(`File not found: ${file_path}`);
    }

    // 检查文件类型
    const mimeType = await detectMimeType(file_path);

    if (mimeType.startsWith('image/')) {
      // Handle image files
      const imageData = await this.readImage(file_path, context);
      yield { type: 'result', data: imageData };
      return;
    }

    if (file_path.endsWith('.ipynb')) {
      // 处理 Jupyter notebooks
      const notebookData = await this.readNotebook(file_path, offset, limit);
      yield { type: 'result', data: notebookData };
      return;
    }

    // 处理 文本 文件 with streaming
    const content = await this.readTextFile(file_path, offset, limit);

    // 更新 文件 cache
    context.readFileState.set(file_path, {
      content: content.fullContent,
      timestamp: stats.mtimeMs
    });

    yield { type: 'result', data: content };
  },

  async readTextFile(filePath: string, offset: number, limit: number) {
    const stream = createReadStream(filePath, { encoding: 'utf8' });
    const lines: string[] = [];
    let lineNumber = 0;
    let truncated = false;

    for await (const chunk of stream) {
      const chunkLines = chunk.split('\\n');

      for (const line of chunkLines) {
        lineNumber++;

        if (lineNumber >= offset && lines.length < limit) {
          // Truncate long lines
          const truncatedLine = line.length > 2000
            ? line.substring(0, 2000) + '... (truncated)'
            : line;

          // Format with line numbers (cat -n style)
          lines.push(`${lineNumber}\\t${truncatedLine}`);
        }

        if (lines.length >= limit) {
          truncated = true;
          stream.destroy();
          break;
        }
      }
    }

    return {
      formattedContent: lines.join('\\n'),
      fullContent: await fs.readFile(filePath, 'utf8'),
      lineCount: lineNumber,
      truncated
    };
  },

  async readImage(filePath: string, context: ToolUseContext) {
    const buffer = await fs.readFile(filePath);
    const metadata = await sharp(buffer).metadata();

    // Resize if too large
    let processedBuffer = buffer;
    if (metadata.width > 1024 || metadata.height > 1024) {
      processedBuffer = await sharp(buffer)
        .resize(1024, 1024, {
          fit: 'inside',
          withoutEnlargement: true
        })
        .toBuffer();
    }

    return {
      type: 'image',
      mimeType: `image/${metadata.format}`,
      base64: processedBuffer.toString('base64'),
      dimensions: {
        original: { width: metadata.width, height: metadata.height },
        processed: { width: 1024, height: 1024 }
      }
    };
  },

  mapToolResultToToolResultBlockParam(result, toolUseId) {
    if (result.type === 'image') {
      return [{
        type: 'image',
        source: {
          type: 'base64',
          media_type: result.mimeType,
          data: result.base64
        }
      }];
    }

    // Empty file handling
    if (!result.formattedContent || result.formattedContent.trim() === '') {
      return [{
        type: 'text',
        text: '<system-reminder>Warning: the file exists but the contents are empty.</system-reminder>'
      }];
    }

    // Normal text result
    return [{
      type: 'text',
      text: result.formattedContent +
            (result.truncated ? '\\n... (content truncated)' : '')
    }];
  },

  isReadOnly: true
};

```

#### EditTool: 外科手术一样精准的修改

```typescript
// 带有验证流程的 EditTool 实现
const EditToolDefinition: ToolDefinition = {
  name: 'EditFileTool',
  description: '在文件中执行精确的字符串替换并进行验证',

  inputSchema: z.object({
    file_path: z.string(),
    old_string: z.string().min(1),
    new_string: z.string(),
    expected_replacements: z.number().optional().default(1)
  }),

  async *call(input, context) {
    const { file_path, old_string, new_string, expected_replacements } = input;

    // 验证 1：文件必须已读取
    const cachedFile = context.readFileState.get(file_path);
    if (!cachedFile) {
      throw new Error('编辑前必须使用 ReadFileTool 读取文件');
    }

    // 验证 2：文件未发生外部修改
    const currentStats = await fs.stat(file_path);
    if (currentStats.mtimeMs !== cachedFile.timestamp) {
      throw new Error('自上次读取后，文件已被外部修改');
    }

    // 验证 3：检查是否为不操作的场景（old 与 new 相同）
    if (old_string === new_string) {
      throw new Error('old_string 和 new_string 不能相同');
    }

    yield {
      type: 'progress',
      toolUseID: context.currentToolUseId,
      data: { status: '正在验证编辑...' }
    };

    // 统计出现次数
    const occurrences = this.countOccurrences(
      cachedFile.content,
      old_string
    );

    if (occurrences === 0) {
      throw new Error(`old_string 在文件中未找到`);
    }

    if (occurrences !== expected_replacements) {
      throw new Error(
        `预期替换 ${expected_replacements} 处，但实际找到 ${occurrences} 处`
      );
    }

    // 执行替换
    const newContent = this.performReplacement(
      cachedFile.content,
      old_string,
      new_string,
      expected_replacements
    );

    // 生成 diff 预览
    const diff = this.generateDiff(
      cachedFile.content,
      newContent,
      file_path
    );

    yield {
      type: 'progress',
      toolUseID: context.currentToolUseId,
      data: {
        status: '正在应用编辑...',
        preview: diff
      }
    };

    // 写入文件
    await this.writeFileWithBackup(file_path, newContent);

    // 更新缓存
    context.readFileState.set(file_path, {
      content: newContent,
      timestamp: Date.now()
    });

    // 生成结果片段（上下文片段）
    const snippet = this.getContextSnippet(
      newContent,
      new_string,
      5 // 上下文行数
    );

    yield {
      type: 'result',
      data: {
        success: true,
        diff,
        snippet,
        replacements: expected_replacements
      }
    };
  },

  countOccurrences(content: string, searchString: string): number {
    // 转义正则表达式中的特殊字符
    const escaped = searchString.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'g');
    return (content.match(regex) || []).length;
  },

  performReplacement(
    content: string,
    oldString: string,
    newString: string,
    limit: number
  ): string {
    // 替换过程中对某些特殊字符进行特殊处理
    const tempOld = oldString.replace(/\\$/g, '$$$$');
    const tempNew = newString.replace(/\\$/g, '$$$$');

    let result = content;
    let count = 0;
    let lastIndex = 0;

    while (count < limit) {
      const index = result.indexOf(oldString, lastIndex);
      if (index === -1) break;

      result = result.slice(0, index) +
               newString +
               result.slice(index + oldString.length);

      lastIndex = index + newString.length;
      count++;
    }

    return result;
  },

  mapToolResultToToolResultBlockParam(result, toolUseId) {
    return [{
      type: 'text',
      text: `成功编辑文件，共进行了 ${result.replacements} 处替换。\n\n` +
            `变更预览：\n${result.snippet}`
    }];
  },

  isReadOnly: false
};
```

#### AgentTool: 分层任务分解

```typescript
// AgentTool - The most sophisticated tool
const AgentToolDefinition: ToolDefinition = {
  name: 'AgentTool',
  description: 'Launch sub-agents for complex tasks',

  inputSchema: z.object({
    description: z.string().min(3).max(100),
    prompt: z.string().min(10),
    parallelTasksCount: z.number().optional().default(1).max(5),
    model: z.string().optional()
  }),

  async *call(input, context, mcpContext, assistantMessage) {
    const { prompt, parallelTasksCount, model } = input;

    yield {
      type: 'progress',
      toolUseID: context.currentToolUseId,
      data: {
        status: 'Analyzing task complexity...',
        parallel: parallelTasksCount > 1
      }
    };

    // Prepare sub-agent configuration
    const subAgentConfig = {
      tools: this.filterToolsForSubAgent(context.options.tools),
      model: model || 'claude-3-haiku-20240307', // Fast model default
      maxTokens: this.calculateTokenBudget(prompt),
      systemPrompt: this.buildSubAgentPrompt(prompt)
    };

    // Execute sub-agents
    const results = await this.executeSubAgents(
      prompt,
      parallelTasksCount,
      subAgentConfig,
      context
    );

    // Report progress
    for (const result of results) {
      yield {
        type: 'progress',
        toolUseID: context.currentToolUseId,
        data: {
          status: `Sub-agent ${result.index} complete`,
          tokensUsed: result.usage.total_tokens
        }
      };
    }

    // Synthesis phase
    if (results.length > 1) {
      yield {
        type: 'progress',
        toolUseID: context.currentToolUseId,
        data: { status: 'Synthesizing results...' }
      };

      const synthesized = await this.synthesizeResults(
        results,
        prompt,
        context
      );

      yield { type: 'result', data: synthesized };
    } else {
      yield { type: 'result', data: results[0].content };
    }
  },

  filterToolsForSubAgent(allTools: ToolDefinition[]): ToolDefinition[] {
    // Prevent infinite recursion
    return allTools.filter(tool =>
      tool.name !== 'AgentTool' &&
      tool.name !== 'UpdateTodoTool' // Sub-agents don't manage todos
    );
  },

  async executeSubAgents(
    prompt: string,
    count: number,
    config: SubAgentConfig,
    context: ToolUseContext
  ): Promise<SubAgentResult[]> {
    // Split task if parallel
    const subtasks = count > 1
      ? this.splitTask(prompt, count)
      : [prompt];

    // Create abort controllers linked to parent
    const subControllers = subtasks.map(() =>
      this.createLinkedAbortController(context.abortController)
    );

    // Execute in parallel with concurrency limit
    const executions = subtasks.map((task, index) =>
      this.runSubAgent({
        task,
        index,
        config,
        controller: subControllers[index],
        sharedState: {
          readFileState: context.readFileState, // Shared cache
          permissionContext: context.getToolPermissionContext()
        }
      })
    );

    // Use parallelMap for controlled concurrency
    const results = [];
    for await (const result of parallelMap(executions, 5)) {
      results.push(result);
    }

    return results;
  },

  async synthesizeResults(
    results: SubAgentResult[],
    originalPrompt: string,
    context: ToolUseContext
  ): Promise<string> {
    const synthesisPrompt = `
You are a synthesis agent. Multiple sub-agents have completed investigations.
Synthesize their findings into a single, cohesive response.

Original task: ${originalPrompt}

${results.map((r, i) => `
Sub-agent ${i + 1} findings:
${r.content}

Tokens used: ${r.usage.total_tokens}
Tools used: ${r.toolsUsed.join(', ') || 'None'}
`).join('\\n---\\n')}

Provide a unified response that combines all findings.
    `.trim();

    // Use fast model for synthesis
    const synthesizer = new SubAgentExecutor({
      prompt: synthesisPrompt,
      model: 'claude-3-haiku-20240307',
      isSynthesis: true,
      maxTokens: 2000
    });

    return synthesizer.execute();
  },

  calculateTokenBudget(prompt: string): number {
    // Heuristic: longer prompts get more tokens
    const baseTokens = 2000;
    const promptComplexity = prompt.split(' ').length;
    const multiplier = Math.min(promptComplexity / 50, 3);

    return Math.floor(baseTokens * multiplier);
  },

  mapToolResultToToolResultBlockParam(result, toolUseId) {
    return [{
      type: 'text',
      text: result // Already formatted by synthesis
    }];
  },

  isReadOnly: true // Sub-agents inherit parent permissions
};

```

## 整体架构

### 核心 tt 控制流

![图片展示了Claude Code的tt控制流架构。从“User Inpu…](/images/claude-code-architecture/img-13.png)

### 分层架构

![图片展示了Claude Code的分层架构。最上层是User Inter…](/images/claude-code-architecture/img-14.png)
