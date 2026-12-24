---
title: "Node.js 8.0.0 async pattern benchmark"
description: "Node.js 的 8.0 版本终于发布了，等了两天没人测评，于是决定抛砖引玉。 首先需要说明的是，由于不方便拿业务代码测试来评测，所以本次基准测试（benchmark）毫无新意的沿用了 bluebird 的基准测试。测试比较的的内容是多个异步模式（async pattern）之间的性能对比。..."
date: 2017-06-09T17:09:04+08:00
permalink: "/2017/06/09/node-js-8-0-0-async-pattern-benchmark/"
lang: "zh"
categories: ["NodeJS"]
tags: []
wpId: 2419
---

Node.js 的 8.0 版本终于发布了，等了两天没人测评，于是决定抛砖引玉。<br />
首先需要说明的是，由于不方便拿业务代码测试来评测，所以本次基准测试（benchmark）毫无新意的沿用了 bluebird 的基准测试。测试比较的的内容是多个异步模式（async pattern）之间的性能对比。

目前 Node.js 业内比较异步模式性能比较靠谱的方式是基于 Gorki Kosev's 的 《Analysis of generators and other async patterns in node》 的 benchmark。该 benchmark 模拟会模拟同时混合大量同步与异步操作的处理场景。具体指标是处理这些操作消耗的时间（ms）以及内存（MB）。

直接上一个 Node.js v8.0.0 的测试报告：

```text
results for 10000 parallel executions, 1 ms per I/O op

file                                       time(ms)  memory(MB)
callbacks-baseline.js                           328       24.11
callbacks-suguru03-neo-async-waterfall.js       409       35.66
promises-bluebird-generator.js                  703       40.76
promises-bluebird.js                            781       51.74
promises-then-promise.js                        922       67.02
promises-cujojs-when.js                         963       65.11
promises-lvivski-davy.js                       1071       96.27
promises-tildeio-rsvp.js                       1159       87.05
callbacks-caolan-async-waterfall.js            1345      102.79
promises-dfilatov-vow.js                       1504      131.96
promises-calvinmetcalf-lie.js                  1870      164.99
promises-ecmascript6-native.js                 2167      167.91
promises-obvious-kew.js                        2269      225.37
generators-tj-co.js                            2273      119.98
observables-pozadi-kefir.js                    3170      188.55
promises-medikoo-deferred.js                   3202      114.25
observables-Reactive-Extensions-RxJS.js        4622      238.07
streamline-generators.js                       6096      128.54
promises-kriskowal-q.js                       12051      391.93
observables-caolan-highland.js                12269      534.94
streamline-callbacks.js                       62359      198.94
observables-baconjs-bacon.js.js                 OOM         OOM

Platform info:
Linux 2.6.32-042stab117.14 x64
Node.JS 7.7.4
V8 5.5.372.42
Intel(R) Xeon(R) CPU           L5640  @ 2.27GHz × 2
```

其中的测试项中, 比较常见的详情分别是:

<ul>
    <li><a class="" href="https://github.com/petkaantonov/bluebird/blob/master/benchmark/doxbee-sequential/callbacks-baseline.js">callbacks-baseline.js</a> 原生 callback</li>
    <li><a class="" href="https://github.com/petkaantonov/bluebird/blob/master/benchmark/doxbee-sequential/callbacks-suguru03-neo-async-waterfall.js">callbacks-suguru03-neo-async-waterfall.js</a> NPM 模块 <a class="" href="https://www.npmjs.com/package/neo-async">neo-async</a> (300+ star)</li>
    <li><a class="" href="https://github.com/petkaantonov/bluebird/blob/master/benchmark/doxbee-sequential/promises-bluebird-generator.js">promises-bluebird-generator.js</a> NPM 模块 <a class="" href="https://www.npmjs.com/package/bluebird">bluebird</a> (14k+ star) 的 generator 实现</li>
    <li><a class="" href="https://github.com/petkaantonov/bluebird/blob/master/benchmark/doxbee-sequential/promises-bluebird.js">promises-bluebird.js</a> NPM 模块 <a href="https://www.npmjs.com/package/bluebird">bluebird</a> (14k+ star) 的 promise 实现</li>
    <li><a class="" href="https://github.com/petkaantonov/bluebird/blob/master/benchmark/doxbee-sequential/promises-then-promise.js">promises-then-promise.js</a> NPM 模块 <a href="https://github.com/then/promise">promise</a> (1.5k+ star)</li>
    <li><a class="" href="https://github.com/petkaantonov/bluebird/blob/master/benchmark/doxbee-sequential/promises-cujojs-when.js">promises-cujojs-when.js</a> NPM 模块 <a class="" href="https://www.npmjs.com/package/when">when</a> (3.2k+ star)</li>
    <li><a class="" href="https://github.com/petkaantonov/bluebird/blob/master/benchmark/doxbee-sequential/callbacks-caolan-async-waterfall.js">callbacks-caolan-async-waterfall.js</a> NPM 模块 <a class="" href="https://www.npmjs.com/package/async">async</a> (21k+ star)</li>
    <li><a class="" href="https://github.com/petkaantonov/bluebird/blob/master/benchmark/doxbee-sequential/promises-ecmascript6-native.js">promises-ecmascript6-native.js</a> V8 原生 Promise 实现</li>
    <li><a class="" href="https://github.com/petkaantonov/bluebird/blob/master/benchmark/doxbee-sequential/generators-tj-co.js">generators-tj-co.js</a> NPM 模块 <a class="" href="https://www.npmjs.com/package/co">co</a> (8k+ star)</li>
    <li><a class="" href="https://github.com/petkaantonov/bluebird/blob/master/benchmark/doxbee-sequential/observables-Reactive-Extensions-RxJS.js">observables-Reactive-Extensions-RxJS.js</a> NPM 模块 <a class="" href="https://www.npmjs.com/package/rx">rx</a> (16k+ star)</li>
    <li><a class="" href="https://github.com/petkaantonov/bluebird/blob/master/benchmark/doxbee-sequential/promises-kriskowal-q.js">promises-kriskowal-q.js</a> NPM 模块 <a class="" href="https://www.npmjs.com/package/q">q</a> (13k+ star)</li>
