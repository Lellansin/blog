---
title: "dirname(__FILE__)的意思"
description: "比如当前文件是放在(d:www)下，文件名是test.php。 测试的代码如下： <?php echo FILE ; // 取得当前文件的绝对地址，结果：D:wwwtest.php echo dirname( FILE ); // 取得当前文件所在的绝对目录，结果：D:www echo dir..."
date: 2012-04-25T16:41:00+08:00
permalink: "/2012/04/25/dirname__file__的意思/"
lang: "zh"
categories: ["php"]
tags: []
wpId: 811
---

<div id="app-share-content">
<p>比如当前文件是放在(d:www)下，文件名是test.php。<br />
测试的代码如下：</p>
<div class="hl-surround"><ol class="hl-main ln-show" title="Double click to hide line number.">
<li class="hl-firstline">&lt;?php</li>
<li>&nbsp;&nbsp;   echo __FILE__ ;  // 取得当前文件的绝对地址，结果：D:wwwtest.php</li>
<li>&nbsp;&nbsp;   echo dirname(__FILE__);  // 取得当前文件所在的绝对目录，结果：D:www</li>
<li>&nbsp;&nbsp;   echo dirname(dirname(__FILE__));   //取得当前文件的上一层目录名，结果：D:</li>
<li>?&gt;</li>

</ol>
</div>
<p>使用方法提示,<br />
dirname(__FILE__) 取到的是当前文件的绝对路径，也就是说，比起相对路径，查找速度是最快的。<br />
如果重复一次可以把目录往上提升一个层次:<br />
比如：$d = dirname(dirname(__FILE__));<br />
其实就是把一个目录给dirname()做参数了．因为dirname()返回最后的目录不带或者是/<br />
所以重复使用的时候可以认为　dirname()　把最下层的目录当成文件名来处理了．照常返回<br />
当前目录的上级目录.这样重复就得到了它的上一级的目录.</p>
<p>包含得到上一级目录的文件<br />
include(dirname(__FILE__).&rsquo;/../filename.php&rsquo;);</p>

</div>
