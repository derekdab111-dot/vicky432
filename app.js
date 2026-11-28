(function(){
"use strict";
var O=window.OUTFITS||[],BY={},CARDS={};
O.forEach(function(o){BY[o.n]=o});
function $(s,r){return(r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

/* ---------- storage (falls back to memory if the browser blocks it) ---------- */
var mem={};
var store={
 get:function(k,d){try{var v=localStorage.getItem(k);if(v!==null)return JSON.parse(v)}catch(e){}return k in mem?mem[k]:d},
 set:function(k,v){mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
};

/* ---------- helpers ---------- */
function toast(m){var t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(toast.h);toast.h=setTimeout(function(){t.classList.remove("on")},1600)}
function copy(t,msg){
 function fb(){try{var a=document.createElement("textarea");a.value=t;a.style.cssText="position:fixed;opacity:0";document.body.appendChild(a);a.select();document.execCommand("copy");document.body.removeChild(a);toast(msg||"Copied")}catch(e){toast("Copy failed")}}
 try{navigator.clipboard.writeText(t).then(function(){toast(msg||"Copied")},fb)}catch(e){fb()}}
function val(o){var m=/\$(\d[\d,]*)\s*[–-]\s*\$?(\d[\d,]*)/.exec(String(o.value||""))||[];var lo=+String(m[1]||0).replace(/,/g,""),hi=+String(m[2]||lo).replace(/,/g,"");return{lo:lo,hi:hi,mid:(lo+hi)/2}}
O.forEach(function(o){o._v=val(o);o.covers=o.covers||[];o.songs=o.songs||[]});
function money(n){return n.toLocaleString("en-US",{style:"currency",currency:"USD",minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})}
function m2(n){return n.toLocaleString("en-US",{style:"currency",currency:"USD"})}
function r2(n){return Math.round(n*100)/100}
function today(){var d=new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
var MN=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function mLabel(k){var p=k.split("-");return MN[+p[1]-1]+" "+p[0]}
function sgText(s){return s[1]?s[0]+" – "+s[1]:s[0]}
var ST={f:["✓","Full name shown on screen","s-f"],v:["✓","Full name found with a web search","s-f"],k:["≈","Completed from the visible text (not searched)","s-k"],"?":["?","Still cut off or not found","s-q"]};
function badge(s){var b=ST[s[2]]||ST["?"];return '<b class="bd '+b[2]+'" title="'+esc(b[1])+'">'+b[0]+"</b>"}
function link(n){return location.href.split("#")[0]+"#o"+n}

/* ---------- state ---------- */
var st={q:"",sort:store.get("vj_sort","new"),month:"",f:{},c:[],u:[],vibe:""};
var FAV=store.get("vj_fav",[]);
var BK=store.get("vj_bank",null)||{};
if(!Array.isArray(BK.tx))BK.tx=[];if(!BK.goal)BK.goal={name:"",amt:0};
function saveBK(){store.set("vj_bank",BK)}
function bal(){return r2(BK.tx.reduce(function(a,t){return a+(t.type==="dep"?t.amt:-t.amt)},0))}
function owned(n){return BK.tx.find(function(t){return t.fit===n})}

/* ---------- fit text ---------- */
function fitText(o){
 var l=["Outfit "+o.n+" — "+o.date+" ("+o.day+")"];
 if(o.cap)l.push("caption: "+o.cap);
 l.push("top: "+o.top,"bottoms: "+o.bottoms,"shoes: "+o.shoes,"socks: "+o.socks);
 if(o.bra)l.push("bra: "+o.bra);
 if(o.panties)l.push("panties: "+o.panties);
 if(o.acc&&o.acc!=="None visible")l.push("extras: "+o.acc);
 l.push("est. value: "+o.value,"vibe: "+o.vibe,"weather: "+o.weather);
 if(o.songs.length)l.push("songs: "+o.songs.map(sgText).join("; "));
 if(o.covers.length)l.push("cover art: "+o.covers.join("; "));
 return l.join("\n")}

/* ---------- cards ---------- */
var grid=$("#grid");
function price(o){return Math.round(o._v.mid)}
function card(o){
 var e=document.createElement("article");e.className="card";e.id="o"+o.n;
 var sTxt=o.songs.map(sgText).concat(o.covers).join(" · ");
 e.dataset.q=[o.top,o.bottoms,o.shoes,o.socks,o.bra||"",o.panties||"",o.vibe,o.weather,o.day,o.date,o.acc,o.cap,sTxt,"outfit "+o.n].join(" ").toLowerCase();
 var rows=[["top",o.top],["bottoms",o.bottoms],["shoes",o.shoes,o.sug],["socks",o.socks,o.ssug],["vibe",o.vibe],["weather",o.weather],["day",o.day]];
 if(o.bra)rows.splice(4,0,["bra",o.bra,o.bsug]);
 if(o.panties)rows.splice(o.bra?5:4,0,["panties",o.panties,o.psug]);
 if(o.acc&&o.acc!=="None visible")rows.push(["extras",o.acc]);
 if(sTxt)rows.push(["sound",o.songs.map(sgText).concat(o.covers.map(function(c){return c+" (cover art)"})).join(" · ")]);
 var imgs=o.imgs||[];
 var th=imgs.length>1?'<div class="ths">'+imgs.map(function(p,i){return '<img src="'+p+'" data-i="'+i+'" class="'+(i?"":"on")+'" alt="Outfit '+o.n+' photo '+(i+1)+'" loading="lazy">'}).join("")+"</div>":"";
 var rep=o.rep&&o.rep.length?'<div class="rep">Same fit again:'+o.rep.map(function(n){return '<a data-go="'+n+'">Outfit '+n+"</a>"}).join("")+"</div>":"";
 e.innerHTML='<div class="fit">'+(imgs.length?'<img class="m" data-i="0" tabindex="0" src="'+imgs[0]+'" alt="Outfit '+o.n+' — '+esc(o.vibe||'')+'" loading="lazy" decoding="async">':'<div class="m noimg">No photo</div>')+'<button class="ov lnk" title="Copy link to this fit" aria-label="Copy link">🔗</button><button class="ov star" title="Favorite" aria-label="Favorite">☆</button></div>'+th+
 '<div class="in"><div class="top"><b>Outfit '+o.n+'</b><span>'+esc(o.date)+' · '+esc(o.day)+'</span></div><div class="cap">'+(o.cap?esc(o.cap):"no caption")+'</div><dl>'+
 rows.map(function(r){return "<dt>"+r[0]+":</dt><dd"+(r[2]?' class="sug"':"")+">"+esc(r[1])+"</dd>"}).join("")+
 '</dl>'+rep+'<div class="row"><span class="val" title="Tap to copy">est. value '+esc(o.value)+'</span><div class="btns"><button class="cp buy"></button><button class="cp copyfit">Copy fit</button></div></div></div>';
 return e}
O.forEach(function(o){CARDS[o.n]=card(o)});
function paintCard(o){
 var c=CARDS[o.n],s=c.querySelector(".star"),on=FAV.indexOf(o.n)>-1;
 s.textContent=on?"★":"☆";s.classList.toggle("on",on);
 var b=c.querySelector(".buy"),t=owned(o.n);
 b.classList.toggle("owned",!!t);b.textContent=t?"Owned ✓":"Buy "+money(price(o))}

/* ---------- filters / sort ---------- */
var SORTS={
 new:function(a,b){return a.iso<b.iso?1:a.iso>b.iso?-1:b.n-a.n},
 old:function(a,b){return a.iso<b.iso?-1:a.iso>b.iso?1:a.n-b.n},
 num:function(a,b){return a.n-b.n},
 hi:function(a,b){return b._v.mid-a._v.mid||b.n-a.n},
 lo:function(a,b){return a._v.mid-b._v.mid||a.n-b.n}
};
var COLORS=["black","white","red","pink","blue","navy","gray","cream","brown","burgundy","green","teal","maroon","taupe"];
function hasColor(o,c){return(o.top+" "+o.bottoms+" "+(o.bra||"")+" "+(o.panties||"")+" "+o.socks+" "+o.shoes).toLowerCase().replace(/grey/g,"gray").indexOf(c)>-1}
function hasUnd(o,u){
 var t=((o.bra||"")+" "+(o.panties||"")).toLowerCase();
 if(u==="thong")return t.indexOf("thong")>-1;
 if(u==="lace")return t.indexOf("lace")>-1;
 if(u==="cotton")return t.indexOf("cotton")>-1;
 return true}
function match(o,c){
 if(st.vibe&&(o.vibe||"").toLowerCase().indexOf(st.vibe)<0)return false;
 if(st.u.length&&!st.u.every(function(u){return hasUnd(o,u)}))return false;
 if(st.month&&o.iso.slice(0,7)!==st.month)return false;
 if(st.f.fav&&FAV.indexOf(o.n)<0)return false;
 if(st.f.rep&&!(o.rep&&o.rep.length))return false;
 if(st.f.song&&!(o.songs.length||o.covers.length))return false;
 for(var i=0;i<st.c.length;i++)if(!hasColor(o,st.c[i]))return false;
 var w=st.q.toLowerCase().trim().split(/\s+/).filter(Boolean);
 for(var j=0;j<w.length;j++)if(c.dataset.q.indexOf(w[j])<0)return false;
 return true}
function apply(){
 var shown=0;
 O.slice().sort(SORTS[st.sort]||SORTS.new).forEach(function(o){var c=CARDS[o.n];grid.appendChild(c);var ok=match(o,c);c.hidden=!ok;if(ok)shown++});
 $("#shown").textContent="Showing "+shown+" of "+O.length;
 $("#empty").hidden=shown>0}
function shownFits(){return $$(".card",grid).filter(function(c){return!c.hidden}).map(function(c){return BY[+c.id.slice(1)]})}

/* chips + month select */
(function(){
 var h='<button data-f="fav">⭐ Favorites</button><button data-f="rep">🔁 Worn again</button><button data-f="song">🎵 Has a song</button>';
 [["thong","👙 Thong"],["lace","💕 Lace"],["cotton","🤍 Cotton"]].forEach(function(p){var n=O.filter(function(o){return hasUnd(o,p[0])}).length;if(n)h+='<button data-u="'+p[0]+'">'+p[1]+" · "+n+"</button>"});
 [["lounge","🛋️ Lounge"],["date night","💕 Date night"],["cozy","🧸 Cozy"],["casual","👟 Casual"],["going out","🌃 Going out"],["dance","💃 Dance"],["cooking","🍳 Cooking"]].forEach(function(p){var n=O.filter(function(o){return (o.vibe||"").toLowerCase().indexOf(p[0])>-1}).length;if(n)h+='<button data-v="'+p[0]+'">'+p[1]+" · "+n+"</button>"});
 COLORS.forEach(function(c){var n=O.filter(function(o){return hasColor(o,c)}).length;if(n)h+='<button data-c="'+c+'">'+c+" · "+n+"</button>"});
 $("#chips").innerHTML=h;
 var ms={};O.forEach(function(o){var k=o.iso.slice(0,7);ms[k]=(ms[k]||0)+1});
 $("#month").innerHTML='<option value="">All months</option>'+Object.keys(ms).sort().reverse().map(function(k){return '<option value="'+k+'">'+mLabel(k)+" ("+ms[k]+")</option>"}).join("");
 $("#sort").value=st.sort;
})();
$("#chips").addEventListener("click",function(ev){
 var b=ev.target.closest("button");if(!b)return;
 if(b.dataset.f){st.f[b.dataset.f]=!st.f[b.dataset.f];b.classList.toggle("on",st.f[b.dataset.f])}
 else if(b.dataset.u){var j=st.u.indexOf(b.dataset.u);if(j<0)st.u.push(b.dataset.u);else st.u.splice(j,1);b.classList.toggle("on",j<0)}
 else if(b.dataset.v){var was=st.vibe===b.dataset.v;$$("#chips button[data-v]").forEach(function(x){x.classList.remove("on")});st.vibe=was?"":b.dataset.v;if(!was)b.classList.add("on")}
 else{var i=st.c.indexOf(b.dataset.c);if(i<0)st.c.push(b.dataset.c);else st.c.splice(i,1);b.classList.toggle("on",i<0)}
 apply()});
$("#q").oninput=function(){st.q=this.value;apply()};
$("#sort").onchange=function(){st.sort=this.value;store.set("vj_sort",st.sort);apply()};
$("#month").onchange=function(){st.month=this.value;apply()};
function clearFilters(){st.q="";st.month="";st.f={};st.c=[];st.u=[];st.vibe="";$("#q").value="";$("#month").value="";$$("#chips button").forEach(function(b){b.classList.remove("on")});apply()}
$("#clr").onclick=clearFilters;
$("#all").onclick=function(){var s=shownFits();copy(s.map(fitText).join("\n\n"),"Copied "+s.length+" fits")};
$("#favcp").onclick=function(){var s=O.filter(function(o){return FAV.indexOf(o.n)>-1}).sort(SORTS.num);if(!s.length)return toast("No favorites yet: tap ☆ on a fit");copy(s.map(fitText).join("\n\n"),"Copied "+s.length+" favorites")};
$("#rand").onclick=function(){var s=shownFits();if(!s.length)return;goTo(s[Math.floor(Math.random()*s.length)].n)};
function download(name,text,type){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:type||"application/json"}));a.download=name;a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},1000)}
var expBtn=$("#exp");if(expBtn)expBtn.onclick=function(){download("outfits.json",JSON.stringify(O,null,1),"application/json");toast("Downloaded outfits.json ("+O.length+" fits)")};
var uwBtn=$("#uw");if(uwBtn)uwBtn.onclick=function(){var s=shownFits();if(!s.length)return toast("No fits shown");copy(s.map(function(o){return "Outfit "+o.n+": bra: "+(o.bra||"—")+"; panties: "+(o.panties||"—")}).join("\n"),"Copied underwear for "+s.length+" fits")};

function renderStats(){
 var el=$("#stats");if(!el)return;
 var mid=O.reduce(function(a,o){return a+o._v.mid},0);
 var th=O.filter(function(o){return (o.panties||"").indexOf("thong")>-1}).length;
 var la=O.filter(function(o){return ((o.bra||"")+" "+(o.panties||"")).indexOf("lace")>-1}).length;
 el.innerHTML="<span>💰 Wardrobe <b>"+money(Math.round(mid))+"</b></span><span>📊 Avg <b>"+money(Math.round(mid/O.length))+"</b> / fit</span><span>👙 <b>"+th+"</b> thongs</span><span>💕 <b>"+la+"</b> lace</span><span>⭐ <b>"+FAV.length+"</b> favorites</span>"}
renderStats();
/* ---------- navigate ---------- */
function goTo(n){
 tab("o");var c=CARDS[n];if(!c)return;
 if(c.hidden){clearFilters()}
 requestAnimationFrame(function(){c.scrollIntoView({behavior:"smooth",block:"center"})});
 c.classList.add("flash");setTimeout(function(){c.classList.remove("flash")},1800);
 try{history.replaceState(null,"","#o"+n)}catch(e){}}
function hashGo(){var m=/^#o(\d+)$/.exec(location.hash);if(m&&CARDS[+m[1]]){goTo(+m[1])}}
window.addEventListener("hashchange",hashGo);

/* ---------- favorites / buy ---------- */
function toggleFav(n){var i=FAV.indexOf(n);if(i<0)FAV.push(n);else FAV.splice(i,1);store.set("vj_fav",FAV);paintCard(BY[n]);renderStats();toast(i<0?"Added to favorites":"Removed from favorites");if(st.f.fav)apply()}
function buyFit(o){
 var t=owned(o.n);
 if(t){if(confirm("Return Outfit "+o.n+" for a "+m2(t.amt)+" refund?")){BK.tx=BK.tx.filter(function(x){return x!==t});saveBK();paintCard(o);renderBank();toast("Refunded "+m2(t.amt))}return}
 var p=price(o);
 if(bal()<p)return toast("Not enough in the bank ("+m2(bal())+" — needs "+m2(p)+")");
 if(!confirm("Buy Outfit "+o.n+" for "+m2(p)+"?"))return;
 BK.tx.push({id:Date.now()+Math.random(),date:today(),type:"wd",amt:p,cat:"Outfit",note:"Outfit "+o.n+" · "+o.top.slice(0,40),fit:o.n});
 saveBK();paintCard(o);renderBank();toast("Bought Outfit "+o.n+" for "+m2(p))}

/* ---------- lightbox ---------- */
var lb={list:[],k:0};
function lbShow(){if(!lb.list.length)return;var e=lb.list[lb.k];if(!e||!e[0].imgs||!e[0].imgs[e[1]])return;$("#lb img").src=e[0].imgs[e[1]];$("#lbc").textContent="Outfit "+e[0].n+" · photo "+(e[1]+1)+"/"+e[0].imgs.length+"   ("+(lb.k+1)+" of "+lb.list.length+")"}
function openLB(o,i){
 lb.list=[];lb.k=0;
 shownFits().forEach(function(x){(x.imgs||[]).forEach(function(p,j){if(x===o&&j===i)lb.k=lb.list.length;lb.list.push([x,j])})});
 if(!lb.list.length)return;
 lbShow();$("#lb").hidden=false}
function stepLB(d){if(!lb.list.length)return;lb.k=(lb.k+d+lb.list.length)%lb.list.length;lbShow()}
$("#lb").addEventListener("click",function(ev){var t=ev.target;if(t.matches(".pv"))stepLB(-1);else if(t.matches(".nx"))stepLB(1);else if(t.matches(".x")||t.id==="lb")this.hidden=true;else if(t.matches("#lb img"))stepLB(1)});
(function(){var x0=null;var l=$("#lb");
 l.addEventListener("touchstart",function(e){x0=e.touches[0].clientX},{passive:true});
 l.addEventListener("touchend",function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>50){stepLB(dx<0?1:-1);e.preventDefault()}})})();
