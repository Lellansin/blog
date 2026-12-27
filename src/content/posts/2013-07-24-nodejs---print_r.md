---
title: "nodejs 实现 print_r"
description: "在 Node.js 中用 JavaScript 递归遍历对象与数组，实现类似 PHP print_r() 的格式化层级打印输出。"
date: 2013-07-24T18:24:50+08:00
permalink: "/2013/07/24/nodejs-实现-print_r/"
lang: "zh"
categories: ["Javascript", "NodeJS"]
tags: []
wpId: 1160
---

```javascript
function ergodic(obj,indentation){
  var indent = "  " + indentation;
  if(obj.constructor == Array || obj.constructor == Object){

    for(var p in obj){
      if(obj[p].constructor == Array|| obj[p].constructor == Object){
        console.log(indent + "["+p+"] => "+typeof(obj)+"");
        console.log(indent + "{");
        ergodic(obj[p], indent);
        console.log(indent + "}");
      } else if (obj[p].constructor == String) {
        console.log(indent + "["+p+"] => '"+obj[p]+"'");
      } else {
        console.log(indent + "["+p+"] => "+obj[p]+"");
      }
    }
  }
}

function print_r(obj) {
  console.log("{")
  ergodic(obj, "");
  console.log("}")
}

var stu = {'name':'Alan','grade':{'Chinese':120,'math':130,'competition':{'NOI':'First prize'}}};

print_r(stu);
```

<a href="http://www.lellansin.com/wp-content/uploads/2013/07/nodejs-print_r.jpg"><img src="http://www.lellansin.com/wp-content/uploads/2013/07/nodejs-print_r.jpg" alt="nodejs 实现 print_r" title="nodejs-print_r" width="268" height="192" class="alignnone size-full wp-image-1161" /></a>
