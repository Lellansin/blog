---
title: "如何去掉ZenCart网址后面的zenid=XXXX"
description: "ZenCart 搜索引擎优化 后第一次进入商店网址 URL 后 面会出现 zenid =XXXX 如 :http://www.waimaole.com/ zencart - zenid .html?zenid=jcse099db6otda7qid39fkrcv7 第二次进入或是直接刷新后进入就..."
date: 2012-07-20T02:27:00+08:00
permalink: "/2012/07/20/如何去掉zencart网址后面的zenidxxxx/"
lang: "zh"
categories: ["php"]
tags: []
wpId: 775
---

<p><span lang="EN-US">ZenCart</span><span class="wpkeywordlinkaffiliate">搜索引擎优化</span>后第一次进入商店网址<span lang="EN-US">URL</span>后 面会出现<span class="wpkeywordlinkaffiliate"><span lang="EN-US">zenid</span></span><span lang="EN-US">=XXXX</span></p>
<p>如<span lang="EN-US">:http://www.waimaole.com/<span class="wpkeywordlinkaffiliate">zencart</span>-<span class="wpkeywordlinkaffiliate">zenid</span>.html?zenid=jcse099db6otda7qid39fkrcv7</span></p>
<p>第二次进入或是直接刷新后进入就不会出现<span lang="EN-US">zenid=XXXX?</span></p>
<p>如<span lang="EN-US">:http://www.waimaole.com/<span class="wpkeywordlinkaffiliate">zencart</span>-zenid.html</span></p>
<p>这样的话搜索引擎收录的时候就会出现地址重复情况<span lang="EN-US">,</span>那么如何避免这样情况出现呢<span lang="EN-US">?</span></p>
<p><span lang="EN-US">1.</span>进入<span lang="EN-US">ZenCart</span>后台第一个导航里面的<span class="wpkeywordlinkaffiliate"><span lang="EN-US">session</span></span><span lang="EN-US">,</span>设置如下<span lang="EN-US">:</span></p>
<p><span lang="EN-US">Session Directory</span>：设置成你网站存放的正确路径<span lang="EN-US"><br />
Cookie Domain</span>：<span lang="EN-US"> True<br />
Force Cookie Use</span>：<span lang="EN-US"> True</span></p>
<p><span lang="EN-US">2.</span>彻底解决的办法是<span lang="EN-US">:<br />
</span>修改<span lang="EN-US"> includes/functions/html_output.<span class="wpkeywordlinkaffiliate">php</span></span>文件<span lang="EN-US"><br />
</span>找到<span lang="EN-US">$add_session_id ,</span>然后把它的值改成<span lang="EN-US">false</span>即可<span lang="EN-US"><br />
</span>缺点是：浏览器只要支持<span lang="EN-US">Cookie</span>就不会不记录客户信息</p>
