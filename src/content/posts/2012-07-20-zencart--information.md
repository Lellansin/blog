---
title: "zencart 如何修改商店信息(information)边框"
description: "一、商店信息（Information）方框 1. 复制/includes/modules/sideboxes/information.php文件到/includes /modules/sideboxes/YOURTEMPLATE/information.php (YOURTEMPLATE是你自..."
date: 2012-07-20T04:38:00+08:00
permalink: "/2012/07/20/zencart-如何修改商店信息information边框/"
lang: "zh"
categories: ["php"]
tags: []
wpId: 773
---

<p>　一、商店信息（Information）方框</p>
<p>1. 复制/includes/modules/sideboxes/information.php文件到/includes /modules/sideboxes/YOURTEMPLATE/information.php<br />
(YOURTEMPLATE是你自己模板的名字)</p>
<p>2. 修改复制的文件：<br />
$information[] = xxxxxxxxxxxxxxxxx<br />
xxxxxxxxxx 是你要删除的文字</p>
<p>可以在该行前用 // 来注释该行。</p>
<p>二、商店信息方框中的礼物券问答（gift certificate FAQ）链接</p>
<p>要关闭优惠券/礼物券问答（GV/coupon FAQ）链接，进入：<br />
管理页面 -&gt; 模块管理（Modules） -&gt; 总额计算（Order Totals），关闭优惠券和礼物券模块。</p>
<p>三、如果只是要修改标题：<br />
1. 复制/includes/languages/schinese.php文件到/includes/languages/YOURTEMPLATE /schinese.php<br />
(YOURTEMPLATE是你自己模板的名字)</p>
<p>2. 修改复制的文件，大约150行开始的定义：<br />
// information box text in sideboxes/information.php<br />
define(&lsquo;BOX_HEADING_INFORMATION&rsquo;, &lsquo;商店信息&rsquo;);<br />
define(&lsquo;BOX_INFORMATION_PRIVACY&rsquo;, &lsquo;隐私声明&rsquo;);<br />
define(&lsquo;BOX_INFORMATION_CONDITIONS&rsquo;, &lsquo;顾客须知&rsquo;);<br />
define(&lsquo;BOX_INFORMATION_SHIPPING&rsquo;, &lsquo;发货付款&rsquo;);<br />
define(&lsquo;BOX_INFORMATION_CONTACT&rsquo;, &lsquo;联系我们&rsquo;);<br />
define(&lsquo;BOX_BBINDEX&rsquo;, &lsquo;论坛&rsquo;);<br />
define(&lsquo;BOX_INFORMATION_UNSUBSCRIBE&rsquo;, &lsquo;退订电子商情&rsquo;); </p>
<p>&nbsp;</p>