document.addEventListener("keydown",function(e){
 if(!$("#lb").hidden){if(e.key==="Escape")$("#lb").hidden=true;else if(e.key==="ArrowLeft")stepLB(-1);else if(e.key==="ArrowRight")stepLB(1);return}
 var tg=(e.target.tagName||"").toLowerCase();
 if(e.key==="Escape"&&$("#q").value){$("#q").value="";st.q="";apply();return}
 if(e.key==="/"&&tg!=="input"&&tg!=="textarea"&&tg!=="select"){e.preventDefault();tab("o");$("#q").focus()}});

grid.addEventListener("keydown",function(ev){if(ev.key!=="Enter"&&ev.key!==" ")return;var t=ev.target;if(!t.matches||!t.matches("img.m"))return;ev.preventDefault();var c=t.closest(".card");if(!c)return;openLB(BY[+c.id.slice(1)],+t.dataset.i||0)});
grid.addEventListener("click",function(ev){
 var t=ev.target,c=t.closest(".card");if(!c)return;var o=BY[+c.id.slice(1)];
 if(t.matches("img.m"))openLB(o,+t.dataset.i||0);
 else if(t.matches(".ths img")){var m=c.querySelector("img.m");if(!m||!o.imgs)return;m.src=o.imgs[+t.dataset.i];m.dataset.i=t.dataset.i;$$(".ths img",c).forEach(function(x){x.classList.toggle("on",x===t)})}
 else if(t.matches(".copyfit"))copy(fitText(o));
 else if(t.matches(".star"))toggleFav(o.n);
 else if(t.matches(".lnk"))copy(link(o.n),"Link copied");
 else if(t.matches(".buy"))buyFit(o);
 else if(t.dataset.go)goTo(+t.dataset.go);
 else if(t.matches("dd"))copy(t.textContent);
 else if(t.matches(".val"))copy(t.textContent.replace("est. value ",""))});

