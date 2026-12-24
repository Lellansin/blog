---
title: "MongoDB EmbeddedDocument 与 JSON 转换"
description: "今天倒是碰到个很奇怪的问题, schema 中的字段是一个 json 对象包含三个数组, 然后每个数组里面存储 json 对象, 结果取出来数组 arr[i] 里面 json 对象的值 arr[i].key 不出来, 用中括号 arr[i][key] 也取不出来值感觉有些莫名其妙. 随后用 a..."
date: 2013-11-17T15:38:47+08:00
permalink: "/2013/11/17/mongodb-embeddeddocument-与-json-转换/"
lang: "zh"
categories: ["Javascript", "Mongoose", "NodeJS"]
tags: []
wpId: 1471
---

今天倒是碰到个很奇怪的问题, schema 中的字段是一个 json 对象包含三个数组, 然后每个数组里面存储 json 对象, 结果取出来数组 arr[i] 里面 json 对象的值 arr[i].key 不出来, 用中括号 arr[i][key] 也取不出来值感觉有些莫名其妙. 随后用 arr[i].constructor 字段查看了一下结果发现这个取出来的数据类型不是常见的 json 那样的 object 而是:

```javascript
function EmbeddedDocument() {
    Subdocument.apply(this, arguments);
}
```

关于 EmbeddedDocument 类型, 仔细 google 了一下发现还是一个挺常见的类型确实算是我孤陋寡闻吧. 尝试用 JSON.parse 来转换失败之后研究了一下发现这个 Document 类型有自带很多方法的. 解决方案也很多 :

```javascript
// 方法1
var json = arr[i].toJson();

// 方法2
arr[i].getValue(key);

// 方法3
arr[i].get(key);
```

<h1>EmbeddedDocument 的内置属性方法</h1>

见名之意, 所以直接列举了

<ul>
<li>__parent</li>
<li>__parentArray</li>
<li>_doc</li>
<li>_events</li>
<li>_id</li>
<li>_lazySetupHooks</li>
<li>_maxListeners</li>
<li>_posts</li>
<li>_pres</li>
<li>addListener</li>
<li>emit</li>
<li>equals</li>
<li>errors</li>
<li>get</li>
<li>getValue</li>
<li>hook</li>
<li>init</li>
<li>inspect</li>
<li>invalidate</li>
<li>isDirectModified</li>
<li>isInit</li>
<li>isModified</li>
<li>isNew</li>
<li>isSelected</li>
<li>listeners</li>
<li>markModified</li>
<li>modifiedPaths</li>
<li>on</li>
<li>once</li>
<li>ownerDocument</li>
<li>parent</li>
<li>parentArray</li>
<li>populate</li>
<li>populated</li>
<li>post</li>
<li>pre</li>
<li>remove</li>
<li>removeAllListeners</li>
<li>removeListener</li>
<li>removePre</li>
<li>save</li>
<li>schema</li>
<li>set</li>
<li>setMaxListeners</li>
<li>setValue</li>
<li>toJSON</li>
<li>toObject</li>
<li>toString</li>
<li>type</li>
<li>update</li>
<li>validate</li>
</ul>
