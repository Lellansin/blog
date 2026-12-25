---
title: "2025 AiDD 上海场参会纪要与收获分享"
description: "2025 AiDD 上海场参会纪要：涵盖研发过程中的 AI 自动化测试、大模型评测与鲁棒性评估，以及仓库级 AI 编码的实践观察与总结。"
date: 2025-05-26T14:58:23+08:00
permalink: "/2025/05/26/aidd-2025-shanghai-summary/"
lang: "zh"
categories: ["AI", "工程实践"]
tags: ["AiDD", "AI 测试", "AI Coding", "会议纪要"]
---

## Agenda

- AI 测试分享

  - 研发过程中的 AI 测试实践
  - 大模型评测介绍
- AI 编码分享

  - 增强基于大模型的代码生成：提示、生成与择优
  - 仓库级程序自动开发与维护
- 漫谈 & QA

## AI 测试

### 研发过程中的 AI 测试实践

<div class="lark-grid">
    <div class="lark-col">
    <figure style="margin:0;"><img src="/images/aidd-2025-shanghai/img-01.jpg" alt="咪咕 张强" loading="lazy" /><figcaption style="text-align:center;font-size:0.85rem;color:var(--text-faint);margin-top:0.25rem;">咪咕 张强</figcaption></figure>
  </div>
    <div class="lark-col">
    <figure style="margin:0;"><img src="/images/aidd-2025-shanghai/img-02.jpg" alt="字节 邹祎" loading="lazy" /><figcaption style="text-align:center;font-size:0.85rem;color:var(--text-faint);margin-top:0.25rem;">字节 邹祎</figcaption></figure>
  </div>
</div>

#### 全流程“智”动化测试实践

<div class="lark-grid">
    <div class="lark-col">
<p>讨论了如何通过大模型驱动的智能化测试设计和执行，帮助企业在自动化测试中实现更高的覆盖率、更智能的问题定位，以及更灵活的适配能力。</p>
<h5><strong>从“自动化”到“智能化”</strong></h5>
<p>传统的自动化测试在项目快速迭代中往往面临脚本维护难度大、问题排查耗时长的挑战。利用大模型+自研协作机制，可以实现了<strong>从用例生成、脚本编写到执行和分析的全流程智能化</strong>。这种方式可以考虑应用在公司内不同国家站点、不同支付环境等多变场景。</p>
<h5><strong>多维度指标体系，量化质量</strong></h5>
<p>让人印象深刻的是，分享中提到的<strong>自动化质量评价体系</strong>。它结合了：</p>
<ul>
<li>自动化测试覆盖率</li>
<li>自动化缺陷发现率</li>
<li>执行成功率</li>
<li>失败率等多项维度
通过权重综合出一套“可视化、可量化”的指标，能让测试质量不再只是感性的“感觉值”，而是有数据支持的真实度量。</li>
</ul>
<h5><strong>AI
诊断与自动化问题定位</strong></h5>
<p>演讲还分享了执行失败后的智能化分析工具：</p>
<ul>
<li>结合BERT等大模型，快速诊断失败原因（区分环境/脚本/需求问题）</li>
<li>降低人工分析工作量，提升效率</li>
</ul>
  </div>
    <div class="lark-col">
<figure style="margin:0;"><img src="/images/aidd-2025-shanghai/img-03.jpg" alt="图片展示的是2025 AiDD上海场AI+研发数字峰会现场，一位男士正在…" loading="lazy" /></figure>
<figure style="margin:0;"><img src="/images/aidd-2025-shanghai/img-04.jpg" alt="图片展示了2025 AiDD上海场AI+研发数字峰会现场，演讲者正对大屏…" loading="lazy" /></figure>
<figure style="margin:0;"><img src="/images/aidd-2025-shanghai/img-05.jpg" alt="图片展示的是2025 AiDD上海场AI+研发数字峰会的现场场景。一位男…" loading="lazy" /></figure>
<figure style="margin:0;"><img src="/images/aidd-2025-shanghai/img-06.jpg" alt="图片展示了2025 AiDD上海场研发数字峰会现场，屏幕上呈现“自动化评…" loading="lazy" /></figure>
  </div>
</div>

#### 全球化产品下的LLM文本用例生成

<div class="lark-grid">
    <div class="lark-col">
<figure style="margin:0;"><img src="/images/aidd-2025-shanghai/img-07.jpg" alt="图片展示的是2025 AiDD上海场中关于“PRD2Case解决的问题”…" loading="lazy" /></figure>
<figure style="margin:0;"><img src="/images/aidd-2025-shanghai/img-08.jpg" alt="图片展示的是2025 AI+研发数字峰会中关于AI测试的架构设计——Mu…" loading="lazy" /></figure>
  </div>
    <div class="lark-col">
