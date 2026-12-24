---
title: "mysql left() right() 字符串截取"
description: "RIGHT( str , len ) 从字符串 str 开始，返回最右 len 字符。 SELECT RIGHT ( ' foobarbar ' , 4 ); 结果： 'rbar' PS：这个函数支持多字节字元。 LEFT( str , len ) 返回从字符串 str 开始的 len 最左字..."
date: 2012-07-16T07:54:00+08:00
permalink: "/2012/07/16/mysql-left-right-字符串截取/"
lang: "zh"
categories: ["mysql"]
tags: []
wpId: 786
---

<p>RIGHT(<em>str</em>,<em>len</em>)</p>
<p>从字符串<em>str</em> 开始，返回最右<em>len</em> 字符。</p>
<div class="cnblogs_code">
<pre><span style="color:#0000ff;">SELECT</span> <span style="color:#808080;">RIGHT</span>(<span style="color:#ff0000;">'</span><span style="color:#ff0000;">foobarbar</span><span style="color:#ff0000;">'</span>, <span style="color:#800000;font-weight:bold;">4</span>);</pre>
</div>
<p>结果：</p>
<p>'rbar'</p>
<p>PS：这个函数支持多字节字元。&nbsp;</p>
<p>&nbsp;</p>
<p>LEFT(<em>str</em>,<em>len</em>)</p>
<p>返回从字符串<em>str</em> 开始的<em>len</em> 最左字符。</p>
<div class="cnblogs_code">
<pre><span style="color:#0000ff;">SELECT</span> <span style="color:#808080;">LEFT</span>(<span style="color:#ff0000;">'</span><span style="color:#ff0000;">foobarbar</span><span style="color:#ff0000;">'</span>, <span style="color:#800000;font-weight:bold;">5</span>);</pre>
</div>
<p>结果：</p>
<p>'fooba'</p>
<p>&nbsp;</p>
<p>&nbsp;</p>
