import '@fontsource-variable/plus-jakarta-sans'
import {createIcons, Heart, ChevronDown, Search, Moon, Sun, Plus, Menu, Megaphone, ArrowRight, X, House, MessageCircle, CircleUserRound,ChevronRight,ChevronLeft,MapPin,Tag} from 'lucide'
const icons=()=>createIcons({icons:{Heart,ChevronDown,Search,Moon,Sun,Plus,Menu,Megaphone,ArrowRight,X,House,MessageCircle,CircleUserRound,ChevronRight,ChevronLeft,MapPin,Tag}})
const $=s=>document.querySelector(s), icon=n=>`<i data-lucide="${n}"></i>`
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const categories="Vehicles|Property|Phones|Women's|Services|Computers|Jobs|Men's|Beauty|Luxury|Food|Photography|Home Living|Accessories|Appliances|Car Services|Kids|Health|Sports|Audio|Tickets|Education|Hobbies|Lifestyle|Business|Toys|Agriculture".split('|')
const groups={Fashion:["Women's","Men's","Beauty","Accessories"],Electronics:['Computers','Phones','Audio','Photography','Appliances'],Vehicles:['Vehicles','Car Services','Accessories'],Property:['Property','Home Living']}
const demos=[
 ['Porsche 911 Carrera',0,42500000,'Colombo'],
 ['Modern villa with pool',1,285000,'Nugegoda'],
 ['Apple iPhone 12 Pro',2,125000,'Kandy'],
 ['Apple MacBook Pro 13-inch',5,235000,'Galle'],
 ['Three-seater fabric sofa',12,85000,'Negombo'],
 ['Canon DSLR with lens',11,98000,'Matara'],
 ['Harley Davidson motorcycle',0,3450000,'Colombo'],
 ['Classic wristwatch',9,24500,'Jaffna'],
 ['Wooden side table',12,18000,'Kandy'],
 ['Nike running shoes',7,15900,'Colombo'],
 ['Ford Mustang',0,32500000,'Galle'],
 ['Family house with garden',1,48000000,'Kotte'],
 ['Sports car for rent',0,35000,'Colombo'],
 ['BMW sedan',0,17500000,'Kurunegala'],
 ['Chevrolet Camaro',0,29800000,'Colombo']
].map(([title,c,price,city],i)=>({title,category:categories[c],price,city,id:-i-1,image:'/'+(32+i)+'.jpg',kind:[1,12].includes(i)?'For Rent':'For Sale'}))
let ads=[],user,messages=[],saved=JSON.parse(localStorage.saved||'[]'),pending,thread
const dialog=$('dialog'),results=$('#results')
const cats=arr=>arr.map(c=>`<button data-cat="${c}">${c}</button>`).join('')
$('.popular').innerHTML='<b>Popular:</b>'+cats(categories.slice(0,6))
$('#categories').innerHTML=[0,12,24].map(start=>'<div>'+categories.slice(start,start+12).map((c,j)=>`<button data-cat="${c}"><img src="/${j+start}.png" alt="">${c}</button>`).join('')+'</div>').join('')
$('#dots').innerHTML=[0,1,2].map(i=>`<button aria-label="Category page ${i+1}" data-page="${i}"></button>`).join('')
const dots=()=>document.querySelectorAll('#dots button').forEach((el,i)=>el.classList.toggle('active',i===Math.round($('#categories').scrollLeft/$('#categories').clientWidth)))
$('#categories').onscroll=dots
$('#notice').hidden=!!sessionStorage.dismiss
function theme(dark){
 document.documentElement.classList.toggle('dark',dark)
 $('.actions [data-go=theme]').innerHTML=icon(dark?'sun':'moon')
 localStorage.theme=dark?'dark':'light';icons()
}
theme(localStorage.theme==='dark')
async function refresh(){
 const data=await (await fetch('/api/state')).json()
 user=data.user;messages=data.messages
 ads=[...data.ads.map(a=>({...a,image:'/api/'+a.id})),...demos]
 $('.actions [data-go=account]').textContent=user?'My Account':'Login'
}
async function send(path,data={}){
 const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(!r.ok)throw Error((await r.json()).error)
 await refresh()
}
const money=a=>'Rs '+a.price.toLocaleString('en-US')
const saveBtn=a=>`<button class="save ${saved.includes(a.id)?'liked':''}" aria-label="Save ad" aria-pressed="${saved.includes(a.id)}" data-save="${a.id}">${icon('heart')}</button>`
const cards=list=>list.map(a=>`<article><button data-ad="${a.id}"><div class="photo"><img src="${a.image}" alt=""><span>${icon('tag')}${esc(a.kind)}</span></div><strong>${money(a)}</strong><b>${esc(a.title)}</b><small>${icon('map-pin')}${esc(a.city)} · ${esc(a.category)}</small></button>${saveBtn(a)}</article>`).join('')
function row(title,list){
 return `<section><div class="row"><h2>${title}</h2><button aria-label="Previous ads" data-slide="-1">${icon('chevron-left')}</button><button aria-label="Next ads" data-slide="1">${icon('chevron-right')}</button></div><div class="rail">${cards(list)}</div></section>`
}
function render(){
 const [mode,value='']=location.hash.slice(1).split('/')
 const q=decodeURIComponent(value),home=!mode
 $('#home').hidden=!home
 if(home){
 results.innerHTML=row('Fresh Ads on Puluwan.LK',ads)+row('Vehicles on Puluwan.LK',ads.filter(a=>a.category==='Vehicles'))+row('Explore Local Listings',ads.filter(a=>a.category!=='Vehicles'))+document.querySelector("template").innerHTML
 dots()
 }else{
 let list=ads,title='All Ads'
 if(mode==='cat'){title=q;list=ads.filter(a=>(groups[q]||[q]).includes(a.category))}
 if(mode==='search'){title='Results for “'+q+'”';list=ads.filter(a=>q.toLowerCase().split(/\s+/).every(word=>[a.title,a.city,a.description,a.category,a.kind].join(' ').toLowerCase().includes(word)))}
 if(mode==='saved'){title='Saved Ads';list=ads.filter(a=>saved.includes(a.id))}
 if(mode==='mine'){title='My Ads';list=ads.filter(a=>user&&a.uid===user.id)}
 results.innerHTML=`<button data-go="home" class="back">← Home</button><h2>${esc(title)} (${list.length})</h2><div class="filters">${$('.search').outerHTML}<select aria-label="Sort listings"><option>Newest first</option><option>Lowest price</option><option>Highest price</option></select></div><div class="grid">${cards(list)}</div>`+(list.length?'':'<p>No ads here yet.</p><button data-go="all" class="primary">Browse all ads</button>')
 $('#results input').value=mode==='search'?q:''
 $('#results select').onchange=e=>{$('.grid').innerHTML=cards([...list].sort((a,b)=>[0,a.price-b.price,b.price-a.price][e.target.selectedIndex]));icons()}
 }
 icons()
}
function go(path){
 dialog.close()
 if(location.hash.slice(1)===path)render()
 else location.hash=path
 window.scrollTo(0,0)
}
window.onhashchange=()=>{dialog.close();render();window.scrollTo(0,0)}
function popup(title,content){
 thread=null
 dialog.innerHTML=`<div class="row"><h2>${esc(title)}</h2><button aria-label="Close" data-go="close">${icon('x')}</button></div>${content}`
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;icons()
}
const input=(label,name,type='text',extra='')=>`<label>${label}<input name="${name}" type="${type}" required ${extra}></label>`
function auth(register=false){
 const title=register?'Create account':'Login'
 popup(title,`<form id="${register?'register':'login'}">${register?input('Name','name','text','maxlength="50"'):''}${input('Email','email','email')}${input('Password','password','password','minlength="8" placeholder="At least 8 characters"')}<button class="primary">${title}</button></form><button class="link" data-go="${register?'login':'register'}">${register?'Already registered? Login':'Create a free account'}</button>`)
}
function detail(a){
 popup(a.title,`<img class="detail" src="${a.image}" alt=""><h2>${money(a)}</h2><p>${esc(a.kind)} · ${esc(a.city)} · ${esc(a.category)}</p><p class="desc">${esc(a.description||'Sample listing for preview. This item is not available for purchase.')}</p><div class="detailActions">${a.uid?(a.uid===user?.id?'Your ad':`<button class="primary" data-chat="${a.id}" data-to="${a.uid}">Message ${esc(a.name)}</button>`):'Sample ad'}${saveBtn(a)}</div>`)
}
function inbox(){
 let seen=new Set(),html=''
 for(const m of [...messages].reverse()){
 const to=m.sender===user.id?m.recipient:m.sender,key=m.ad+'-'+to
 if(seen.has(key))continue
 seen.add(key)
 html+=`<button class="conversation" data-chat="${m.ad}" data-to="${to}">${esc(m.name)} · ${esc(ads.find(a=>a.id===m.ad).title)}<small>${esc(m.body)}</small></button>`
 }
 popup('Inbox & Chat',html||'<p>No conversations yet. Message a seller from their ad to get started.</p>')
}
function chat(ad,to){
 if(!user){pending=()=>chat(ad,to);return auth()}
 popup(ads.find(a=>a.id===ad).title,'<button class="link" data-go="chat">← Inbox</button><div id="messages"></div><form id="message">'+input('Message','body','text','maxlength="1000"')+'<button class="primary">Send</button></form>')
 thread={ad,to};showMessages()
}
function showMessages(){
 const el=$('#messages')
 const html=messages.filter(m=>m.ad===thread.ad&&[m.sender,m.recipient].includes(thread.to)).map(m=>`<p><b>${m.sender===user.id?'You':esc(m.name)}</b> ${esc(m.body)}</p>`).join('')
 if(el.innerHTML!==html){el.innerHTML=html;el.scrollTop=el.scrollHeight}
}
setInterval(async()=>{if(dialog.open&&thread){await refresh();if(thread&&user)showMessages()}},5000)
function action(key){
 if(['post','chat','account'].includes(key)&&!user){pending=key==='account'?null:()=>action(key);return auth()}
 switch(key){
 case 'home':return go('')
 case 'close':return dialog.close()
 case 'theme':return theme(localStorage.theme!=='dark')
 case 'dismiss':sessionStorage.dismiss='1';$('#notice').hidden=true;return
 case 'search':popup('Search Puluwan.LK',$('.search').outerHTML);return $('dialog input').focus()
 case 'login':return auth()
 case 'register':return auth(true)
 case 'account':return popup(user.name,'<div class="choices"><button data-go="mine">My Ads</button><button data-go="saved">Saved Ads</button><button data-go="chat">Inbox & Chat</button><button data-go="logout">Logout</button></div>')
 case 'logout':return send('logout').then(()=>go(''))
 case 'menu':return popup('Puluwan.LK','<div class="choices"><button data-go="all">All Ads</button><button data-go="saved">Saved Ads</button>'+cats(categories)+'</div>')
 case 'chat':return inbox()
 case 'safety':return popup('Safety Tips','<p>Meet in a public place and inspect the item before paying. Keep passwords and verification codes private.</p>')
 case 'post':return popup('Post a free ad',`<form id="post">${input('Ad title','title','text','maxlength="100"')}<label>Category<select name="category">${categories.map(c=>'<option>'+c+'</option>').join('')}</select></label><label>Ad type<select name="kind"><option>For Sale</option><option>For Rent</option><option>Wanted</option><option>Service</option></select></label>${input('Price (Rs)','price','number','min="0"')}${input('Town or city','city')}<label>Description<textarea required name="description" maxlength="1500"></textarea></label>${input('Photo','image','file','accept="image/*"')}<button class="primary">Publish Ad</button></form>`)
 default:go(key)
 }
}
document.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if(d.go)action(d.go)
 if(d.cat)go('cat/'+encodeURIComponent(d.cat))
 if(d.menu)popup(d.menu,'<div class="choices">'+cats(groups[d.menu])+'</div>')
 if(d.ad)detail(ads.find(a=>a.id===+d.ad))
 if(d.chat)chat(+d.chat,+d.to)
 if(d.page)$('#categories').scrollTo({left:+d.page*$('#categories').clientWidth,behavior:'smooth'})
 if(d.slide){
 const rail=b.parentElement.nextElementSibling
 rail.scrollBy({left:+d.slide*rail.clientWidth,behavior:'smooth'})
 }
 if(d.save){
 const id=+d.save
 saved=saved.includes(id)?saved.filter(n=>n!==id):[...saved,id]
 localStorage.saved=JSON.stringify(saved)
 document.querySelectorAll('[data-save="'+id+'"]').forEach(el=>{el.classList.toggle('liked',saved.includes(id));el.setAttribute('aria-pressed',saved.includes(id))})
 if(location.hash==='#saved')render()
 }
}
document.onsubmit=async e=>{
 e.preventDefault()
 const f=e.target
 if(f.matches('.search')){
 const q=f.querySelector('input').value.trim()
 return go(q?'search/'+encodeURIComponent(q):'all')
 }
 const data=Object.fromEntries(new FormData(f))
 const btn=f.querySelector('button')
 btn.disabled=true;f.querySelector('output')?.remove()
 try{
 if(f.id==='post'){
 const img=await createImageBitmap(data.image),canvas=document.createElement('canvas'),ratio=Math.min(1,1200/Math.max(img.width,img.height))
 canvas.width=img.width*ratio;canvas.height=img.height*ratio
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
 data.image=canvas.toDataURL('image/jpeg',.8).split(',')[1]
 }
 if(f.id==='message')Object.assign(data,thread)
 await send(f.id,data)
 if(f.id==='message'){f.reset();showMessages();return}
 dialog.close()
 if(f.id==='post')return go('mine')
 const next=pending;pending=null;render();next?.()
 }catch(err){f.insertAdjacentHTML('beforeend','<output>'+esc(err.message)+'</output>')}
 finally{btn.disabled=false}
}
dialog.oncancel=()=>{pending=null}
refresh().catch(()=>{ads=demos}).finally(render)