/* ---------- songs ---------- */
var SG={},CV=[];
O.forEach(function(o){o.songs.forEach(function(s){var k=s[0]+"|"+s[1];(SG[k]=SG[k]||{s:s,n:[]}).n.push(o.n)});o.covers.forEach(function(c){CV.push([c,o.n])})});
var sgKeys=Object.keys(SG);
var sst={q:"",sort:"new"};
function ref(n){return n.map(function(x){return '<a data-go="'+x+'">Outfit '+x+"</a>"}).join("")}
function ext(q){var e=encodeURIComponent(q);return '<a class="ext" target="_blank" rel="noopener" href="https://open.spotify.com/search/'+e+'">Spotify</a><a class="ext" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query='+e+'">YouTube</a>'}
function latest(k){var v=SG[k].n.map(function(n){return BY[n]&&BY[n].iso}).filter(Boolean).sort();return v.length?v.pop():""}
function renderSongs(){
 var q=sst.q.toLowerCase().trim();
 var ks=sgKeys.filter(function(k){return!q||sgText(SG[k].s).toLowerCase().indexOf(q)>-1});
 ks.sort(function(a,b){
  if(sst.sort==="az")return SG[a].s[0].toLowerCase()<SG[b].s[0].toLowerCase()?-1:1;
  if(sst.sort==="most")return SG[b].n.length-SG[a].n.length||(latest(a)<latest(b)?1:-1);
  return latest(a)<latest(b)?1:latest(a)>latest(b)?-1:0});
 $("#songs").innerHTML=ks.map(function(k){var s=SG[k].s;
  return '<li data-c="'+esc(sgText(s))+'"><span><b>'+esc(s[0])+"</b>"+badge(s)+(s[1]?"<small>"+esc(s[1])+"</small>":"")+'</span><span class="rf">'+ref(SG[k].n)+ext(sgText(s).replace(/\s*\(cut off\)|…/g,""))+"</span></li>"}).join("")||'<li class="none">No songs match.</li>';
 var cs=CV.filter(function(c){return!q||c[0].toLowerCase().indexOf(q)>-1});
 $("#cover").innerHTML=cs.map(function(c){return '<li data-c="'+esc(c[0])+'"><span><b>'+esc(c[0])+'</b></span><span class="rf">'+ref([c[1]])+ext(c[0].replace(/\s*\(.*?\)/g,""))+"</span></li>"}).join("")}