</ul>

执行速度最快的还是原生的 callback

<img class="content_image" src="https://pic3.zhimg.com/v2-9fc6e27cf9219c4d129e94380b64d996_b.png" />

在内存占用方面可以看到 native 的 promise 较之前的版本有明显的下降，已经达到 <a href="https://github.com/caolan/async">async</a> 模块的水平了。<br />
<img class="content_image" src="https://pic3.zhimg.com/v2-0444b8b824cb6366d3eef432e0435a8e_b.png" />

完整执行数据 （ms）

<table>
<thead>
<tr>
<th>pattern</th>
<th>6-1</th>
<th>6-2</th>
<th>7-1</th>
<th>7-2</th>
<th>8-1</th>
<th>8-2</th>
</tr>
</thead>
<tbody>
<tr>
<td><a href="http://callbacks-baseline.js/">callbacks-baseline.js</a></td>
<td>335</td>
<td>348</td>
<td>345</td>
<td>328</td>
<td>357</td>
<td>370</td>
</tr>
<tr>
<td><a href="http://callbacks-suguru03-neo-async-waterfall.js/">callbacks-suguru03-neo-async-waterfall.js</a></td>
<td>426</td>
<td>433</td>
<td>428</td>
<td>409</td>
<td>462</td>
<td>428</td>
</tr>
<tr>
<td><a href="http://promises-bluebird.js/">promises-bluebird.js</a></td>
<td>829</td>
<td>892</td>
<td>750</td>
<td>781</td>
<td>779</td>
<td>770</td>
</tr>
<tr>
<td><a href="http://promises-bluebird-generator.js/">promises-bluebird-generator.js</a></td>
<td>838</td>
<td>973</td>
<td>707</td>
<td>703</td>
<td>782</td>
<td>789</td>
</tr>
<tr>
<td><a href="http://promises-cujojs-when.js/">promises-cujojs-when.js</a></td>
<td>916</td>
<td>961</td>
<td>978</td>
<td>963</td>
<td>977</td>
<td>965</td>
</tr>
<tr>
<td><a href="http://promises-then-promise.js/">promises-then-promise.js</a></td>
<td>827</td>
<td>913</td>
<td>940</td>
<td>922</td>
<td>987</td>
<td>1102</td>
</tr>
<tr>
<td><a href="http://promises-lvivski-davy.js/">promises-lvivski-davy.js</a></td>
<td>1014</td>
<td>1149</td>
<td>1035</td>
<td>1071</td>
<td>1131</td>
<td>1142</td>
</tr>
<tr>
<td><a href="http://promises-tildeio-rsvp.js/">promises-tildeio-rsvp.js</a></td>
<td>1085</td>
<td>1124</td>
<td>1189</td>
<td>1159</td>
<td>1186</td>
<td>1142</td>
</tr>
<tr>
<td><a href="http://promises-ecmascript6-native.js/">promises-ecmascript6-native.js</a></td>
<td>2530</td>
<td>2540</td>
<td>2286</td>
<td>2167</td>
<td>1216</td>
<td>1350</td>
</tr>
<tr>
<td><a href="http://callbacks-caolan-async-waterfall.js/">callbacks-caolan-async-waterfall.js</a></td>
<td>1317</td>
<td>1312</td>
<td>1427</td>
<td>1345</td>
<td>1433</td>
<td>1430</td>
</tr>
<tr>
<td><a href="http://generators-tj-co.js/">generators-tj-co.js</a></td>
<td>2753</td>
<td>2642</td>
<td>2267</td>
<td>2273</td>
<td>1616</td>
<td>1671</td>
</tr>
<tr>
<td><a href="http://promises-dfilatov-vow.js/">promises-dfilatov-vow.js</a></td>
<td>1382</td>
<td>1496</td>
<td>1665</td>
<td>1504</td>
<td>1688</td>
<td>1770</td>
</tr>
<tr>
<td><a href="http://promises-calvinmetcalf-lie.js/">promises-calvinmetcalf-lie.js</a></td>
<td>1650</td>
<td>1795</td>
<td>1784</td>
<td>1870</td>
<td>2031</td>
<td>2177</td>
</tr>
<tr>
<td><a href="http://promises-obvious-kew.js/">promises-obvious-kew.js</a></td>
<td>2326</td>
<td>2421</td>
<td>2173</td>
<td>2269</td>
<td>2610</td>
<td>2667</td>
</tr>
<tr>
<td><a href="http://promises-medikoo-deferred.js/">promises-medikoo-deferred.js</a></td>
<td>4231</td>
<td>4416</td>
<td>3477</td>
<td>3202</td>
<td>3227</td>
<td>3048</td>
</tr>
<tr>
<td><a href="http://observables-pozadi-kefir.js/">observables-pozadi-kefir.js</a></td>
<td>60466</td>
<td>64587</td>
<td>3177</td>
<td>3170</td>
<td>3442</td>
<td>3161</td>
</tr>
<tr>
<td><a href="http://streamline-generators.js/">streamline-generators.js</a></td>
<td>5533</td>
<td>6048</td>
<td>6682</td>
<td>6096</td>
<td>3013</td>
<td>3228</td>
</tr>
<tr>
<td><a href="http://streamline-callbacks.js/">streamline-callbacks.js</a></td>
<td>8340</td>
<td>8784</td>
<td>79046</td>
<td>62359</td>
<td>4360</td>
<td>4339</td>
</tr>
<tr>
<td><a href="http://observables-reactive-extensions-rxjs.js/">observables-Reactive-Extensions-RxJS.js</a></td>
<td>4488</td>
<td>4947</td>
<td>4514</td>
<td>4622</td>
<td>5614</td>
<td>5578</td>
</tr>
<tr>
<td><a href="http://observables-caolan-highland.js/">observables-caolan-highland.js</a></td>
<td>152903</td>
<td>164368</td>
<td>12903</td>
<td>12269</td>
<td>17796</td>
<td>17243</td>
</tr>
<tr>
<td><a href="http://promises-kriskowal-q.js/">promises-kriskowal-q.js</a></td>
<td>14618</td>
<td>15963</td>
<td>13198</td>
<td>12051</td>
<td>21159</td>
<td>19219</td>
</tr>
<tr>
<td><a href="http://observables-baconjs-bacon.js.js/">observables-baconjs-bacon.js.js</a></td>
<td>37014</td>
<td>33282</td>
<td>-</td>
<td>-</td>
<td>45257</td>
<td>-</td>
</tr>
</tbody>
</table>

