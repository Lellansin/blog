---
title: "mongoose 混合类型数据无法写入的BUG"
description: "混合类型是指: 当你在 schema 中没有指定字段的类型, 而是使用如 \"{}\" 之类的类型定义又或者是通过 Schema.Types.Mixed 指定时, 如下两种情况是相等的: 如果你使用这种未指定 schema 类型的字段 (schema-less type), 你可以按照你的想法存储..."
date: 2013-10-09T14:51:43+08:00
permalink: "/2013/10/09/mongoose-混合数据无法写入的bug/"
lang: "zh"
categories: ["Mongoose", "NodeJS"]
tags: []
wpId: 1382
---

混合类型是指: 当你在 schema 中没有指定字段的类型, 而是使用如 "{}" 之类的类型定义又或者是通过 Schema.Types.Mixed 指定时, 如下两种情况是相等的:

```javascript
var Any = new Schema({ any: {} });
var Any = new Schema({ any: Schema.Types.Mixed });
```

如果你使用这种未指定 schema 类型的字段 (schema-less type), 你可以按照你的想法存储任意类型的数据, <font color="red">但是 Mongoose 也会失去自动检测更改然后 save 更改的能力</font> (mongoose 为了保证写入的效率, 会做修改检测, 未检测到修改的话就不会写入数据库). 如果要让 Mongoose 去 save 这种混合类型, 你需要主动告诉 Mongoose 该字段有更改, 即调用 document 的 .markModified(path) 方法来做标记, 这样 Mongoose 才知道这个混合字段有更改, 然后才会 save 写入库.

```javascript
person.anything = { x: [3, 4, { y: "改变" }] };
person.markModified('anything');
person.save(); // anything 字段将会被写入库
```

官方文档:http://mongoosejs.com/docs/schematypes.html#mixed