<p><strong>通过大模型直接从 prd 生成测试用例</strong></p>
<ul>
<li>介绍了 <strong>PRD2Case</strong> 流程，利用 LLM 自动从 PRD
文档生成文本测试用例。</li>
<li>通过多智能体（Multi-Agent）架构，提升了测试用例生成的自动化程度和准确率。
<strong>字节内部落地效果</strong></li>
<li>累积生成千份测试用例</li>
<li>生成用例的召回率 ~50%，用例采纳率 ~70%。</li>
<li>整体减少 30% 以上的人力投入，提高测试效率。</li>
<li>支持多轮人机协作（补充、审核等），测试全流程更高效。
<strong>个人感想</strong>
从字节的落地效果来看，目前这个链路还不够成熟，还没有达到可以通过 AI
直接根据 prd 驱动测试流程的一个理想效果。不过中间一些测试用例管理、AI
自动化的流程还是可以作为 AI 提升测试效率的参考</li>
</ul>
  </div>
</div>

### 大模型的评测

#### AI Robustness Evaluation Techniques and Case Studies in Various Domains

<div class="lark-grid">
    <div class="lark-col">
<p>来自韩国 ThinkforBL 的技术负责人千善日（Chon Sun
il）分享的关于大模型的评测。 从一家韩国咨询公司 &amp;
AI技术公司的角度讲解了一下评估模型的重要性以及中间可能碰到的各种问题。</p>
  </div>
    <div class="lark-col">
    <figure style="margin:0;"><img src="/images/aidd-2025-shanghai/img-09.jpg" alt="图片展示了韩国ThinkforBL公司的千善日（Chon Sun il）…" loading="lazy" /></figure>
  </div>
</div>

<div class="lark-grid">
    <div class="lark-col">
    <figure style="margin:0;"><img src="/images/aidd-2025-shanghai/img-10.jpg" alt="图片展示了韩国ThinkforBL的技术负责人千善日在演讲中关于大模型评…" loading="lazy" /></figure>
  </div>
    <div class="lark-col">
<p>本场令我印象深刻的并不是宏大的框架或者复杂的技术标准，而是<strong>样本数据质量对
AI 准确率的决定性影响</strong> —— 演讲中提到，50000
条样本数据训练的效果，甚至比不过 2000
条高质量、均衡的样本数据。这个细节，深刻诠释了 AI
产品化过程中“数据偏见（<strong>data bias</strong>）”这个概念，以及它对
AI 稳健性和准确率的致命影响：</p>
<ul>
<li>样本数量 ≠ AI 精度</li>
<li>数据的多样性和平衡性，直接决定了 AI 的适应力和鲁棒性</li>
<li>重复数据可能加剧偏见，而不是“多多益善”</li>
</ul>
  </div>
</div>

结合演讲中提到的一些思路，可以帮助我们在 AI 客服等项目中优化提升 AI 的准确率和可用性：

- **样本数据的平衡性与多样性评估**
不仅看样本数量，更看样本在多语言、多文化、多场景下的均衡分布。
本场演讲提到的是**边界框颜色变化**等技术手段，进行模型误差可视化和数据分布偏差检测，我们也可以寻找类似的方式在 AI 商拍、AI 客服等项目中引入进行评估。
- **数据冗余检测与优化**
利用**数据去重和偏差检测**工具，排查数据中的重复样本和低质量样本，避免模型学习到不必要的噪音。
寻找类似的工具来对公司内的 AI 项目做类似的冗余检测与优化
- **建立可复现、客观的测试集**
演讲中“防止主观判断影响评估结果”的观点提醒我们：要用**工程化、可复现的测试集**来验证 AI 模型在不同市场/语言/用户群体下的表现，而非凭经验和直觉。
- **构建 AI 信任体系**
参照演讲中提到的韩国公司 AI 可信度框架，在团队落地 AI 业务时可以让 AI 也作为评估方来对 AI 生成的数据进行置信度评估、可信度打标，并将评估分数纳入定时巡检进行监控并附上报警，从而构建一个 AI 信任体系，避免 AI 应用发版/AI应用数据变化导致的功能衰退等问题。

## AI 编码

主要是 2 位分享人

<div class="lark-grid">
    <div class="lark-col">
    <figure style="margin:0;"><img src="/images/aidd-2025-shanghai/img-11.jpg" alt="浙大刘忠鑫" loading="lazy" /><figcaption style="text-align:center;font-size:0.85rem;color:var(--text-faint);margin-top:0.25rem;">浙大刘忠鑫</figcaption></figure>
  </div>
    <div class="lark-col">
    <figure style="margin:0;"><img src="/images/aidd-2025-shanghai/img-12.jpg" alt="交大顾小东" loading="lazy" /><figcaption style="text-align:center;font-size:0.85rem;color:var(--text-faint);margin-top:0.25rem;">交大顾小东</figcaption></figure>
  </div>
