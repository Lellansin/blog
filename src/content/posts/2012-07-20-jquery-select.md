---
title: "jQuery select操作"
description: "获取Select选择的Text和Value: $( \" select id\").change( function (){ // code...}); //为Select添加事件，当选择其中一项时触发 var checkText=$(\" select id\").find(\"option:sele..."
date: 2012-07-20T02:44:00+08:00
permalink: "/2012/07/20/jquery-select操作/"
lang: "zh"
categories: ["Javascript"]
tags: []
wpId: 774
---

<div id="readercontainer">
<div class="BlogContent TextContent">
<div class="div">
<div class="cnblogs_code">
<pre><span style="color:#000000;">获取Select选择的Text和Value:
    $(</span>"#select_id").change(<span style="color:#0000ff;">function</span>(){<span style="color:#008000;">//</span><span style="color:#008000;">code...});    //为Select添加事件，当选择其中一项时触发</span>
    <span style="color:#0000ff;">var</span> checkText=$("#select_id").find("option:selected").text();   <span style="color:#008000;">//</span><span style="color:#008000;">获取Select选择的Text</span>
    <span style="color:#0000ff;">var</span> checkValue=$("#select_id").val();   <span style="color:#008000;">//</span><span style="color:#008000;">获取Select选择的Value</span>
    <span style="color:#0000ff;">var</span> checkIndex=$("#select_id ").get(0).selectedIndex;   <span style="color:#008000;">//</span><span style="color:#008000;">获取Select选择的索引值</span>

    <span style="color:#0000ff;">var</span> maxIndex=$("#select_id option:last").attr("index");   <span style="color:#008000;">//</span><span style="color:#008000;">获取Select最大的索引值</span>
<span style="color:#000000;">
设置Select选择的Text和Value:
    $(</span>"#select_id ").get(0).selectedIndex=1;   <span style="color:#008000;">//</span><span style="color:#008000;">设置Select索引值为1的项选中</span>
    $("#select_id ").val(4);    <span style="color:#008000;">//</span><span style="color:#008000;">设置Select的Value值为4的项选中</span>
    $("#select_id option[text='jQuery']").attr("selected", <span style="color:#0000ff;">true</span>);    <span style="color:#008000;">//</span><span style="color:#008000;">设置Select的Text值为jQuery的项选中</span>
<span style="color:#000000;">
添加</span>/删除Select的Option项：
    $("#select_id").append("&lt;option value='Value'&gt;Text&lt;/option&gt;");   <span style="color:#008000;">//</span><span style="color:#008000;">为Select追加一个Option(下拉项)</span>
    $("#select_id").prepend("&lt;option value='0'&gt;请选择&lt;/option&gt;");   <span style="color:#008000;">//</span><span style="color:#008000;">为Select插入一个Option(第一个位置)</span>
    $("#select_id option:last").remove();   <span style="color:#008000;">//</span><span style="color:#008000;">删除Select中索引值最大Option(最后一个)</span>
    $("#select_id option[index='0']").remove();   <span style="color:#008000;">//</span><span style="color:#008000;">删除Select中索引值为0的Option(第一个)</span>
    $("#select_id option[value='3']").remove();   <span style="color:#008000;">//</span><span style="color:#008000;">删除Select中Value='3'的Option</span>
    $("#select_id option[text='4']").remove();   <span style="color:#008000;">//</span><span style="color:#008000;">删除Select中Text='4'的Option </span>
<span style="color:#000000;">

设置select 选中的text:
    </span><span style="color:#0000ff;">var</span> count=$("#selectName option"<span style="color:#000000;">).length;
    </span><span style="color:#0000ff;">for</span>(<span style="color:#0000ff;">var</span> i=0;i&lt;count;i++<span style="color:#000000;">){
        </span><span style="color:#0000ff;">if</span>($("#selectName ").get(0).options[i].text ==<span style="color:#000000;"> text){  
            $(</span>"#selectName ").get(0).options[i].selected = <span style="color:#0000ff;">true</span><span style="color:#000000;">;            
        </span><span style="color:#0000ff;">break</span><span style="color:#000000;">;  
        }  
    }

设置根据值来设置</span><span style="color:#000000;">option被选中
    $(</span>"#select_id option[text='jQuery']").attr("selected", <span style="color:#0000ff;">true</span><span style="color:#000000;">);<br /></span>    $("#select_id option[value='1']").attr("selected", <span style="color:#0000ff;">true</span>);</pre>
<pre><span style="color:#000000;"><br /><br />　　
 

设置select option项:
     $(</span>"#select_id").append("&lt;option value='Value'&gt;Text&lt;/option&gt;");  <span style="color:#008000;">//</span><span style="color:#008000;">添加一项option</span>
     $("#select_id").prepend("&lt;option value='0'&gt;请选择&lt;/option&gt;"); <span style="color:#008000;">//</span><span style="color:#008000;">在前面插入一项option</span>
     $("#select_id option:last").remove(); <span style="color:#008000;">//</span><span style="color:#008000;">删除索引值最大的Option</span>
     $("#select_id option[index='0']").remove();<span style="color:#008000;">//</span><span style="color:#008000;">删除索引值为0的Option</span>
     $("#select_id option[value='3']").remove(); <span style="color:#008000;">//</span><span style="color:#008000;">删除值为3的Option</span>
     $("#select_id option[text='4']").remove(); <span style="color:#008000;">//</span><span style="color:#008000;">删除TEXT值为4的Option</span>
<span style="color:#000000;">
 

清空 Select:
$(</span>"#selectName "<span style="color:#000000;">).empty();

jquery获得值：
.val()
.text()

设置值 
.val(</span>'在这里设置值'<span style="color:#000000;">)

$(</span>"document").ready(<span style="color:#0000ff;">function</span><span style="color:#000000;">(){ 
    $(</span>"#btn1").click(<span style="color:#0000ff;">function</span><span style="color:#000000;">(){ 
        $(</span>"[name='checkbox']").attr("checked",'true');<span style="color:#008000;">//</span><span style="color:#008000;">全选 </span>
<span style="color:#000000;">    });
    $(</span>"#btn2").click(<span style="color:#0000ff;">function</span><span style="color:#000000;">(){ 
        $(</span>"[name='checkbox']").removeAttr("checked");<span style="color:#008000;">//</span><span style="color:#008000;">取消全选 </span>
<span style="color:#000000;">    });
    $(</span>"#btn3").click(<span style="color:#0000ff;">function</span><span style="color:#000000;">(){ 
        $(</span>"[name='checkbox']:even").attr("checked",'true');<span style="color:#008000;">//</span><span style="color:#008000;">选中所有奇数 </span>
<span style="color:#000000;">    });
    $(</span>"#btn4").click(<span style="color:#0000ff;">function</span><span style="color:#000000;">(){ 
        $(</span>"[name='checkbox']").each(<span style="color:#0000ff;">function</span>(){<span style="color:#008000;">//</span><span style="color:#008000;">反选 </span>
            <span style="color:#0000ff;">if</span>($(<span style="color:#0000ff;">this</span>).attr("checked"<span style="color:#000000;">)){ 
                $(</span><span style="color:#0000ff;">this</span>).removeAttr("checked"<span style="color:#000000;">); 
            } 
            </span><span style="color:#0000ff;">else</span><span style="color:#000000;">{ 
                $(</span><span style="color:#0000ff;">this</span>).attr("checked",'true'<span style="color:#000000;">); 
            } 
        }) 
    });
    $(</span>"#btn5").click(<span style="color:#0000ff;">function</span>(){<span style="color:#008000;">//</span><span style="color:#008000;">输出选中的值 </span>
        <span style="color:#0000ff;">var</span> str=""<span style="color:#000000;">; 
        $(</span>"[name='checkbox'][checked]").each(<span style="color:#0000ff;">function</span><span style="color:#000000;">(){ 
            str</span>+=$(<span style="color:#0000ff;">this</span>).val()+"rn"<span style="color:#000000;">; 
            </span><span style="color:#008000;">//</span><span style="color:#008000;">alert($(this).val()); </span>
<span style="color:#000000;">        }) 
        alert(str); 
    });
}) </span></pre>
</div>
<p>&nbsp;</p>
</div>
</div>
</div>