$("#sq").oninput=function(){sst.q=this.value;renderSongs()};
$("#ssort").onchange=function(){sst.sort=this.value;renderSongs()};
$("#cs").onclick=function(){copy(sgKeys.map(function(k){return sgText(SG[k].s)}).join("\n"),"Copied "+sgKeys.length+" songs")};
$("#s").addEventListener("click",function(ev){var t=ev.target;
 if(t.closest("a.ext"))return;
 if(t.dataset.go){ev.stopPropagation();goTo(+t.dataset.go)}
 else{var li=t.closest("li");if(li&&li.dataset.c)copy(li.dataset.c)}});

/* ---------- bank ---------- */
var CATS={dep:["Allowance","Gift","Job","Refund","Other"],wd:["Clothes","Shoes","Accessories","Food","Other"]};
function fillCats(){$("#bcat").innerHTML=CATS[$("#btype").value].map(function(c){return "<option>"+c+"</option>"}).join("")}
function addTx(type,amt,cat,note,date){
 amt=r2(+amt);if(!(amt>0)){toast("Enter an amount above $0");return false}
 if(amt>1e9)return toast("That’s a lot. Try a smaller number"),false;
 if(type==="wd"&&amt>bal())return toast("Not enough in the bank ("+m2(bal())+")"),false;
 BK.tx.push({id:Date.now()+Math.random(),date:date||today(),type:type,amt:amt,cat:cat,note:note||""});
 saveBK();renderBank();return true}