</div>

#### 增强基于大模型的代码生成：提示、生成与择优

##### SEK 方法

<div class="lark-grid">
    <div class="lark-col">
<p>碰到的问题主要是大模型训练语料中，<strong>高频</strong>出现的 token
训练效果更好，<strong>低频</strong>出现的 token
理解程度较差，容易出现理解偏差，在整体测试的效果中会出现一个长尾分布的现象。
为了避免低频词导致的理解偏差，刘教授引入了一个 <strong>SEK
方法</strong>（Self-Explained
Keywords）通过自解释关键词的引入，显著提高了提示词在大模型中的指引性和可解释性。
这可以<strong>从原理上指导我们使用 Cursor 进行 AI
代码生成：对于有业务深度、逻辑深度的词汇在描述上预先进行解释，避免 AI
在生成代码时候的抵消幻觉</strong>。</p>
  </div>
    <div class="lark-col">
<figure style="margin:0;"><img src="/images/aidd-2025-shanghai/img-13.jpg" alt="图片展示了2025 AiDD上海场AI研发数字峰会的现场场景。台上有一位…" loading="lazy" /></figure>
<figure style="margin:0;"><img src="/images/aidd-2025-shanghai/img-14.jpg" alt="图片展示的是2025 AiDD上海场AI+研发数字峰会的现场。一位演讲者…" loading="lazy" /></figure>
  </div>
</div>

##### JumpCoder 框架

<div class="lark-grid">
    <div class="lark-col">
<figure style="margin:0;"><img src="/images/aidd-2025-shanghai/img-15.jpg" alt="图片展示的是2025 AiDD上海场中关于AI编码的分享场景，演讲者正在…" loading="lazy" /></figure>
<figure style="margin:0;"><img src="/images/aidd-2025-shanghai/img-16.jpg" alt="图片展示的是2025 AiDD上海场会议中关于AI编码的演讲场景。大屏幕…" loading="lazy" /></figure>
  </div>
    <div class="lark-col">
<p>面对的主要问题是，大模型本身生成内容的逻辑限制： 大模型生成 Response
的时候是基于 Prompt 生成回复内容的第 1 个字，基于 Prompt + 第一个生成第
2 个字，依次类推：<strong>根据前 N 个字之和生成第 N + 1 个字</strong>。
这注定了大模型生成内容的一个特性：<strong>不可逆性</strong>
这个不可逆性与我们实际的编码时间存在一个天然的冲突，那就是代码编辑时我们经常会反复编辑之前的内容。
为了处理这个问题刘教授提供的 JumpCoder
框架的思路启发性十足，它根据大模型线性预测生成的特点探讨了一种优化代码质量的思路
——「<strong>先填充，后判断</strong>」的渐进式优化。</p>
<figure style="margin:0;"><img src="/images/aidd-2025-shanghai/img-17.jpg" alt="图片展示了2025 AiDD上海场中关于JumpCoder的演讲场景。屏…" loading="lazy" /></figure>
对于日常代码使用 Cursor 这样的开发工具同样有很强的启发性，比如对于前端开发来说，我们<strong>应该先让 AI 生成骨架代码</strong>（比如 DOM、SDK、Interface）<strong>然后再让 AI 二次填充，从而避免 AI 在多轮代码生成中由于不可逆性逐步积累一些逻辑偏差导致整体的页面交互逻辑偏离需求的初衷</strong>。
  </div>
</div>

#### 仓库级程序自动开发与维护
<div class="lark-grid">
    <div class="lark-col">
<h4>关键挑战：仓库级 AI
编程上下文复杂度</h4>
<p>演讲中多次强调了<strong>复杂代码仓库的上下文理解不足</strong>、<strong>跨文件依赖</strong>以及<strong>上下文冗余积累</strong>等问题，这些在使用
Cursor 等 AI 编程工具时也是经常遇到的：</p>
<ul>
<li>我们在编辑器中调用 AI
辅助生成代码时，如果上下文提示（Prompt）过于简单，AI
往往无法准确捕获到仓库层级依赖、类/函数的上下文，导致生成代码片段不完整或错误。</li>
<li>大模型本身对跨文件、跨模块的上下文检索能力有限，需要通过工具层面的<strong>上下文管理</strong>（如文件间索引、代码引用跳转）进行配合。</li>
</ul>
  </div>
    <div class="lark-col">
    <figure style="margin:0;"><img src="/images/aidd-2025-shanghai/img-18.jpg" alt="图片展示了一位演讲者在2025 AiDD上海场活动中讲解AI编码技术路线…" loading="lazy" /></figure>
  </div>
