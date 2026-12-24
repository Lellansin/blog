---
title: "node.js 调用 NATS 与 disque 性能简单对比"
description: "比较新的消息队列 server， NATS 和 disque 的对比。 仅插入 disque Amount并发 100 500 1000 2000 4000 10w 3568.814ms 1910.550ms 2322.112ms 2577.898ms 2780.189ms 100w 3295..."
date: 2016-04-05T14:40:26+08:00
permalink: "/2016/04/05/node-js-调用-nats-与-disque-性能简单对比/"
lang: "zh"
categories: ["NodeJS"]
tags: ["MQ"]
wpId: 2136
---

比较新的消息队列 server， <a href="https://github.com/nats-io/gnatsd" target="_blank"><font color="skyblue">NATS</font></a> 和 <a href="https://github.com/antirez/disque" target="_blank"><font color="violet">disque</font></a> 的对比。

<h1>仅插入</h1>

<h2><font color="violet">disque</font></h2>

<table>
<tr><th>Amount并发</th><th>100</th> <th>500</th><th>1000</th><th>2000</th><th>4000</th></tr>
<tr><td>10w</td><td>3568.814ms</td><td>1910.550ms</td><td>2322.112ms</td><td>2577.898ms</td><td>2780.189ms</td></tr>
<tr><td>100w</td><td>32951.437ms</td><td>19610.882ms</td><td>20488.052ms</td><td>21875.545ms</td><td>26354.094ms</td></tr>
</table>

<h2><font color="skyblue">NATS</font></h2>

<table>
<tr><th>Amount并发</th><th>100</th><th>500</th><th>1000</th><th>2000</th><th>4000</th></tr>
<tr><td>10w</td><td>4486.236ms</td><td>4162.363ms</td><td>4330.767ms</td><td>4458.188ms</td><td>4987.342ms</td></tr>
<tr><td>100w</td><td>40481.896ms</td><td>41818.800ms</td><td>41704.926ms</td><td>45198.646ms</td><td>46906.605ms</td></tr>
</table>

双方的插入都在 500 的并发时表现还行，所以后面的测试用这个并发量来插入。

<h1>同时插入并读取</h1>

测试情况：

插入节点 : Server 节点: 读取节点 = 1: 1: N

<h2><font color="violet">disque</font></h2>

10w 级

<table>
<tr><td>2327.073ms</td><td>11085.363ms</td></tr>
<tr><td>3970.004ms</td><td>8064.683ms/8097.301ms</td></tr>
<tr><td>7637.522ms</td><td>8798.931ms/8804.586ms/8820.094ms/8986.903ms</td></tr>
</table>

100w 级

<table>
<tr><td>33974.781ms</td><td>128753.262ms</td></tr>
<tr><td>44862.931ms</td><td>90111.012ms/90975.795ms</td></tr>
<tr><td>67741.766ms</td><td>75597.516ms/75983.190ms/76229.671ms/76412.002ms</td></tr>
</table>

<h2><font color="skyblue">NATS</font></h2>

10w 级

<table>
<tr><td>6292.183ms</td><td>6268.520ms</td></tr>
<tr><td>6172.031ms</td><td>3673.333ms/3673.315ms</td></tr>
<tr><td>6127.849ms</td><td>2332.848ms/2332.729ms/2338.836ms/2339.670ms</td></tr>
</table>

100w 级

<table>
<tr><td>55505.581ms</td><td>55473.022ms</td></tr>
<tr><td>54234.438ms</td><td>29926.494ms/29926.681ms</td></tr>
<tr><td>52572.856ms</td><td>16027.231ms/16027.502ms/16025.114ms/16015.165ms</td></tr>
</table>

根据数据可以简单看出来， C语言编写的 <font color="violet">disque</font> 在纯插入的时候速度确实会快一些。然而到了同时插入并读取的时候， <font color="violet">disque</font> 的读取速度就慢了很多，可以看出来 1对多个客户端让 <font color="violet">disque</font> 在调度上产生了不小的消耗，而且读取的速度确实也比较慢。

而 <font color="skyblue">NATS</font> 就比较让人惊喜了，大概是因为异步式的架构，让 <font color="skyblue">NATS</font> 可以不关心插入的确认而是更注重调度和转发，所以让 <font color="skyblue">NATS</font> 的队列读取速度非常快，在跑测试的可以明显的感觉到，在 1:1:4 的时候 <font color="skyblue">NATS</font> 的流程分为 ①插入过程 ②clients读取 ③确认，<font color="skyblue">NATS</font> 的这种架构方式让流程②变得非常迅速。

使用这两个消息队列虽然不会内存泄漏，不过 <font color="violet">disque</font> 上限是 1779155，按照博主本机的测试数据看插入的快读取的慢随着时间推移总是有塞满的风险。<font color="violet">disque</font> 这种情况大概是因为设计的是安全队列的原因，安全队列类似 Linux 信号中的后 32 个用户自定义信号，不会因为当时没收到就丢失。而 <font color="skyblue">NATS</font> 的队列则属于不安全的队列，如果当时没收到也不会保留该消息，所以 <font color="skyblue">NATS</font> 比较起来塞满的风险更低。

测试环境：

<pre>
macbook pro
CPU: 2.7 GHz Intel Core i5
MEM: 8 GB 1867 MHz DDR3
</pre>

测试代码：

<a href="https://github.com/Lellansin/dust/blob/master/node/modules/node-gnats/req.js" target="_blank">node-gnats/req.js</a><br />
<a href="https://github.com/Lellansin/dust/blob/master/node/modules/node-gnats/get.js" target="_blank">node-gnats/get.js</a><br />
<a href="https://github.com/Lellansin/dust/blob/master/node/modules/thunk-disque/req.js" target="_blank">thunk-disque/req.js</a><br />
<a href="https://github.com/Lellansin/dust/blob/master/node/modules/thunk-disque/get.js" target="_blank">thunk-disque/get.js</a>

PS:<br />
1) 博主这里只测了 1:1:N，没有测 N:1:M 和 N:L:M。<br />
2) 一些比较高级的特性没有开启测试。<br />
如果这些没关注到的这些地方有反转、文中有问题或者有更好的客户端推荐还请评论告知（或者电邮博主 <a href="mailto:lellansin@gmail.com">lellansin@gmail.com</a>）。