function renderBank(){
 var b=bal(),inn=0,out=0;BK.tx.forEach(function(t){if(t.type==="dep")inn+=t.amt;else out+=t.amt});
 $("#bbal").textContent=m2(b);$("#bbal").style.color=b<0?"var(--bad)":"";
 $("#bsum").textContent=BK.tx.length?"In "+m2(r2(inn))+" · Out "+m2(r2(out))+" · "+BK.tx.length+" transaction"+(BK.tx.length>1?"s":""):"No transactions yet. Add a deposit to get started.";
 /* goal */
 var g=BK.goal,gh="";
 if(document.activeElement!==$("#gname"))$("#gname").value=g.name||"";
 if(document.activeElement!==$("#gamt"))$("#gamt").value=g.amt||"";
 if(g.amt>0){var p=Math.max(0,Math.min(100,b/g.amt*100));gh='<div class="prog"><i style="width:'+p+'%"></i></div><small class="note">'+esc(g.name||"Goal")+": "+m2(Math.max(b,0))+" of "+m2(g.amt)+" ("+Math.floor(p)+"%)"+(b>=g.amt?" — goal reached! 🎉":" · "+m2(g.amt-b)+" to go")+"</small>"}
 $("#bgoal").innerHTML=gh;
 /* wardrobe */
 var lo=0,hi=0,mid=0,mo={};O.forEach(function(o){lo+=o._v.lo;hi+=o._v.hi;mid+=o._v.mid;var k=o.iso.slice(0,7);mo[k]=(mo[k]||0)+o._v.mid});
 var asc=O.slice().sort(SORTS.lo),cheap=asc[0],top=asc[asc.length-1];
 var spent=0,own=0;BK.tx.forEach(function(t){if(t.fit){spent+=t.amt;own++}});
 var rem=b,cnt=0;asc.forEach(function(o){if(owned(o.n))return;if(rem>=price(o)){rem-=price(o);cnt++}});
 var mk=Object.keys(mo).sort(),mx=mk.length?Math.max.apply(null,mk.map(function(k){return mo[k]})):1;
 $("#bwar").innerHTML='<div class="stats">'+
  '<div class="stat"><span>Total (midpoint)</span><b>'+money(mid)+'</b><small class="note">'+money(lo)+" – "+money(hi)+"</small></div>"+
  '<div class="stat"><span>Average fit</span><b>'+money(Math.round(mid/O.length))+'</b><small class="note">'+O.length+" fits</small></div>"+
  '<div class="stat"><span>Priciest fit</span><b>'+esc(top.value)+'</b><a data-go="'+top.n+'">Outfit '+top.n+"</a></div>"+
  '<div class="stat"><span>Cheapest fit</span><b>'+esc(cheap.value)+'</b><a data-go="'+cheap.n+'">Outfit '+cheap.n+"</a></div>"+
  '<div class="stat"><span>Bought so far</span><b>'+own+' fit'+(own===1?"":"s")+'</b><small class="note">'+m2(r2(spent))+" spent</small></div>"+
  '<div class="stat"><span>Balance covers</span><b>'+cnt+' more fit'+(cnt===1?"":"s")+'</b><small class="note">cheapest first</small></div>'+
  '<div class="stat"><span>Underwear</span><b>'+O.filter(function(o){return (o.panties||"").indexOf("thong")>-1}).length+' thongs</b><small class="note">'+O.filter(function(o){return ((o.bra||"")+" "+(o.panties||"")).indexOf("lace")>-1}).length+' lace · '+O.filter(function(o){return ((o.bra||"")+" "+(o.panties||"")).indexOf("cotton")>-1}).length+' cotton</small></div></div>'+
  mk.map(function(k){return '<div class="mrow"><span>'+mLabel(k)+'</span><i style="width:'+Math.max(2,mo[k]/mx*100)+'%"></i><span>'+money(Math.round(mo[k]))+"</span></div>"}).join("");
 /* ledger with running balance */
 var run=0,asc2=BK.tx.map(function(t,i){return{t:t,i:i}}).sort(function(a,b){return a.t.date<b.t.date?-1:a.t.date>b.t.date?1:a.i-b.i});
 asc2.forEach(function(x){run=r2(run+(x.t.type==="dep"?x.t.amt:-x.t.amt));x.run=run});
 $("#bledger").innerHTML=asc2.length?asc2.reverse().map(function(x){var t=x.t;
  return '<li><span><b>'+esc(t.cat||"")+"</b>"+(t.note?" · "+esc(t.note):"")+'</span><span class="amt '+t.type+'">'+(t.type==="dep"?"+":"−")+m2(t.amt)+'</span><button class="rm" data-del="'+t.id+'" title="Delete" aria-label="Delete">✕</button><small>'+esc(t.date)+" · balance "+m2(x.run)+"</small></li>"}).join(""):'<li class="none">Nothing here yet.</li>';
 O.forEach(paintCard)}
