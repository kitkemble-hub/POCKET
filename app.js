const $=id=>document.getElementById(id),v=$('view'),u=$('undo'),uid=()=>crypto.randomUUID()
let s={Notes:[],Lists:[],undo:[],tab:'Notes'},db,n,menu,edit
const paths={Undo:'M9 5L3 11L9 17M3 11H15A5 5 0 0 1 15 21H12',Notes:'M5 3H19V21H5ZM9 8H15M9 12H15M9 16H12',Lists:'M3 6L5 8L9 4M12 6H21M3 16L5 18L9 14M12 16H21',Back:'M20 12H4M11 5L4 12L11 19',Plus:'M5 12H19M12 5V19',Down:'M6 9L12 15L18 9',Up:'M6 15L12 9L18 15',Check:'M3 3H21V21H3ZM7 12L11 16L17 8',Box:'M3 3H21V21H3Z',Photo:'M3 4H21V20H3ZM3 17L10 10L15 15L18 12L21 15M16 8h.1'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
const esc=x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const btn=(a,t,c='',label='')=>'<button type=button data-a="'+a+'" class="'+c+'" '+(label?'aria-label="'+label+'"':'')+'>'+t+'</button>'
$('rings').innerHTML='<i></i>'.repeat(12)
u.innerHTML=icon('Undo')+'Undo';u.disabled=true
function fail(){ $('err').textContent='Unable to save on this device. Check browser storage and free space.' }
let req=indexedDB.open('nwc-pocket',1)
req.onupgradeneeded=()=>req.result.createObjectStore('book')
req.onerror=fail
req.onsuccess=()=>{db=req.result;let r=db.transaction('book').objectStore('book').get(1);r.onerror=fail;r.onsuccess=()=>{s=r.result||s;render()}}
function save(){
 u.disabled=!s.undo.length
 let tx=db.transaction('book','readwrite');tx.onabort=fail;tx.oncomplete=()=>$('err').textContent=''
 tx.objectStore('book').put(s,1)
}
const sorted=l=>l.tasks.sort((a,b)=>Number(a.done)-Number(b.done))
function trash(arr,x,parent){
 let i=arr.indexOf(x)
 s.undo.unshift({x,i,parent,tab:s.tab});s.undo.length=Math.min(5,s.undo.length);arr.splice(i,1)
}
u.onclick=()=>{
 let {x,i,parent,tab}=s.undo.shift()
 let p=s[tab].find(y=>y.id===parent)
 let arr=p?(p.tasks||p.photos):s[tab]
 arr.splice(i,0,x);if(p?.tasks){p.open=true;sorted(p)}
 s.tab=tab;n=p?.photos?p:null;menu=edit=null;refresh()
 $(x.id)?.scrollIntoView({block:'nearest'})
}
function refresh(){save();render()}
function options(x,rename=true){
 return btn('more','•••','','Options')+'</div>'+(menu===x.id?'<div class=tools>'+btn('copy','Copy')+(rename?btn('edit',x.tasks?'Rename':'Edit'):'')+btn('delete','Delete')+'</div>':'')
}
const grip=btn('drag','⠿','grip','Drag to reorder')
const form=(x,kind)=>'<form class=row data-kind="'+kind+'"><input id="field'+(x?.id||'')+'" aria-label="'+kind+'" placeholder="'+kind+'" value="'+esc(x?.text||'')+'" required autocomplete=off enterkeyhint="done"><button>Save</button>'+btn('cancel','×','','Cancel')+'</form>'
function task(x){
 return '<div class="task '+(x.done?'done':'')+'" id="'+x.id+'">'+(edit===x.id?form(x,'Task'):'<div class=row>'+grip+btn('check',icon(x.done?'Check':'Box'),'',x.done?'Reopen':'Complete')+btn('edit',esc(x.text),'grow')+options(x))+'</div>'
}
function section(x){
 let preview=x.tasks?x.tasks.filter(t=>!t.done).length+' open':x.summary|| (x.photos.length?'Photo':'')
 let title=esc(x.text||'Untitled')+'<span class=preview>'+esc(preview)+'</span>'
 return '<section id="'+x.id+'">'+(edit===x.id?form(x,'List name'):'<div class=row>'+grip+btn('open',title,'grow title')+(x.tasks?btn('open',icon(x.open?'Up':'Down'),'',x.open?'Collapse':'Expand'):'')+options(x,!!x.tasks))+
 (x.open?x.tasks.map(task).join('')+'<form class=row data-kind="add"><input id="add'+x.id+'" placeholder="Add a task…" aria-label="Add a task" enterkeyhint="next" autocomplete=off required><button aria-label="Add task">'+icon('Plus')+'</button></form>':'')+'</section>'
}
function render(){
 u.disabled=!s.undo.length
 if(n)return editor()
 let a=s[s.tab],type=s.tab==='Notes'?'note':'list'
 const add=btn('new',icon('Plus')+'New '+type,'gold')
 v.innerHTML='<nav>'+['Notes','Lists'].map(k=>btn(k,icon(k)+k,s.tab===k?'gold':'')).join('')+'</nav><div class=bar><span>'+a.length+' '+type+(a.length===1?'':'s')+'</span>'+(a.length&&edit!=='new'?add:'')+'</div>'+(edit==='new'?form(null,'List name'):'')+(a.length?a.map(section).join(''):edit==='new'?'':'<div class=empty><img src="192.png" alt=""><h2>'+(type==='note'?'A fresh page':'A clean slate')+'</h2><p>'+(type==='note'?'Jot down a thought or save a photo.':'Make a list and check things off.')+'</p>'+add+'</div>')
 if(edit)$('field'+(edit==='new'?'':edit))?.focus()
}
function editor(){
 v.innerHTML='<div class=bar>'+btn('back',icon('Back')+'Notes')+btn('copy','Copy')+btn('delete','Delete')+'</div><input id=title placeholder="Untitled" aria-label="Note title"><div class=row id=format>'+btn('bold','<b>B</b>','','Bold')+btn('italic','<em>I</em>','','Italic')+btn('underline','<u>U</u>','','Underline')+btn('photo',icon('Photo')+'Photo')+'</div><input hidden type=file accept="image/*" id=file><div id=body contenteditable=true role=textbox aria-label="Note"></div><div id=photos></div>'
 $('title').value=n.text;$('body').innerHTML=n.html
 $('title').oninput=e=>{n.text=e.target.value;save()}
 $('body').oninput=()=>{n.html=$('body').innerHTML;n.summary=$('body').innerText.trim().replace(/\s+/g,' ').slice(0,100);save()}
 $('body').onpaste=e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))}
 $('body').ondrop=e=>e.preventDefault()
 $('format').onmousedown=e=>e.preventDefault()
 photos()
 $('file').onchange=e=>{
 let file=e.target.files[0],owner=n;if(!file)return
 let reader=new FileReader()
 reader.onload=()=>{let img=new Image();img.onerror=()=>$('err').textContent='Unable to load this photo.'
 img.onload=()=>{owner.photos.push({id:uid(),src:reader.result});save();if(n===owner){photos();$('photos').lastChild.scrollIntoView()}}
 img.src=reader.result}
 reader.readAsDataURL(file)
 }
}
function photos(){$('photos').innerHTML=n.photos.map(x=>'<figure id="'+x.id+'"><img alt="Attached photo" src="'+esc(x.src)+'">'+btn('remove','Delete photo')+'</figure>').join('')}
function context(el){
 let l=s[s.tab].find(y=>y.id===el.closest('section')?.id)
 let t=l?.tasks?.find(y=>y.id===el.closest('.task')?.id)
 return {l,t,x:t||l||n}
}
v.onsubmit=e=>{
 e.preventDefault();let f=e.target,val=f.querySelector('input').value.trim();if(!val)return
 let {l,x}=context(f),focus
 if(f.dataset.kind==='add'){l.tasks.push({id:uid(),text:val,done:false});sorted(l);focus=l.id}
 else if(edit==='new'){focus=uid();s.Lists.unshift({id:focus,text:val,open:true,tasks:[]})}
 else x.text=val
 edit=null;refresh();if(focus)$('add'+focus).focus()
}
v.onclick=async e=>{
 let b=e.target.closest('button[data-a]');if(!b)return
 let a=b.dataset.a,{l,t,x}=context(b),old=menu
 if(a==='drag')return
 if(['bold','italic','underline'].includes(a)){$('body').focus();document.execCommand(a);return}
 if(a==='photo')return $('file').click()
 if(a==='remove'){trash(n.photos,n.photos.find(y=>y.id===b.closest('figure').id),n.id);photos();save();return}
 if(a==='copy'){
 let d=document.createElement('div');d.innerHTML=x.html||'';d.style.position='absolute';d.style.left='-9999px';document.body.append(d);let plain=d.innerText;d.remove()
 try{await navigator.clipboard.writeText([x.text,...(x.tasks?x.tasks.map(y=>(y.done?'☑ ':'☐ ')+y.text):[plain])].filter(Boolean).join('\n'));b.textContent='Copied';setTimeout(()=>b.textContent='Copy',1200)}catch{b.textContent='Copy failed'}return
 }
 menu=edit=null
 if(a==='Notes'||a==='Lists')s.tab=a
 if(a==='more'&&old!==x.id)menu=x.id
 if(a==='edit')edit=x.id
 if(a==='back')n=null
 if(a==='new'){
 if(s.tab==='Lists')edit='new'
 else{n={id:uid(),text:'',html:'',photos:[]};s.Notes.unshift(n)}
 }
 if(a==='open'){if(l.tasks)l.open=!l.open;else n=l}
 if(a==='check'){t.done=!t.done;sorted(l)}
 if(a==='delete'){trash(t?l.tasks:s[s.tab],x,t?l.id:null);n=null}
 refresh()
 if(n){window.scrollTo(0,0);if(a==='new')$('title').focus()}
}
function move(arr,x,y){let j=arr.indexOf(y);arr.splice(arr.indexOf(x),1);arr.splice(j,0,x)}
v.onpointerdown=e=>{
 let h=e.target.closest('.grip');if(!h)return
 e.preventDefault();h.setPointerCapture(e.pointerId)
 let {l,t,x}=context(h),arr=t?l.tasks:s[s.tab],el=$(x.id),start=e.clientY+scrollY,target,y=e.clientY,frame
 el.classList.add('drag')
 function tick(){
 if(y<60||y>innerHeight-60)scrollBy(0,y<60?-7:7)
 el.style.transform='translateY('+(y+scrollY-start)+'px)'
 target=x
 for(let z of arr){
 if(z===x||z.done!==x.done)continue
 let r=$(z.id).getBoundingClientRect()
 if(y>=r.top-4&&y<=r.bottom+4)target=z
 $(z.id).style.outline=target===z?'1px solid #efd18b':''
 }
 frame=requestAnimationFrame(tick)
 }
 tick();h.onpointermove=m=>y=m.clientY
 h.onpointerup=h.onpointercancel=m=>{cancelAnimationFrame(frame);if(m.type==='pointerup'&&target!==x)move(arr,x,target);refresh()}
}
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{$('err').textContent='Offline access unavailable.'})
v.onkeydown=e=>{if(e.target.id==='title'&&e.key==='Enter'){e.preventDefault();$('body').focus()}}