完整内存数据 （MB）

<table>
<thead>
<tr>
<th>pattern</th>
<th>6-1</th>
<th>6-2</th>
<th>7-1</th>
<th>7-2</th>
<th>8-1</th>
<th>8-2</th>
</tr>
</thead>
<tbody>
<tr>
<td><a href="http://callbacks-baseline.js/">callbacks-baseline.js</a></td>
<td>30</td>
<td>30</td>
<td>24</td>
<td>24</td>
<td>31</td>
<td>31</td>
</tr>
<tr>
<td><a href="http://callbacks-suguru03-neo-async-waterfall.js/">callbacks-suguru03-neo-async-waterfall.js</a></td>
<td>43</td>
<td>43</td>
<td>35</td>
<td>35</td>
<td>39</td>
<td>39</td>
</tr>
<tr>
<td><a href="http://promises-bluebird-generator.js/">promises-bluebird-generator.js</a></td>
<td>39</td>
<td>40</td>
<td>40</td>
<td>40</td>
<td>41</td>
<td>43</td>
</tr>
<tr>
<td><a href="http://promises-bluebird.js/">promises-bluebird.js</a></td>
<td>49</td>
<td>49</td>
<td>50</td>
<td>51</td>
<td>49</td>
<td>48</td>
</tr>
<tr>
<td><a href="http://promises-cujojs-when.js/">promises-cujojs-when.js</a></td>
<td>59</td>
<td>60</td>
<td>65</td>
<td>65</td>
<td>61</td>
<td>60</td>
</tr>
<tr>
<td><a href="http://promises-then-promise.js/">promises-then-promise.js</a></td>
<td>59</td>
<td>59</td>
<td>68</td>
<td>67</td>
<td>73</td>
<td>74</td>
</tr>
<tr>
<td><a href="http://generators-tj-co.js/">generators-tj-co.js</a></td>
<td>131</td>
<td>131</td>
<td>119</td>
<td>119</td>
<td>74</td>
<td>75</td>
</tr>
<tr>
<td><a href="http://promises-tildeio-rsvp.js/">promises-tildeio-rsvp.js</a></td>
<td>89</td>
<td>89</td>
<td>88</td>
<td>87</td>
<td>80</td>
<td>82</td>
</tr>
<tr>
<td><a href="http://promises-lvivski-davy.js/">promises-lvivski-davy.js</a></td>
<td>91</td>
<td>90</td>
<td>97</td>
<td>96</td>
<td>103</td>
<td>102</td>
</tr>
<tr>
<td><a href="http://streamline-generators.js/">streamline-generators.js</a></td>
<td>179</td>
<td>179</td>
<td>129</td>
<td>128</td>
<td>102</td>
<td>102</td>
</tr>
<tr>
<td><a href="http://promises-ecmascript6-native.js/">promises-ecmascript6-native.js</a></td>
<td>187</td>
<td>187</td>
<td>163</td>
<td>167</td>
<td>95</td>
<td>104</td>
</tr>
<tr>
<td><a href="http://callbacks-caolan-async-waterfall.js/">callbacks-caolan-async-waterfall.js</a></td>
<td>101</td>
<td>101</td>
<td>102</td>
<td>102</td>
<td>108</td>
<td>108</td>
</tr>
<tr>
<td><a href="http://streamline-callbacks.js/">streamline-callbacks.js</a></td>
<td>163</td>
<td>251</td>
<td>199</td>
<td>198</td>
<td>127</td>
<td>126</td>
</tr>
<tr>
<td><a href="http://promises-dfilatov-vow.js/">promises-dfilatov-vow.js</a></td>
<td>130</td>
<td>147</td>
<td>132</td>
<td>131</td>
<td>153</td>
<td>159</td>
</tr>
<tr>
<td><a href="http://promises-calvinmetcalf-lie.js/">promises-calvinmetcalf-lie.js</a></td>
<td>152</td>
<td>135</td>
<td>164</td>
<td>164</td>
<td>147</td>
<td>166</td>
</tr>
<tr>
<td><a href="http://promises-medikoo-deferred.js/">promises-medikoo-deferred.js</a></td>
<td>190</td>
<td>190</td>
<td>114</td>
<td>114</td>
<td>183</td>
<td>183</td>
</tr>
<tr>
<td><a href="http://observables-pozadi-kefir.js/">observables-pozadi-kefir.js</a></td>
<td>146</td>
<td>152</td>
<td>188</td>
<td>188</td>
<td>202</td>
<td>202</td>
</tr>
<tr>
<td><a href="http://promises-obvious-kew.js/">promises-obvious-kew.js</a></td>
<td>217</td>
<td>216</td>
<td>79</td>
<td>225</td>
<td>228</td>
<td>232</td>
</tr>
<tr>
<td><a href="http://observables-reactive-extensions-rxjs.js/">observables-Reactive-Extensions-RxJS.js</a></td>
<td>229</td>
<td>230</td>
<td>236</td>
<td>238</td>
<td>243</td>
<td>244</td>
</tr>
<tr>
<td><a href="http://promises-kriskowal-q.js/">promises-kriskowal-q.js</a></td>
<td>837</td>
<td>848</td>
<td>370</td>
<td>391</td>
<td>387</td>
<td>388</td>
</tr>
<tr>
<td><a href="http://observables-caolan-highland.js/">observables-caolan-highland.js</a></td>
<td>485</td>
<td>492</td>
<td>517</td>
<td>534</td>
<td>585</td>
<td>559</td>
</tr>
<tr>
<td><a href="http://observables-baconjs-bacon.js.js/">observables-baconjs-bacon.js.js</a></td>
<td>826</td>
<td>833</td>
<td>-</td>
<td>-</td>
<td>582</td>
<td>-</td>
</tr>
</tbody>
</table>

<h3>小结</h3>

<ul>
    <li>neo 版的 <a class="" href="https://www.npmjs.com/package/neo-async">async</a> 依旧是最快的异步解决方案。</li>
    <li>依赖 native 版本的实现（promise/co 等）都有一定程度的性能、内存提升（不过提升的不是很多）。</li>
    <li>native 的 promise 在提升之后性能已与 async 模块相当，并且 bluebird 的实现与 native 版本差距进一步缩小，bluebird 已经没有成倍的优势。</li>
</ul>

PS：目前该 benchmark 尚未加入 async/await （笔者已经提了 issue，在考虑要不要自己撸），加入之后会更新本文。

http://echarts.min.js