$("#btype").onchange=fillCats;
$("#badd").onclick=function(){if(addTx($("#btype").value,$("#bamt").value,$("#bcat").value,$("#bnote").value.trim(),$("#bdate").value)){$("#bamt").value="";$("#bnote").value="";toast("Added")}};
$("#bamt").addEventListener("keydown",function(e){if(e.key==="Enter")$("#badd").click()});
$(".qd").addEventListener("click",function(e){var a=e.target.dataset.a;if(a&&addTx("dep",a,"Other","Quick deposit"))toast("+"+m2(+a))});
$("#gset").onclick=function(){BK.goal={name:$("#gname").value.trim(),amt:Math.max(0,r2(+$("#gamt").value||0))};saveBK();renderBank();toast(BK.goal.amt?"Goal saved":"Goal cleared")};
$("#bledger").addEventListener("click",function(e){var id=e.target.dataset.del;if(!id)return;
 var t=BK.tx.filter(function(x){return String(x.id)===id})[0];if(!t||!confirm("Delete this transaction?"))return;
 BK.tx=BK.tx.filter(function(x){return x!==t});saveBK();renderBank()});
$("#bwar").addEventListener("click",function(e){if(e.target.dataset.go)goTo(+e.target.dataset.go)});
$("#bcopy").onclick=function(){copy(BK.tx.slice().sort(function(a,b){return a.date<b.date?-1:1}).map(function(t){return t.date+"  "+(t.type==="dep"?"+":"-")+m2(t.amt)+"  "+t.cat+(t.note?" · "+t.note:"")}).join("\n")+"\nBalance: "+m2(bal()),"Ledger copied")};
$("#bexp").onclick=function(){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(BK,null,1)],{type:"application/json"}));a.download="victoria-bank-"+today()+".json";document.body.appendChild(a);a.click();document.body.removeChild(a);toast("Exported")};
$("#bimp").onclick=function(){$("#bfile").click()};
$("#bfile").onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();
 r.onload=function(){try{var d=JSON.parse(r.result);if(!d||!Array.isArray(d.tx))throw 0;
  BK={tx:d.tx.filter(function(t){return t&&(t.type==="dep"||t.type==="wd")&&+t.amt>0}).map(function(t){return{id:t.id||Date.now()+Math.random(),date:String(t.date||today()),type:t.type,amt:r2(+t.amt),cat:String(t.cat||"Other"),note:String(t.note||""),fit:t.fit?+t.fit:undefined}}),goal:{name:String((d.goal||{}).name||""),amt:+((d.goal||{}).amt)||0}};
  saveBK();renderBank();toast("Imported "+BK.tx.length+" transactions")}catch(e){toast("That file isn’t a bank export")}};
 r.readAsText(f);this.value=""};
