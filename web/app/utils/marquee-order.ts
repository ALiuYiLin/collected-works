// 这两个函数会被 toString() 序列化进内联脚本，必须自包含（不引用外部变量）。

export function shuffleIndices(count: number): number[] {
  const arr: number[] = []
  for (let i = 0; i < count; i += 1) arr.push(i)
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const t = arr[i]!
    arr[i] = arr[j]!
    arr[j] = t
  }
  return arr
}

/** ≥4：上下各一半互不重复；2–3 件：上下都出现，错开一位减少同步感 */
export function arrangeRows(order: number[]): number[][] {
  if (!order.length) return []
  if (order.length === 1) return [order]
  if (order.length >= 4) {
    const mid = Math.ceil(order.length / 2)
    return [order.slice(0, mid), order.slice(mid)]
  }
  return [order, order.slice(1).concat(order[0]!)]
}

export const ORDER_KEY = '__vwMarqueeOrder'

/**
 * 在 marquee HTML 解析后、hydration 之前把 SSR 的 <li> 重排成随机顺序，
 * 并把顺序挂到 window 上，组件首次渲染时直接复用，不会二次回流。
 */
export const marqueeBootScript = `<script>(function(){try{
var shuffleIndices=${shuffleIndices.toString()};
var arrangeRows=${arrangeRows.toString()};
var root=document.currentScript.parentNode.parentNode;
var n=+root.getAttribute('data-count');
var uls=[].filter.call(root.children,function(el){return el.tagName==='UL'});
var order=shuffleIndices(n);
var rows=arrangeRows(order);
if(rows.length!==uls.length)return;
var pool={},ends=[];
uls.forEach(function(ul){
  var lis=[].slice.call(ul.children);
  ends.push(lis[lis.length-1].nextSibling);
  lis.forEach(function(li){
    var k=li.getAttribute('data-i')+'-'+li.getAttribute('data-copy');
    (pool[k]||(pool[k]=[])).push(li);
  });
});
rows.forEach(function(row,r){
  var len=row.length;
  for(var k=0;k<len*2;k+=1){
    var li=pool[row[k%len]+'-'+(k>=len?1:0)].pop();
    uls[r].insertBefore(li,ends[r]);
  }
});
window.${ORDER_KEY}=order;
}catch(e){}})()</script>`
