---
title: "mysql 导入excel数据"
description: "方法一、 1.在需要导入的数据最后一列，写入一个Excel公式(例子中是“SQL”下面的单元格，“SQL”是不必要的，仅仅是为了看起来方便)。 =CONCATENATE(\"insert into employee(name,birthday,email,hobby)values('\",RC[-..."
date: 2012-07-07T01:24:00+08:00
permalink: "/2012/07/07/excel数据导入mysql数据库/"
lang: "zh"
categories: ["mysql"]
tags: []
wpId: 792
---

<div>方法一、</div>
<div>1.在需要导入的数据最后一列，写入一个Excel公式(例子中是&ldquo;SQL&rdquo;下面的单元格，&ldquo;SQL&rdquo;是不必要的，仅仅是为了看起来方便)。</div>
<div>=CONCATENATE("insert into employee(name,birthday,email,hobby)values('",RC[-4],"','",RC[-3],"','",RC[-2],"','",RC[-1],"');")</div>
<div>")</div>
<div>　　这样就会生成insert语句，正如你在例子Excel文件中看到的(当你单击SQL下面的单元格时，可以看到公式)。</div>
<div>如果有日期格式使用下面的方面</div>
<div>=CONCATENATE("insert into employee(name,birthday,email,hobby)values('",RC[-4],"','",TEXT(RC[-3],"yyyy-mm-dd hh:mm:ss"),"','",RC[-2],"','",RC[-1],"');")</div>
<div>　</div>
<div>　这里用到了TEXT函数来将日期格式化成mysql能接受的日期字符串</div>
<div>&nbsp;</div>
<div>方法二、</div>
<div>假如要把如图所示的Excel表格导入到MySql<a class="keylink" href="http://www.2cto.com/database/" target="_blank">数据库</a>中，如图：</div>
<div><img src="http://www.2cto.com/uploadfile/2012/0324/20120324011517414.jpg" alt="" /></div>
<div>&nbsp;</div>
<div>步骤一：</div>
<div>选取要导入的数据快儿，另外要多出一列，如下图：</div>
<div><img src="http://www.2cto.com/uploadfile/2012/0324/20120324011529716.jpg" alt="" /><br /> </div>
<div>步骤二：</div>
<div>将选中的数据快儿拷贝到一个新建的表格工作薄，然后&ldquo;另存为&rdquo; －》&ldquo;文本文件(制表符分割)(*.txt)&rdquo;，假如存到&ldquo;D:data.txt&rdquo;这个位置里。如图：</div>
<div><img src="http://www.2cto.com/uploadfile/2012/0324/20120324011541714.jpg" alt="" /><br /> </div>
<div>步骤三：</div>
<div>根据要导入的数据快儿建立MySql数据库和表，然后使用命令</div>
<div>load data local infile 'D:data.txt' into table excelto<a class="keylink" href="http://www.2cto.com/database/mysql/" target="_blank">mysql</a> fields terminated by 't';</div>
<div>进行导入操作。如下图：</div>
<div><img src="http://www.2cto.com/uploadfile/2012/0324/20120324011553346.jpg" alt="" /><br /> </div>
<div>现在数据已经全部导入到MySql里了，</div>
<div>让我们来select一下吧，如图：</div>
<div><img src="http://www.2cto.com/uploadfile/2012/0324/20120324011603533.jpg" alt="" /><br /> </div>
<div>到此，数据由Excel到MySql的转换已经完成。</div>
<div>下面说下，数据从MySql到Excel的转化，其过程其实还是借助那个&ldquo;制表符分割&rdquo;的文本文件。</div>
<div>将如要将这个表中的男生信息导入到Excel中，可以这样。</div>
<div>select * into outfile 'D:man.txt' from exceltomysql where xingbie="男";</div>
<div>&nbsp;</div>
<div>这样，表中所有男生的信息都被输出到以制表符分割，'n'结尾的文本文件D:man.txt文件中。</div>
<div>你可以打开Excel，然后选择&ldquo;数据&rdquo;-&gt;&ldquo;导入外部数据&rdquo;-&gt;&ldquo;导入数据&rdquo;，选中&ldquo;D:man.txt&rdquo;，一路确定就行了。</div>
<div>&nbsp;</div>
<div>&nbsp;</div>
<div>&nbsp;</div>
<div>作者 xyaxlz</div>