$("#breset").onclick=function(){if(confirm("Reset the bank? This deletes every transaction and your goal.")){BK={tx:[],goal:{name:"",amt:0}};saveBK();renderBank();toast("Bank reset")}};

/* ---------- tabs / theme / misc ---------- */
function tab(t){
 $$("#tabs button").forEach(function(x){x.classList.toggle("on",x.dataset.t===t)});
 ["o","s","b"].forEach(function(id){$("#"+id).hidden=id!==t});
 store.set("vj_tab",t);
 if(t==="b")renderBank();if(t==="s")renderSongs()}
$$("#tabs button").forEach(function(b){b.onclick=function(){tab(b.dataset.t);window.scrollTo(0,0)}});
function applyTheme(){var t=store.get("vj_theme","auto");if(t==="auto")document.documentElement.removeAttribute("data-theme");else document.documentElement.setAttribute("data-theme",t);$("#theme").textContent="Theme: "+t.charAt(0).toUpperCase()+t.slice(1)}
$("#theme").onclick=function(){var o=["auto","light","dark"],t=store.get("vj_theme","auto");store.set("vj_theme",o[(o.indexOf(t)+1)%3]);applyTheme()};
var topBtn=$("#top");
window.addEventListener("scroll",function(){topBtn.hidden=window.scrollY<700},{passive:true});
topBtn.onclick=function(){window.scrollTo({top:0,behavior:"smooth"})};