</div>

<div class="lark-grid">
    <div class="lark-col">
    <figure style="margin:0;"><img src="/images/aidd-2025-shanghai/img-19.jpg" alt="图片展示了2025 AiDD上海场中关于AI编码的演讲场景。演讲者站在舞…" loading="lazy" /></figure>
  </div>
    <div class="lark-col">
<h4>多智能体协作</h4>
<p>演讲提出了一个<strong>多 Agent 协作框架</strong>：</p>
<ul>
<li><strong>Instructor</strong>
负责分析交互历史，生成新的操作指令；</li>
<li><strong>Assistant</strong>
负责和环境交互，执行上下文搜索、修改等；</li>
<li><strong>Tester</strong> 验证修改效果；</li>
<li><strong>Discriminator</strong> 选择最优补丁。
通过这些“角色”分层的方式，演讲中的思路让我更清晰地认识到：<strong>AI
生成代码≠一次性完成</strong>，而是一个持续的 Agent 式交互循环，可以通过
Cursor Rules 等工具定义多角色进行多轮交互从而提升 AI
生成代码的质量。</li>
</ul>
  </div>
</div>

<div class="lark-grid">
    <div class="lark-col">
<h4>Action
层次化与上下文细化：提升 AI 生成的可控性</h4>
<p>演讲中提到的 <strong>Action 层次化</strong>（例如将 StringReplace
进一步细化为 Insert、Delete、Append），以及 <strong>新增
Action</strong>（如 SearchRepoGraph, ThoughtSummary），让我联想到在
Cursor 里如何<strong>精细化管理提示</strong>：</p>
<ul>
<li>以往直接让 AI “补全代码”时，提示太泛泛；</li>
<li>细化为“请先只给出 XXX 的定义，再给出 XXX
的用法示例”等，能让模型<strong>分步生成，避免出错</strong>。
尤其在涉及复杂上下文（跨模块引用、跨项目依赖）时，像演讲中的
<strong>RepoFilter 上下文评分、RL Coder
的上下文强化学习选择</strong>，都可以从思路上指导我们： 👉 在 Cursor
里，先让 AI
生成“上下文索引”或者“代码调用关系”可视化，<strong>再在精准上下文下做生成</strong>，避免无用或错误上下文带来的混乱。</li>
</ul>
  </div>
    <div class="lark-col">
    <figure style="margin:0;"><img src="/images/aidd-2025-shanghai/img-20.jpg" alt="图片展示的是2025 AiDD上海场演讲中的研究方案示意图。画面中，演讲…" loading="lazy" /></figure>
  </div>
</div>

<div class="lark-grid">
    <div class="lark-col">
    <figure style="margin:0;"><img src="/images/aidd-2025-shanghai/img-21.jpg" alt="图片展示的是2025 AiDD上海场演讲现场，屏幕上呈现“SWE-Sea…" loading="lazy" /></figure>
  </div>
    <div class="lark-col">
<h4>MCTS 搜索与多轮对话的思考</h4>
<p>本场介绍了 <strong>SWE-Search (MCTS)</strong> 以及
<strong>LingmaAgent</strong>
中的多轮搜索路径（思考→生成→测试→反馈），很像我们在 Cursor 里手动和 AI
进行“多轮调试”：</p>
<ul>
<li>AI 生成一个版本</li>
<li>我们测试，发现不符合预期</li>
<li>提供更多上下文或改写提示，让它重新生成
不过，演讲中强调<strong>自动化地</strong>在搜索树中多路径探索（模拟多种提示组合，自动选优），比我们人工“来回对话”更高效。这是一个值得
Cursor 等工具在未来功能上借鉴的方向：</li>
<li><strong>多方案自动尝试，模型自行选择最优生成</strong></li>
<li><strong>用户提供关键限制条件，模型自动做树状搜索</strong>
而非靠我们在编辑器里手动一个个试。</li>
</ul>
  </div>
</div>

##### 实验验证：AI 协作工具真的可行

最后，演讲分享了在 **DeepSeek-V3 + SWE-Bench** 数据集下，**使用多 Agent、细化 Action 等技术的解决率**，比单一 AI 补全方案高出 30% 以上。这直接验证了：

- **精细化上下文管理**
- **多 Agent 的协作式交互**
- **细粒度的 Action 约束**

都能让像 Cursor 这样的工具更高效、更少“幻觉”，可以指导我们在日常开发中更多尝试这种多轮迭代思路。