/* ---------- add an outfit (builds JSON to paste into outfits.json / data.js) ---------- */
function suggestUnd(top,bottoms,vibe){
 var t=(top||"").toLowerCase(),b=(bottoms||"").toLowerCase(),v=(vibe||"").toLowerCase();
 var bra="White seamless t-shirt bra, 34C (guessed, not visible)",panties="White cotton bikini briefs (guessed, not visible)";
 if(/off-shoulder|strapless|tube|halter|bandeau/.test(t))bra="Nude strapless bra, 34C (guessed, not visible)";
 else if(/sports|workout|gym|nike|athletic/.test(t+" "+b+" "+v))bra="Black sports bra, 34C (guessed, not visible)";
 else if(/pajama|lounge|sweat|hoodie|fleece/.test(t+" "+b))bra="Gray wireless bralette, 34C (guessed, not visible)";
 else if(/date|dinner|lace|going out/.test(v+" "+t))bra="Black lace balconette bra, 34C (guessed, not visible)";
 if(/mini|legging|tight|fitted|bodycon|shorts/.test(b))panties="Black seamless thong (guessed, not visible)";
 else if(/date|dinner|lace/.test(v+" "+t))panties="Black lace thong (guessed, not visible)";
 return{bra:bra,panties:panties}}
function buildAddJSON(){
 var d=$("#a-date").value,dt=d?new Date(d+"T12:00:00"):null;
 var n=Math.max.apply(null,O.map(function(o){return o.n}))+1;
 return{n:n,date:dt?dt.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}):"",day:dt?dt.toLocaleDateString("en-US",{weekday:"long"}):"",iso:d||"",cap:$("#a-cap").value.trim(),top:$("#a-top").value.trim(),bottoms:$("#a-bottoms").value.trim(),shoes:$("#a-shoes").value.trim()||"White Air Force 1s (styled, not visible)",sug:1,socks:$("#a-socks").value.trim()||"White ankle socks (styled, not visible)",ssug:1,bra:$("#a-bra").value.trim(),bsug:1,panties:$("#a-panties").value.trim(),psug:1,acc:$("#a-acc").value.trim()||"None visible",value:$("#a-value").value.trim()||"$40–70",vibe:$("#a-vibe").value.trim(),weather:$("#a-weather").value.trim(),imgs:["images/o"+String(n).padStart(2,"0")+"a.jpg"],songs:[],covers:[],rep:[]}}
var asug=$("#a-suggest");if(asug)asug.onclick=function(){var u=suggestUnd($("#a-top").value,$("#a-bottoms").value,$("#a-vibe").value);$("#a-bra").value=u.bra;$("#a-panties").value=u.panties;toast("Underwear suggested — edit it if you like")};
var ab=$("#a-build");if(ab)ab.onclick=function(){var o=buildAddJSON();if(!o.top||!o.bottoms||!o.bra||!o.panties||!o.iso)return toast("Fill in date, top, bottoms, bra and panties first");$("#a-out").value=JSON.stringify(o,null,1);toast("Outfit "+o.n+" JSON ready — copy it into outfits.json and data.js")};
var ac=$("#a-copy");if(ac)ac.onclick=function(){if(!$("#a-out").value)return toast("Build the JSON first");copy($("#a-out").value,"Copied outfit JSON")};
var ad=$("#a-dl");if(ad)ad.onclick=function(){if(!$("#a-out").value)return toast("Build the JSON first");download("outfit-"+(Math.max.apply(null,O.map(function(o){return o.n}))+1)+".json",$("#a-out").value,"application/json");toast("Downloaded outfit JSON")};
/* ---------- boot ---------- */
O.forEach(function(o){if(!o.bra||!o.panties)console.warn("Outfit "+o.n+" is missing bra/panties",o)});
$("#count").textContent=O.length+" outfits · "+O.filter(function(o){return (o.panties||"").indexOf("thong")>-1}).length+" thongs · "+O.filter(function(o){return ((o.bra||"")+" "+(o.panties||"")).indexOf("lace")>-1}).length+" lace · "+sgKeys.length+" songs · "+O.reduce(function(a,o){return a+(o.imgs||[]).length},0)+" photos";
$("#bdate").value=today();fillCats();applyTheme();apply();renderSongs();renderBank();
var t0=store.get("vj_tab","o");tab(t0==="s"||t0==="b"?t0:"o");
hashGo();
})();
