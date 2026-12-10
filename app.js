(function(){
"use strict";
var O=window.OUTFITS||[],BY={},CARDS={};
/* V6: outfits saved in this browser with "Save outfit" live in localStorage (vj_added) and are merged in here, before any cards/filters/stats are built, so they behave like the other 157. */
try{var _baseN={};O.forEach(function(o){_baseN[o.n]=1});
var _added=JSON.parse(localStorage.getItem("vj_added")||"[]"),_seen={};
if(Array.isArray(_added))_added.forEach(function(a){if(a&&a.n&&!_baseN[a.n]&&!_seen[a.n]){_seen[a.n]=1;a._added=true;O.push(a)}})}catch(e){}
O.forEach(function(o){BY[o.n]=o});
function $(s,r){return(r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

/* ---------- storage (falls back to memory if the browser blocks it) ---------- */
var mem={};
var store={
 get:function(k,d){try{var v=localStorage.getItem(k);if(v!==null)return JSON.parse(v)}catch(e){}return k in mem?mem[k]:d},
 set:function(k,v){mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},
 remove:function(k){delete mem[k];try{localStorage.removeItem(k)}catch(e){}}
};

/* ---------- helpers ---------- */
function toast(m){var t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(toast.h);toast.h=setTimeout(function(){t.classList.remove("on")},1600)}
function copy(t,msg){
 function fb(){try{var a=document.createElement("textarea");a.value=t;a.style.cssText="position:fixed;opacity:0";document.body.appendChild(a);a.select();document.execCommand("copy");document.body.removeChild(a);toast(msg||"Copied")}catch(e){toast("Copy failed")}}
 try{navigator.clipboard.writeText(t).then(function(){toast(msg||"Copied")},fb)}catch(e){fb()}}
function val(o){var v=String(o.value||""),m=/\$(\d[\d,]*)\s*[–-]\s*\$?(\d[\d,]*)/.exec(v),lo=0,hi=0;if(m){lo=+m[1].replace(/,/g,"");hi=+m[2].replace(/,/g,"")}else{var s=/\$(\d[\d,]*)/.exec(v);if(s)lo=hi=+s[1].replace(/,/g,"")}return{lo:lo,hi:hi,mid:(lo+hi)/2}}
O.forEach(function(o){o._v=val(o);o.covers=o.covers||[];o.songs=o.songs||[]});
function money(n){return n.toLocaleString("en-US",{style:"currency",currency:"USD",minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})}
function m2(n){return n.toLocaleString("en-US",{style:"currency",currency:"USD"})}
/* V39: payout ratio label from the total returned — 2x back is "2:1", anything else is "N×". */
function payRatio(ret,bet){var r=ret/bet;if(r===2)return "2:1";return (Math.round(r*100)/100)+"×"}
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
var WANT=store.get("vj_want",[]);
var BK=store.get("vj_bank",null)||{};
if(!Array.isArray(BK.tx))BK.tx=[];if(!BK.goal)BK.goal={name:"",amt:0};
function saveBK(){store.set("vj_bank",BK)}
function bal(){return r2(BK.tx.reduce(function(a,t){return a+(t.type==="dep"?t.amt:-t.amt)},0))}
function owned(n){return BK.tx.find(function(t){return t.fit===n})}

/* ---------- fit text ---------- */
/* V40: the stored bra/panties strings keep "(guessed, not visible)" so
   check-data still passes, but it is stripped from everything the user
   sees or copies. */
function stripGuess(s){return String(s||"").replace(" (guessed, not visible)","")}
function fitText(o){
 var l=["Outfit "+o.n+" — "+o.date+" ("+o.day+")"];
 if(o.cap)l.push("caption: "+o.cap);
 l.push("top: "+o.top,"bottoms: "+o.bottoms,"shoes: "+o.shoes,"socks: "+o.socks,"hair: "+(o.hair||"Hair not visible in photo"));
 if(o.bra)l.push("bra: "+stripGuess(o.bra));
 if(o.panties)l.push("panties: "+stripGuess(o.panties));
 if(o.acc&&o.acc!=="None visible")l.push("extras: "+o.acc);
 l.push("est. value: "+o.value,"vibe: "+o.vibe,"weather: "+o.weather);
 if(o.songs.length)l.push("songs: "+o.songs.map(sgText).join("; "));
 if(o.covers.length)l.push("cover art: "+o.covers.join("; "));
 return l.join("\n")}
/* V40: Copy look — fit + hair + accessories only. No vibe, weather, songs,
   value, bra/panties, caption or covers. */
function lookText(o){
 var l=["Outfit "+o.n,"hair: "+(o.hair||"Hair not visible in photo"),"top: "+o.top,"bottoms: "+o.bottoms,"shoes: "+o.shoes,"socks: "+o.socks];
 if(o.acc&&o.acc!=="None visible")l.push("accessories: "+o.acc);
 return l.join("\n")}

/* ---------- cards ---------- */
var grid=$("#grid");
/* V30: a photo that fails to load (a missing file, a bad data URL) becomes a
   "No photo" block instead of a broken-image icon. */
document.addEventListener("error",function(e){var t=e.target,p=t&&t.parentNode;if(t&&t.tagName==="IMG"&&p&&(p.classList.contains("fit")||p.id==="ootd")){var d=document.createElement("div");d.className="m noimg";d.textContent="No photo";t.replaceWith(d)}},true);
function price(o){return Math.round(o._v.mid)}
/* V27: photos live on sprite sheets (3 cols x 4 rows, 12 per sheet) so the
   whole site is under 100 files for GitHub's web uploader. The imgs[] values
   in the data are unchanged — this maps a photo path to its cell on a sheet.
   Only the 157 original fits have sheet cells; added fits keep plain <img>
   tags (their photos are data URLs, not sheet photos). */
function photoSlot(src){
 var o=null;for(var i=0;i<O.length;i++){var x=O[i];if(!x._added&&(x.imgs||[]).indexOf(src)>-1){o=x;break}}
 if(!o)return null;
 var gi=0;for(var j=0;j<O.length;j++){var y=O[j];if(y._added)continue;if(y.n<o.n)gi+=y.imgs.length;else if(y.n===o.n){gi+=y.imgs.indexOf(src);break}else break}
 var q=gi%12;
 return {sheet:"images/sheet-"+("0"+(Math.floor(gi/12)+1)).slice(-2)+".jpg",col:q%3,row:Math.floor(q/3)}}
function phPos(s){return (s.col*50)+"% "+(s.row*100/3).toFixed(2)+"%"}
function imgHTML(src,cls,extra,lazy){
 var s=photoSlot(src);
 if(s){
  /* V34: grid photos load lazily — the sheet only loads when the card scrolls
     near the viewport (IntersectionObserver). No observer (old browsers, the
     jsdom tests) means load everything right away, like before. */
  if(lazy&&typeof IntersectionObserver!=="undefined")return '<div class="ph '+(cls||"")+'" data-sheet="'+s.sheet+'" data-pos="'+phPos(s)+'"'+(extra||"")+"></div>";
  return '<div class="ph '+(cls||"")+'" style="background-image:url('+s.sheet+');background-size:300% 400%;background-position:'+phPos(s)+'"'+(extra||"")+"></div>"}
 return '<img class="'+(cls||"")+'" src="'+src+'"'+(extra||"")+">"}
var photoIO=null;
function watchPhotos(){
 if(typeof IntersectionObserver==="undefined"){$$(".ph[data-sheet]").forEach(function(el){el.style.backgroundImage="url("+el.dataset.sheet+")";el.style.backgroundSize="300% 400%";el.style.backgroundPosition=el.dataset.pos;el.removeAttribute("data-sheet")});return}
 if(!photoIO)photoIO=new IntersectionObserver(function(es){es.forEach(function(en){if(!en.isIntersecting)return;var el=en.target;el.style.backgroundImage="url("+el.dataset.sheet+")";el.style.backgroundSize="300% 400%";el.style.backgroundPosition=el.dataset.pos;el.removeAttribute("data-sheet");photoIO.unobserve(el)})},{rootMargin:"200px"});
 $$(".ph[data-sheet]").forEach(function(el){photoIO.observe(el)})}
function setPhoto(el,src){
 try{el.removeAttribute("data-sheet")}catch(e){}
 var s=photoSlot(src);
 if(s){el.style.backgroundImage="url("+s.sheet+")";el.style.backgroundSize="300% 400%";el.style.backgroundPosition=phPos(s);if(el.tagName==="IMG")el.removeAttribute("src")}
 else if(el.tagName==="IMG"){el.src=src}
 else{el.style.backgroundImage="url("+src+")";el.style.backgroundSize="cover";el.style.backgroundPosition="center top"}}
/* V30: a photo slot for any image surface — a real photo (sheet cell or plain
   <img>), or a "No photo" block when the fit has no photo at all, so a
   photo-less fit never shows a broken image. */
function phOrNone(src,cls,extra){
 if(src)return imgHTML(src,cls,extra);
 return '<div class="ph noph '+(cls||"")+'"'+(extra||"")+'>No photo</div>'}
function card(o){
 var e=document.createElement("article");e.className="card"+(o._added?" added":"");e.id="o"+o.n;
 var sTxt=o.songs.map(sgText).concat(o.covers).join(" · ");
 e.dataset.q=[o.top,o.bottoms,o.shoes,o.socks,o.bra||"",o.panties||"",o.vibe,o.weather,o.day,o.date,o.value,o.acc,o.cap,sTxt,"outfit "+o.n].join(" ").toLowerCase();
 var rows=[["top",o.top],["bottoms",o.bottoms],["shoes",o.shoes,o.sug],["socks",o.socks,o.ssug],["hair",o.hair||"Hair not visible in photo"],["vibe",o.vibe],["weather",o.weather],["day",o.day]];
 if(o.bra)rows.splice(5,0,["bra",stripGuess(o.bra),o.bsug]);
 if(o.panties)rows.splice(o.bra?6:5,0,["panties",stripGuess(o.panties),o.psug]);
 if(o.acc&&o.acc!=="None visible")rows.push(["extras",o.acc]);
 if(sTxt)rows.push(["sound",o.songs.map(sgText).concat(o.covers.map(function(c){return c+" (cover art)"})).join(" · ")]);
 var imgs=o.imgs||[];
 var th=imgs.length>1?'<div class="ths">'+imgs.map(function(p,i){return imgHTML(p,(i?"":"on"),' data-i="'+i+'" aria-label="Outfit '+o.n+' photo '+(i+1)+'"',true)}).join("")+"</div>":"";
 var rep=o.rep&&o.rep.length?'<div class="rep">Same fit again:'+o.rep.map(function(n){return '<a data-go="'+n+'">Outfit '+n+"</a>"}).join("")+"</div>":"";
 e.innerHTML='<div class="fit">'+(imgs.length?imgHTML(imgs[0],"m",' data-i="0" tabindex="0" aria-label="Outfit '+o.n+' — '+esc(o.vibe||'')+'" loading="lazy" decoding="async"',true):'<div class="m noimg">No photo</div>')+'<button class="ov lnk" title="Copy link to this fit" aria-label="Copy link">🔗</button><button class="ov star" title="Favorite" aria-label="Favorite">☆</button><button class="ov sel" title="Select" aria-label="Select">☐</button><button class="ov cov" title="Set as cover photo" aria-label="Set as cover photo">🖼️</button></div>'+th+
 '<div class="in"><div class="top"><b>Outfit '+o.n+'</b>'+(o._added?'<span class="addedtag">Added by you</span>':'')+'<span>'+esc(o.date)+' · '+esc(o.day)+'</span></div><div class="cap">'+(o.cap?esc(o.cap):"no caption")+'</div><div class="fnote" hidden></div><dl>'+
 rows.map(function(r){return "<dt>"+r[0]+":</dt><dd"+(r[2]?' class="sug"':"")+">"+esc(r[1])+"</dd>"}).join("")+
 '</dl>'+rep+'<div class="row"><span class="val" title="Tap to copy">est. value '+esc(o.value)+'</span><span class="worn" hidden></span><div class="btns"><button class="cp buy"></button><button class="cp want">💭 Want</button><button class="cp similar">🔍 Similar</button><a class="cp shop" target="_blank" rel="noopener" href="https://www.google.com/search?tbm=shop&q='+encodeURIComponent(o.top+" "+o.bottoms)+'">🛍️ Shop</a><button class="cp cmp">⚖️ Compare</button><button class="cp share">📸 Share</button><button class="cp note">📝 Note</button><button class="cp wornbtn">👗 Wore it</button><button class="cp copyfit">Copy all</button><button class="cp copylook">📋 Copy look</button>'+(o._added?'<button class="cp deladded">Delete</button>':"")+'</div></div></div>';
 return e}
O.forEach(function(o){CARDS[o.n]=card(o)});
function paintCard(o){
 var c=CARDS[o.n],s=c.querySelector(".star"),on=FAV.indexOf(o.n)>-1;
 s.textContent=on?"★":"☆";s.classList.toggle("on",on);
 /* V12: a favorite card gets stamped with your chosen corner sticker */
 var old=c.querySelector(".favstk");if(old)old.remove();
 var fk=store.get("vj_sticker","none"),fs=(fk&&typeof STICKERS!=="undefined"&&STICKERS[fk])?STICKERS[fk].svg():"";
 if(on&&fs){var sp=document.createElement("span");sp.className="favstk";sp.innerHTML=fs;c.querySelector(".fit").appendChild(sp)}
 var b=c.querySelector(".buy"),t=owned(o.n);
 b.classList.toggle("owned",!!t);b.textContent=t?"Owned ✓":"Buy "+money(price(o));
 var w=c.querySelector(".want");if(w){var wn=WANT.indexOf(o.n)>-1;w.classList.toggle("on",wn);w.textContent=wn?"💭 Wanted ✓":"💭 Want"}
 var cp=c.querySelector(".cmp");if(cp){var cn=CMP.indexOf(o.n)>-1;cp.classList.toggle("on",cn);cp.textContent=cn?"✓ Comparing":"⚖️ Compare"}
 var fn=c.querySelector(".fnote");if(fn){var nt=NOTES[o.n];fn.hidden=!nt;fn.textContent=nt?"📝 "+nt:""}
 var sb=c.querySelector(".sel");if(sb){var sn=SEL.indexOf(o.n)>-1;sb.textContent=sn?"☑":"☐";sb.classList.toggle("on",sn)}
 var wn=c.querySelector(".worn");if(wn){var c2=WORN[o.n]||0;wn.hidden=!c2;wn.textContent="👗 Worn "+c2+"×"}
 var cv=c.querySelector(".cov");if(cv)cv.classList.toggle("on",COVER===o.n)}

/* ---------- filters / sort ---------- */
var SORTS={
 new:function(a,b){return a.iso<b.iso?1:a.iso>b.iso?-1:b.n-a.n},
 old:function(a,b){return a.iso<b.iso?-1:a.iso>b.iso?1:a.n-b.n},
 num:function(a,b){return a.n-b.n},
 hi:function(a,b){return b._v.mid-a._v.mid||b.n-a.n},
 lo:function(a,b){return a._v.mid-b._v.mid||a.n-b.n},
 rep:function(a,b){return((b.rep||[]).length)-((a.rep||[]).length)||SORTS.new(a,b)},
 az:function(a,b){var x=a.top.toLowerCase(),y=b.top.toLowerCase();return x<y?-1:x>y?1:a.n-b.n}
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
 if(st.f.want&&WANT.indexOf(o.n)<0)return false;
 if(st.f.rep&&!(o.rep&&o.rep.length))return false;
 if(st.f.song&&!(o.songs.length||o.covers.length))return false;
 for(var i=0;i<st.c.length;i++)if(!hasColor(o,st.c[i]))return false;
 var w=st.q.toLowerCase().replace(/#/g,"").trim().split(/\s+/).filter(Boolean);
 for(var j=0;j<w.length;j++)if(c.dataset.q.indexOf(w[j])<0)return false;
 return true}
function apply(){
 var shown=0, frag=document.createDocumentFragment();
 O.slice().sort(SORTS[st.sort]||SORTS.new).forEach(function(o){var c=CARDS[o.n];frag.appendChild(c);var ok=match(o,c);c.hidden=!ok;if(ok)shown++});
 grid.appendChild(frag);
 $("#shown").textContent="Showing "+shown+" of "+O.length;
 $("#empty").hidden=shown>0;
 var ld=$("#loading");if(ld)ld.hidden=true}
function shownFits(){return $$(".card",grid).filter(function(c){return!c.hidden}).map(function(c){return BY[+c.id.slice(1)]})}

/* chips + month select */
(function(){
 var h='<button data-f="fav">⭐ Favorites</button><button data-f="want">💭 Wishlist</button><button data-f="rep">🔁 Worn again</button><button data-f="song">🎵 Has a song</button>';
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
function randPool(){var s=shownFits();var r=$("#randrule").value;
if(r==="notbought")s=s.filter(function(o){return !owned(o.n)});
else if(r==="fav")s=s.filter(function(o){return FAV.indexOf(o.n)>-1});
else if(r==="want")s=s.filter(function(o){return WANT.indexOf(o.n)>-1});
return s}
$("#rand").onclick=function(){var s=randPool();
if(!s.length)return toast("No fits match that rule");
goTo(s[Math.floor(Math.random()*s.length)].n)};
/* V36: spin wheel roulette — a real spinning wheel that picks a fit.
   The winner is picked FIRST (uniform from the rule pool), then the wheel
   spins several full turns with an ease-out so the pointer stops exactly
   on the winner's slice. The result is never faked after the animation. */
var SPINS=store.get("vj_spins",[])||[];
var wheel={slices:[],win:0,winIdx:0,spinning:false,rot:0,token:0};
function animOn(){return store.get("vj_anim",true)&&!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)}
function wheelSample(){
 var pool=randPool();
 if(!pool.length)return null;
 var win=pool[Math.floor(Math.random()*pool.length)];
 var others=pool.filter(function(o){return o.n!==win.n});
 for(var i=others.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=others[i];others[i]=others[j];others[j]=t}
 var arr=others.slice(0,11);
 arr.splice(Math.floor(Math.random()*(arr.length+1)),0,win);
 return {slices:arr,win:win,winIdx:arr.indexOf(win)}}
function wheelSlicePath(i,n){
 var cx=160,cy=160,r=158,step=360/n,rad=Math.PI/180;
 var a0=i*step,a1=(i+1)*step;
 var x0=cx+r*Math.sin(a0*rad),y0=cy-r*Math.cos(a0*rad);
 var x1=cx+r*Math.sin(a1*rad),y1=cy-r*Math.cos(a1*rad);
 if(n===1)return "M"+cx+","+cy+" m-"+r+",0 a"+r+","+r+" 0 1,0 "+(2*r)+",0 a"+r+","+r+" 0 1,0 -"+(2*r)+",0";
 return "M"+cx+","+cy+" L"+x0.toFixed(2)+","+y0.toFixed(2)+" A"+r+","+r+" 0 0,1 "+x1.toFixed(2)+","+y1.toFixed(2)+" Z"}
function wheelRender(sm){
 var svg=$("#wheel");if(!svg)return;
 var n=sm.slices.length,step=360/n,rad=Math.PI/180,h="";
 for(var i=0;i<n;i++){
  var m=i*step+step/2;
  var x=160+102*Math.sin(m*rad),y=160-102*Math.cos(m*rad);
  var rot=m;if(m>90&&m<270)rot=m+180;
  h+='<path class="wslice'+(i%2?" ev":"")+'" d="'+wheelSlicePath(i,n)+'"/>'+
     '<text class="wslab'+(i%2?" ev":"")+'" x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" transform="rotate('+rot.toFixed(1)+' '+x.toFixed(1)+' '+y.toFixed(1)+')">#'+sm.slices[i].n+'</text>'}
 svg.innerHTML=h;
 wheel.slices=sm.slices;wheel.win=sm.win.n;wheel.winIdx=sm.winIdx}
function buildWheel(){
 var sm=wheelSample();
 var svg=$("#wheel"),msg=$("#wheelmsg"),b=$("#spinbtn");
 if(!sm){
  wheel.slices=[];wheel.win=0;wheel.winIdx=0;
  if(svg){svg.innerHTML="";svg.style.display="none"}
  if(msg)msg.textContent="No fits in this pool yet — try Any fit.";
  if(b)b.disabled=true;
  return}
 if(svg)svg.style.display="";
 if(msg)msg.textContent="";
 if(b)b.disabled=false;
 wheelRender(sm)}
function renderWheelHist(){
 var el=$("#wheelhist");if(!el)return;
 if(!SPINS.length){el.innerHTML="";return}
 el.innerHTML='<span class="note">Last spins:</span>'+SPINS.map(function(n){return '<button class="rchip" data-whist="'+n+'" type="button">#'+n+'</button>'}).join("")}
function renderWheelResult(o){
 var el=$("#wheelres");if(!el)return;
 var t=owned(o.n);
 el.innerHTML='<div class="wresph">'+phOrNone(o.imgs&&o.imgs[0],"")+'</div>'+
 '<div class="wresin"><h3>Outfit '+o.n+'</h3><p>'+esc(o.top)+' · '+esc(o.bottoms)+'</p>'+
 '<p class="note">est. value '+esc(o.value)+(o.vibe?' · '+esc(o.vibe):"")+'</p>'+
 '<div class="btns"><button class="go sm" data-wview="'+o.n+'" type="button">View fit</button>'+
 '<button class="ghost sm" data-wspin="1" type="button">🔄 Spin again</button>'+
 '<button class="ghost sm" data-wworn="'+o.n+'" type="button">👗 Wore it</button>'+
 '<button class="ghost sm" data-wbuy="'+o.n+'" type="button">'+(t?"Owned ✓":"Buy "+money(price(o)))+'</button></div></div>';
 el.hidden=false}
function finishSpin(){
 wheel.spinning=false;
 var b=$("#spinbtn");if(b){b.disabled=false;b.textContent="SPIN"}
 var ov=$("#wheelov");if(ov&&ov.hidden)return;
 var o=BY[wheel.win];if(!o)return;
 SPINS=[o.n].concat(SPINS.filter(function(n){return n!==o.n})).slice(0,8);
 store.set("vj_spins",SPINS);renderWheelHist();
 renderWheelResult(o);
 if(animOn()){var r=$("#wheel").getBoundingClientRect();confetti(r.left+r.width/2,r.top+r.height/2)}
 toast("The wheel says: Outfit "+o.n)}
function spinWheel(){
 if(wheel.spinning)return;
 var sm=wheelSample();
 if(!sm){buildWheel();return}
 wheelRender(sm);
 var res=$("#wheelres");if(res)res.hidden=true;
 var n=sm.slices.length,step=360/n;
 var center=sm.winIdx*step+step/2;
 var jit=Math.random()*16-8;
 var fin=((( -center+jit)%360)+360)%360;
 var cur=(((wheel.rot%360)+360)%360);
 var delta=1800+(((fin-cur)%360)+360)%360;
 wheel.rot+=delta;
 wheel.spinning=true;
 var b=$("#spinbtn");if(b){b.disabled=true;b.textContent="Spinning…"}
 var svg=$("#wheel");
 if(!animOn()){
  svg.style.transition="none";
  svg.style.transform="rotate("+wheel.rot+"deg)";
  finishSpin();return}
 svg.style.transition="";
 svg.style.transform="rotate("+wheel.rot+"deg)";
 var token=++wheel.token,done=false;
 function fin2(){if(done||token!==wheel.token)return;done=true;finishSpin()}
 svg.addEventListener("transitionend",fin2,{once:true});
 setTimeout(fin2,4600)}
function openWheel(){
 var ov=$("#wheelov");if(!ov)return;
 ov.hidden=false;
 var wr=$("#wheelrule"),rr=$("#randrule");
 if(wr&&rr)wr.value=rr.value;
 buildWheel();renderWheelHist()}
function closeWheel(){var ov=$("#wheelov");if(ov)ov.hidden=true}
$("#spin").onclick=openWheel;
$("#spinbtn").onclick=spinWheel;
$("#wheelrule").onchange=function(){
 var rr=$("#randrule");if(rr)rr.value=this.value;
 if(!wheel.spinning)buildWheel()};
$("#randrule").addEventListener("change",function(){
 var wr=$("#wheelrule");if(wr)wr.value=this.value;
 if(!$("#wheelov").hidden&&!wheel.spinning)buildWheel()});
$("#wheelov").addEventListener("click",function(e){
 if(e.target===this||e.target.matches(".x")){closeWheel();return}
 var v=e.target.closest("[data-wview]");
 if(v){var n=+v.dataset.wview;closeWheel();goTo(n);return}
 var sp=e.target.closest("[data-wspin]");
 if(sp){spinWheel();return}
 var wo=e.target.closest("[data-wworn]");
 if(wo){var o=BY[+wo.dataset.wworn];if(o){wornFit(o);renderWheelResult(o)}return}
 var bu=e.target.closest("[data-wbuy]");
 if(bu){var o2=BY[+bu.dataset.wbuy];if(o2){buyFit(o2);renderWheelResult(o2)}return}
 var hi=e.target.closest("[data-whist]");
 if(hi){var n2=+hi.dataset.whist;closeWheel();goTo(n2)}});

/* V37: toolbar dropdown menu + blackjack.
   The screenshot showed three rows of action buttons crowding the Outfits
   tab, so the buttons moved into one menu opened by ☰ Menu. The buttons
   themselves are unchanged — same ids, same handlers, just nested under
   #menu. Only the Menu button stays in the toolbar. */
var MENU={open:false};
function menuFocusables(){return $$("#menu button, #menu select, #menu label[tabindex]")}
function menuNavItems(){return $$("#menu button, #menu label[tabindex]")}
function openMenu(){
 var m=$("#menu"),b=$("#menubtn");if(!m||!b)return;
 m.hidden=false;MENU.open=true;b.setAttribute("aria-expanded","true");
 var f=menuFocusables();if(f.length)f[0].focus()}
function closeMenu(focusBtn){
 var m=$("#menu"),b=$("#menubtn");if(!m||!b)return;
 if(m.hidden)return;
 m.hidden=true;MENU.open=false;b.setAttribute("aria-expanded","false");
 if(focusBtn)b.focus()}
$("#menubtn").addEventListener("click",function(e){e.stopPropagation();if(MENU.open)closeMenu(false);else openMenu()});
document.addEventListener("click",function(e){
 if(!MENU.open)return;
 if(e.target.closest&&e.target.closest(".menuwrap"))return;
 closeMenu(false)});
$("#menu").addEventListener("click",function(e){
 /* the item's own handler runs first (target phase); then the menu closes.
    The rule select stays open so you can pick a rule and then Random fit. */
 if(e.target.closest("select"))return;
 if(e.target.closest("button")||e.target.closest("label"))closeMenu(false)});
$("#menu").addEventListener("keydown",function(e){
 if(e.key==="Escape"){e.preventDefault();closeMenu(true);return}
 if(e.target.tagName==="SELECT")return;
 if(e.key==="ArrowDown"||e.key==="ArrowUp"){
  e.preventDefault();
  var items=menuNavItems(),i=items.indexOf(document.activeElement);
  var n=e.key==="ArrowDown"?(i+1)%items.length:(i-1+items.length)%items.length;
  items[n].focus();return}
 if((e.key==="Enter"||e.key===" ")&&e.target.tagName==="LABEL"){
  e.preventDefault();var inp=e.target.querySelector("input");if(inp)inp.click()}});

/* V37: blackjack. Overlay like the wheel (#bjov). Bets come from the Bank
   ledger; with an empty Bank you play Practice with 100 fun chips (stored in
   vj_bj_chips, never touching the Bank). Stats live in vj_bj_stats and the
   current hand in vj_bj_game, so closing and reopening keeps the hand. The
   pure card logic is on window.BJ so the tests can exercise it directly. */
var BJ={
 suits:["♠","♥","♦","♣"],
 ranks:["A","2","3","4","5","6","7","8","9","10","J","Q","K"],
 buildDeck:function(){
  var d=[],i,j;
  for(i=0;i<BJ.ranks.length;i++)for(j=0;j<BJ.suits.length;j++)d.push({r:BJ.ranks[i],s:BJ.suits[j]});
  return d},
 shuffle:function(d){
  var i,j,t;
  for(i=d.length-1;i>0;i--){j=Math.floor(Math.random()*(i+1));t=d[i];d[i]=d[j];d[j]=t}
  return d},
 cardVal:function(c){if(c.r==="A")return 11;if(c.r==="K"||c.r==="Q"||c.r==="J")return 10;return +c.r},
 handValue:function(h){
  var v=0,a=0,i;
  for(i=0;i<h.length;i++){v+=BJ.cardVal(h[i]);if(h[i].r==="A")a++}
  while(v>21&&a>0){v-=10;a--}
  return v},
 isBlackjack:function(h){return h.length===2&&BJ.handValue(h)===21},
 isBust:function(h){return BJ.handValue(h)>21},
 dealerPlay:function(deck,h){
  h=h.slice();
  while(BJ.handValue(h)<17){var c=deck.shift();if(!c)break;h.push(c)}
  return h},
 outcome:function(ph,dh){
  if(BJ.isBust(ph))return "lose";
  var pb=BJ.isBlackjack(ph),db=BJ.isBlackjack(dh);
  if(pb&&db)return "push";
  if(pb)return "blackjack";
  if(db)return "lose";
  if(BJ.isBust(dh))return "win";
  var p=BJ.handValue(ph),d=BJ.handValue(dh);
  if(p>d)return "win";if(p<d)return "lose";return "push"},
 payout:function(bet,result){
  /* amount returned to the player, stake included */
  if(result==="blackjack")return r2(bet*2.5);
  if(result==="win")return bet*2;
  if(result==="push")return bet;
  return 0},
 cardText:function(c){return c.r+c.s},
 setDeck:function(cards){bjTestDeck=true;BJG.deck=cards.slice();bjSave()},
 state:function(){return BJG},
 reset:function(){BJG=bjDefaultState();bjTestDeck=false;bjSave();bjRender()}
};
window.BJ=BJ;
var bjTestDeck=false;
var BJG=null;
function bjDefaultState(){return {mode:bal()>0?"bank":"practice",bet:10,player:[],dealer:[],phase:"betting",doubled:false,result:null,deck:[],insurance:0}}
function bjLoad(){var s=store.get("vj_bj_game",null);if(s&&s.player&&s.dealer&&s.deck&&s.mode){BJG=s}else BJG=bjDefaultState();if(typeof BJG.insurance!=="number")BJG.insurance=0;if(typeof BJG.doubled!=="boolean")BJG.doubled=false}
function bjSave(){store.set("vj_bj_game",BJG)}
function bjStats(){var d={played:0,won:0,lost:0,pushed:0,blackjacks:0,biggestWin:0,streak:0};var s=store.get("vj_bj_stats",{});for(var k in d)if(typeof s[k]!=="number")s[k]=d[k];return s}
function bjSaveStats(s){store.set("vj_bj_stats",s)}
function bjChips(){return casinoChips()}
function bjBalance(){return BJG.mode==="bank"?bal():bjChips()}
function bjBankTx(type,amt,note){BK.tx.push({id:Date.now()+Math.random(),date:today(),type:type,amt:r2(amt),cat:"Blackjack",note:note});saveBK()}
function bjDraw(){
 if(!BJG.deck.length)BJG.deck=BJ.shuffle(BJ.buildDeck());
 return BJG.deck.shift()}
function bjFreshDeckIfNeeded(){if(!bjTestDeck&&BJG.deck.length<15)BJG.deck=BJ.shuffle(BJ.buildDeck())}
function bjMsg(m){var el=$("#bjmsg");if(el)el.textContent=m}
function bjCardHTML(c,faceDown){
 if(faceDown)return '<span class="bjcard back" data-hole="1" aria-label="Face-down card">🂠</span>';
 var red=c.s==="♥"||c.s==="♦";
 return '<span class="bjcard'+(red?" red":"")+(animOn()?" deal":"")+'">'+esc(BJ.cardText(c))+'</span>'}
function bjRender(){
 var d=$("#bjdealer"),p=$("#bjplayer");
 var hiding=(BJG.phase==="playing"||BJG.phase==="insurance");
 if(d)d.innerHTML=BJG.dealer.map(function(c,i){return bjCardHTML(c,hiding&&i===1)}).join("");
 if(p)p.innerHTML=BJG.player.map(function(c){return bjCardHTML(c,false)}).join("");
 var dt=$("#bjdtotal"),pt=$("#bjptotal");
 if(dt)dt.textContent=BJG.dealer.length?(hiding?"shows "+BJ.cardVal(BJG.dealer[0]):BJ.handValue(BJG.dealer)):"";
 if(pt)pt.textContent=BJG.player.length?BJ.handValue(BJG.player):"";
 renderCasinoBalances();
 var avail=bjBalance();
 var playing=BJG.phase==="playing",insuring=BJG.phase==="insurance",busy=playing||insuring;
 var deal=$("#bjdeal"),hit=$("#bjhit"),stand=$("#bjstand"),dbl=$("#bjdouble"),sur=$("#bjsurrender"),reb=$("#bjrebet");
 if(deal)deal.disabled=busy||avail<1;
 if(hit)hit.disabled=!playing;
 if(stand)stand.disabled=!playing;
 if(dbl)dbl.disabled=!(playing&&BJG.player.length===2&&BJG.bet<=avail);
 if(sur)sur.disabled=!(playing&&BJG.player.length===2&&!BJG.doubled&&!BJ.isBlackjack(BJG.player));
 if(reb)reb.disabled=busy||avail<1;
 /* V38 bug fix: the bet quick-chips used to stay live mid-hand and rewrite
    the bet input under a hand already in progress. */
 $$("#bjchips button").forEach(function(b){b.disabled=busy});
 var ins=$("#bjins");
 if(ins){ins.hidden=!insuring;
  if(insuring){var ib=Math.floor(BJG.bet/2);var amt=$("#bjinsamt");if(amt)amt.textContent=ib;var iy=$("#bjinsyes");if(iy)iy.disabled=ib<1}}
 var sh=$("#bjshoe");
 if(sh)sh.textContent="Cards left in shoe: "+BJG.deck.length;
 var hh=$("#bjhist");
 if(hh){var hist=bjHistory();
  hh.innerHTML=hist.length?hist.map(function(h){var lbl={blackjack:"Blackjack",win:"Win",lose:"Loss",push:"Push",surrender:"Surrender"}[h.result]||h.result;
   return "<li><span>Bet "+m2(h.bet)+" · "+lbl+"</span><span>"+(h.net>=0?"+":"−")+m2(Math.abs(h.net))+"</span></li>"}).join(""):'<li class="none">No hands yet.</li>'}
 $$("#bjmodeseg button").forEach(function(b){b.classList.toggle("on",b.dataset.m===BJG.mode)});
 var s=bjStats(),el=$("#bjstats");
 if(el)el.innerHTML="Hands: "+s.played+" · Won: "+s.won+" · Lost: "+s.lost+" · Pushed: "+s.pushed+" · Blackjacks: "+s.blackjacks+" · Biggest win: "+m2(s.biggestWin)+" · Streak: "+s.streak+" win"+(s.streak===1?"":"s");
 var bi=$("#bjbet");if(bi)bi.max=Math.max(1,Math.floor(avail));
 if(BJG.phase==="betting"){
  if(avail<1)bjMsg(BJG.mode==="bank"?"Your Bank is empty — deposit in the Bank tab, or switch to Practice mode.":"You're out of practice chips — hit Reset practice chips for 100 more.");
  else if(!BJG.result)bjMsg("Place your bet and hit Deal.")}}
function bjDeal(){
 if(BJG.phase==="playing")return;
 var bet=Math.floor(+($("#bjbet").value)||0);
 var avail=bjBalance();
 if(!(bet>=1)){toast("Minimum bet is $1");return}
 if(bet>avail){toast("That bet is more than your "+(BJG.mode==="bank"?"Bank balance ("+m2(avail)+")":"practice chips ("+avail+")"));return}
 bjFreshDeckIfNeeded();
 BJG.bet=bet;BJG.doubled=false;BJG.result=null;BJG.insurance=0;
 store.set("vj_bj_lastbet",bet);
 BJG.player=[bjDraw()];
 BJG.dealer=[bjDraw()];
 BJG.player.push(bjDraw());
 BJG.dealer.push(bjDraw());
 BJG.phase="playing";
 if(BJG.mode==="bank")bjBankTx("wd",bet,"Blackjack bet");
 else casinoSetChips(casinoChips()-bet);
 bjSave();
 /* V38: dealer peek + insurance. An Ace up-card means insurance first — the
    hand only ends on a dealer blackjack after the insurance call, so the
    player never gets to Hit/Stand on a dead hand. */
 if(BJG.dealer[0].r==="A"){BJG.phase="insurance";bjSave();bjRender();bjMsg("Dealer shows an Ace — take insurance, or play on?");return}
 if(BJ.isBlackjack(BJG.player)||BJ.isBlackjack(BJG.dealer)){bjResolve();return}
 bjRender();
 bjMsg("Dealer shows "+BJ.cardText(BJG.dealer[0])+" ("+BJ.cardVal(BJG.dealer[0])+"), you have "+BJ.handValue(BJG.player)+" — Hit or Stand?")}
function bjHit(){
 if(BJG.phase!=="playing")return;
 BJG.player.push(bjDraw());
 if(BJ.isBust(BJG.player)){bjResolve();return}
 if(BJ.handValue(BJG.player)===21){BJG.dealer=BJ.dealerPlay(BJG.deck,BJG.dealer);bjResolve();return}
 bjSave();bjRender();
 bjMsg("You have "+BJ.handValue(BJG.player)+" — Hit or Stand?")}
function bjStand(){
 if(BJG.phase!=="playing")return;
 BJG.dealer=BJ.dealerPlay(BJG.deck,BJG.dealer);
 bjResolve()}
function bjDouble(){
 if(BJG.phase!=="playing"||BJG.player.length!==2)return;
 var avail=bjBalance();
 if(BJG.bet>avail){toast("Not enough left to double down");return}
 if(BJG.mode==="bank")bjBankTx("wd",BJG.bet,"Blackjack bet (double down)");
 else casinoSetChips(casinoChips()-BJG.bet);
 BJG.bet*=2;BJG.doubled=true;
 BJG.player.push(bjDraw());
 if(BJ.isBust(BJG.player)){bjResolve();return}
 BJG.dealer=BJ.dealerPlay(BJG.deck,BJG.dealer);
 bjResolve()}
function bjResolve(){
 var res=BJ.outcome(BJG.player,BJG.dealer);
 var ret=BJ.payout(BJG.bet,res);
 /* V38: insurance pays 2:1 (stake back + twice the side bet) when the dealer
    has blackjack, whatever the main hand does. */
 var insRet=0;
 if((BJG.insurance||0)>0&&BJ.isBlackjack(BJG.dealer))insRet=BJG.insurance*3;
 var totalRet=ret+insRet;
 var staked=BJG.bet+(BJG.insurance||0);
 BJG.result=res;BJG.phase="done";
 if(ret>0){
  if(BJG.mode==="bank")bjBankTx("dep",ret,res==="push"?"Blackjack push — bet returned":(res==="blackjack"?"Blackjack win (blackjack!)":"Blackjack win"));
  else casinoSetChips(casinoChips()+ret)}
 if(insRet>0){
  if(BJG.mode==="bank")bjBankTx("dep",insRet,"Blackjack insurance win");
  else casinoSetChips(casinoChips()+insRet)}
 var st=bjStats();st.played++;
 var net=r2(totalRet-staked);
 if(BJ.isBlackjack(BJG.player))st.blackjacks++;
 if(res==="blackjack"){st.won++;st.streak++;st.biggestWin=Math.max(st.biggestWin,net)}
 else if(res==="win"){st.won++;st.streak++;st.biggestWin=Math.max(st.biggestWin,net)}
 else if(res==="push"){st.pushed++}
 else{st.lost++;st.streak=0}
 bjSaveStats(st);
 bjPushHistory({bet:BJG.bet,result:res,net:net});
 bjSave();
 bjRender();
 var msg,insNote="";
 if(insRet>0)insNote=" Insurance pays "+m2(insRet)+" back on your "+m2(BJG.insurance)+" side bet (2:1).";
 if(res==="blackjack")msg="🃏 Blackjack! "+m2(ret)+" back on your "+m2(BJG.bet)+" bet ("+payRatio(ret,BJG.bet)+")!";
 else if(res==="win")msg=(BJ.isBust(BJG.dealer)?"Dealer busts — "+m2(ret)+" back on your "+m2(BJG.bet)+" bet ("+payRatio(ret,BJG.bet)+")!":"You win — "+m2(ret)+" back on your "+m2(BJG.bet)+" bet ("+payRatio(ret,BJG.bet)+")!");
 else if(res==="push")msg="Push — bet returned.";
 else if(BJ.isBust(BJG.player))msg="Bust — you lose "+m2(BJG.bet)+".";
 else if(BJ.isBlackjack(BJG.dealer))msg="Dealer has blackjack — you lose "+m2(BJG.bet)+".";
 else msg="Dealer wins — you lose "+m2(BJG.bet)+".";
 bjMsg(msg+insNote+" Dealer had "+BJ.handValue(BJG.dealer)+", you had "+BJ.handValue(BJG.player)+".");
 if((res==="blackjack"||res==="win")&&animOn()){
  var r=$("#bjdeal").getBoundingClientRect();
  confetti(r.left+r.width/2,r.top+r.height/2)}
 renderBank()}
/* V38: the blackjack overlay is now the casino hub — same #bjov element,
   same ids inside the blackjack tab, so the old tests and saves keep working. */
function openCasino(tabName){
 var ov=$("#bjov");if(!ov)return;
 ov.hidden=false;
 bjLoad();
 casinoTab(tabName||casinoTabName||"bj");
 applyLastBets()}
function closeCasino(){var ov=$("#bjov");if(ov)ov.hidden=true}
function openBJ(){openCasino("bj")}
function closeBJ(){closeCasino()}
$("#bjmodeseg").addEventListener("click",function(e){
 var b=e.target.closest("button");if(!b)return;
 if(casinoBusy()){toast((BJG.phase==="playing"||BJG.phase==="insurance")?"Finish this hand before switching modes":"Finish the current game before switching modes");return}
 BJG.mode=b.dataset.m;bjSave();bjRender();casinoTab(casinoTabName)});
$("#bjchips").addEventListener("click",function(e){
 var b=e.target.closest("button");if(!b)return;
 var avail=bjBalance(),bi=$("#bjbet");
 if(!bi)return;
 if(avail<1){bi.value="";return}
 var v=b.dataset.b==="all"?Math.floor(avail):+b.dataset.b;
 bi.value=Math.max(1,Math.min(v,Math.floor(avail)))});
$("#bjreset").addEventListener("click",function(){
 if(confirm("Reset your blackjack stats?")){bjSaveStats({played:0,won:0,lost:0,pushed:0,blackjacks:0,biggestWin:0,streak:0});bjRender();toast("Blackjack stats reset")}});
$("#bjresetp").addEventListener("click",function(){casinoSetChips(100);bjRender();renderCasinoBalances();toast("Practice chips reset to 100")});
function bjAfterInsurance(){
 if(BJ.isBlackjack(BJG.player)||BJ.isBlackjack(BJG.dealer)){bjResolve();return}
 BJG.phase="playing";bjSave();bjRender();
 bjMsg("Dealer shows "+BJ.cardText(BJG.dealer[0])+" ("+BJ.cardVal(BJG.dealer[0])+"), you have "+BJ.handValue(BJG.player)+" — Hit or Stand?")}
function bjInsYes(){
 if(BJG.phase!=="insurance")return;
 var ib=Math.floor(BJG.bet/2);
 if(ib<1){toast("Insurance needs a bet of at least $2");return}
 if(ib>bjBalance()){toast("Not enough left for insurance");return}
 if(BJG.mode==="bank")bjBankTx("wd",ib,"Blackjack insurance bet");
 else casinoSetChips(casinoChips()-ib);
 BJG.insurance=ib;bjSave();
 bjAfterInsurance()}
function bjInsNo(){
 if(BJG.phase!=="insurance")return;
 BJG.insurance=0;bjSave();
 bjAfterInsurance()}
function bjSurrender(){
 if(BJG.phase!=="playing"||BJG.player.length!==2||BJG.doubled||BJ.isBlackjack(BJG.player))return;
 var back=r2(BJG.bet/2);
 var staked=BJG.bet+(BJG.insurance||0);
 BJG.result="surrender";BJG.phase="done";
 if(BJG.mode==="bank")bjBankTx("dep",back,"Blackjack surrender — half bet returned");
 else casinoSetChips(casinoChips()+back);
 var st=bjStats();st.played++;st.lost++;st.streak=0;bjSaveStats(st);
 bjPushHistory({bet:BJG.bet,result:"surrender",net:r2(back-staked)});
 bjSave();bjRender();
 bjMsg("You surrender — "+m2(back)+" of your "+m2(BJG.bet)+" bet comes back.");
 renderBank()}
function bjRebet(){
 if(BJG.phase==="playing"||BJG.phase==="insurance")return;
 var last=store.get("vj_bj_lastbet",0);
 if(last>=1){
  if(last>bjBalance()){toast("Not enough to repeat your last bet ("+m2(last)+")");return}
  var bi=$("#bjbet");if(bi)bi.value=last}
 bjDeal()}
function bjHistory(){var h=store.get("vj_bj_history",[]);return Array.isArray(h)?h:[]}
function bjPushHistory(en){
 var h=bjHistory();h.unshift(en);h=h.slice(0,10);store.set("vj_bj_history",h)}
$("#bjdeal").onclick=bjDeal;
$("#bjhit").onclick=bjHit;
$("#bjstand").onclick=bjStand;
$("#bjdouble").onclick=bjDouble;
$("#bjsurrender").onclick=bjSurrender;
$("#bjrebet").onclick=bjRebet;
$("#bjinsyes").onclick=bjInsYes;
$("#bjinsno").onclick=bjInsNo;
$("#bjhistclear").onclick=function(){store.set("vj_bj_history",[]);bjRender();toast("Hand history cleared")};
$("#bjopen").onclick=openBJ;
$("#bjov").addEventListener("click",function(e){if(e.target===this||e.target.matches(".x"))closeBJ()});
bjLoad();

/* V38: casino hub — Blackjack moved into a tabbed hub with Slots, Coin Flip
   and Dice, all sharing one practice-chip balance (vj_casino_chips) and one
   Bank/Practice mode (BJG.mode). V37's vj_bj_chips migrates once into the
   shared pot. Pure game logic lives on window.SLOTS / window.COIN /
   window.DICE / window.DAILY so the tests can exercise it directly, like
   window.BJ. */
function casinoChips(){return store.get("vj_casino_chips",100)}
function casinoSetChips(n){store.set("vj_casino_chips",Math.max(0,Math.floor(n)))}
function migrateCasinoChips(){
 if(store.get("vj_casino_migrated",false))return;
 var old=0,cur=100;
 try{var raw=localStorage.getItem("vj_bj_chips");if(raw!==null)old=Math.max(0,Math.floor(+JSON.parse(raw)||0))}catch(e){}
 try{var raw2=localStorage.getItem("vj_casino_chips");if(raw2!==null)cur=Math.max(0,Math.floor(+JSON.parse(raw2)||0))}catch(e){}
 store.set("vj_casino_chips",cur+old);
 store.set("vj_casino_migrated",true);
 try{localStorage.removeItem("vj_bj_chips")}catch(e){}}
migrateCasinoChips();
function casinoMode(){return BJG?BJG.mode:(bal()>0?"bank":"practice")}
function casinoBalance(){return casinoMode()==="bank"?bal():casinoChips()}
function casinoCharge(bet,note){if(casinoMode()==="bank")bjBankTx("wd",bet,note);else casinoSetChips(casinoChips()-bet)}
function casinoPay(amt,note){if(!(amt>0))return;if(casinoMode()==="bank")bjBankTx("dep",amt,note);else casinoSetChips(casinoChips()+amt)}
function casinoValidateBet(inputEl){
 var bet=Math.floor(+(inputEl.value)||0),avail=casinoBalance();
 if(!(bet>=1)){toast("Minimum bet is $1");return 0}
 if(bet>avail){toast("That bet is more than your "+(casinoMode()==="bank"?"Bank balance ("+m2(avail)+")":"practice chips ("+avail+")"));return 0}
 return bet}
function renderCasinoBalances(){
 var el=$("#bjbal");
 if(el)el.textContent="Bank balance: "+m2(bal())+" · Practice chips: "+casinoChips()+(casinoMode()==="practice"?" (playing Practice)":"")}
var slotsBusy=false,coinBusy=false,diceBusy=false;
function casinoBusy(){return (BJG&&(BJG.phase==="playing"||BJG.phase==="insurance"))||slotsBusy||coinBusy||diceBusy}
var casinoTabName="bj";
function casinoTab(name){
 casinoTabName=name;
 $$("#casinotabs button").forEach(function(b){b.classList.toggle("on",b.dataset.cas===name)});
 ["bj","slots","coin","dice"].forEach(function(k){var p=$("#cas-"+k);if(p)p.hidden=k!==name});
 if(name==="bj")bjRender();
 else if(name==="slots")slotsRender();
 else if(name==="coin")coinRender();
 else diceRender();
 renderCasinoBalances();renderPayoutLegends()}
/* V39: payout legend, rendered from the same payout tables the games use,
   so the legend can never drift from the real payouts. */
function renderPayoutLegends(){
 var el;
 el=$("#bjpay");if(el)el.textContent="Win pays "+payRatio(BJ.payout(1,"win"),1)+" · Blackjack pays "+payRatio(BJ.payout(1,"blackjack"),1)+" · Push returns your bet · Insurance pays 2:1";
 el=$("#slotspay");if(el)el.textContent="Three of a kind: "+SLOTS.symbols.slice().sort(function(a,b){return SLOTS.mults[b]-SLOTS.mults[a]}).map(function(s){return s+" "+SLOTS.mults[s]+"×"}).join(" · ")+" · Two matching (first two reels) pays "+payRatio(SLOTS.payout(1,["👗","👗","💄"]),1);
 el=$("#coinpay");if(el)el.textContent="Call it right — win pays "+payRatio(COIN.payout(1,true),1)+" (bet "+m2(5)+", get "+m2(COIN.payout(5,true))+" back)";
 el=$("#dicepay");if(el)el.textContent="Over 7 / Under 7 pays "+payRatio(DICE.payout(1,"over",9),1)+" · Lucky 7 pays "+payRatio(DICE.payout(1,"seven",7),1)+" · A 7 loses on Over/Under"}
$("#casinotabs").addEventListener("click",function(e){var b=e.target.closest("button");if(b)casinoTab(b.dataset.cas)});
$("#casinoopen").onclick=function(){openCasino()};
function applyLastBets(){
 [["#bjbet","vj_bj_lastbet"],["#slotsbet","vj_slots_lastbet"],["#coinbet","vj_coin_lastbet"],["#dicebet","vj_dice_lastbet"]].forEach(function(pair){
  var el=$(pair[0]);if(!el)return;
  if(pair[0]==="#bjbet"&&(BJG.phase==="playing"||BJG.phase==="insurance"))return;
  var last=store.get(pair[1],0);
  if(last>=1)el.value=last})}
function rebetOrDeal(inputSel,lastKey,act){
 var last=store.get(lastKey,0);
 if(last>=1){
  if(last>casinoBalance()){toast("Not enough to repeat your last bet ("+m2(last)+")");return}
  var el=$(inputSel);if(el)el.value=last}
 act()}
function slotsRebet(){if(slotsBusy)return;rebetOrDeal("#slotsbet","vj_slots_lastbet",slotsSpin)}
function coinRebet(){if(coinBusy)return;rebetOrDeal("#coinbet","vj_coin_lastbet",coinFlip)}
function diceRebet(){if(diceBusy)return;rebetOrDeal("#dicebet","vj_dice_lastbet",diceRoll)}
function casinoRebet(){
 if(casinoTabName==="slots")slotsRebet();
 else if(casinoTabName==="coin")coinRebet();
 else if(casinoTabName==="dice")diceRebet();
 else bjRebet()}
function wireChips(spanId,inputId){
 var sp=$(spanId);if(!sp)return;
 sp.addEventListener("click",function(e){
  var b=e.target.closest("button");if(!b)return;
  var avail=casinoBalance(),bi=$(inputId);
  if(!bi)return;
  if(avail<1){bi.value="";return}
  var v=b.dataset.b==="all"?Math.floor(avail):+b.dataset.b;
  bi.value=Math.max(1,Math.min(v,Math.floor(avail)))})}
wireChips("#slotschips","#slotsbet");
wireChips("#coinchips","#coinbet");
wireChips("#dicechips","#dicebet");
window.CASINO={chips:casinoChips,setChips:casinoSetChips,migrate:migrateCasinoChips,mode:casinoMode,balance:casinoBalance,busy:casinoBusy,tab:function(){return casinoTabName}};

/* ---- Slots: 3 reels, uniform random. payout() returns the total amount
   handed back (stake included), like BJ.payout. ---- */
var slotsNext=null,slotsToken=0;
var SLOTS={
 symbols:["👗","👠","💄","🍒","⭐","💎"],
 mults:{"💎":50,"⭐":25,"👗":15,"👠":10,"💄":8,"🍒":5},
 spin:function(){var r=[],i;for(i=0;i<3;i++)r.push(SLOTS.symbols[Math.floor(Math.random()*SLOTS.symbols.length)]);return r},
 payout:function(bet,reels){
  if(!reels||reels.length<3)return 0;
  if(reels[0]===reels[1]&&reels[1]===reels[2])return bet*(SLOTS.mults[reels[0]]||0);
  if(reels[0]===reels[1])return bet*2;
  return 0},
 setReels:function(r){slotsNext=r.slice()}
};
window.SLOTS=SLOTS;
function slotsShow(reels){for(var i=0;i<3;i++){var el=$("#slotreel"+i);if(el)el.textContent=reels[i]}}
function slotsRender(){
 var sp=$("#slotsspin"),rb=$("#slotsrebet");
 if(sp)sp.disabled=slotsBusy;
 if(rb)rb.disabled=slotsBusy||casinoBalance()<1;
 var bi=$("#slotsbet");if(bi)bi.max=Math.max(1,Math.floor(casinoBalance()))}
function finishSlots(bet,reels){
 var ret=SLOTS.payout(bet,reels);
 if(ret>0)casinoPay(ret,"Slots win");
 slotsBusy=false;
 slotsShow(reels);
 var msg;
 if(reels[0]===reels[1]&&reels[1]===reels[2])msg="🎰 Three "+reels[0]+"! "+m2(ret)+" back on your "+m2(bet)+" bet ("+payRatio(ret,bet)+")!";
 else if(reels[0]===reels[1])msg="Two "+reels[0]+" match — "+m2(ret)+" back on your "+m2(bet)+" bet ("+payRatio(ret,bet)+")!";
 else msg="No match — you lose "+m2(bet)+".";
 var m=$("#slotsmsg");if(m)m.textContent=msg;
 if(ret>0&&animOn()){var r=$("#slotsspin").getBoundingClientRect();confetti(r.left+r.width/2,r.top+r.height/2)}
 slotsRender();renderCasinoBalances();renderBank()}
function slotsSpin(){
 if(slotsBusy)return;
 var bet=casinoValidateBet($("#slotsbet"));if(!bet)return;
 var reels=slotsNext?slotsNext.slice():SLOTS.spin();slotsNext=null;
 casinoCharge(bet,"Slots bet");
 store.set("vj_slots_lastbet",bet);
 slotsBusy=true;slotsRender();renderCasinoBalances();
 if(!animOn()){finishSlots(bet,reels);return}
 var token=++slotsToken;
 for(var i=0;i<3;i++){
  (function(i){
   var iv=setInterval(function(){var el=$("#slotreel"+i);if(el)el.textContent=SLOTS.symbols[Math.floor(Math.random()*SLOTS.symbols.length)]},80);
   setTimeout(function(){clearInterval(iv);var el=$("#slotreel"+i);if(el)el.textContent=reels[i];if(i===2&&token===slotsToken)finishSlots(bet,reels)},400*(i+1))})(i)}}
$("#slotsspin").onclick=slotsSpin;
$("#slotsrebet").onclick=slotsRebet;

/* ---- Coin Flip: call it, win pays 2x (bet back + the same again). ---- */
var coinNext=null,coinChoice="heads";
var COIN={
 flip:function(){return Math.random()<0.5?"heads":"tails"},
 payout:function(bet,win){return win?bet*2:0},
 setNext:function(r){coinNext=r}
};
window.COIN=COIN;
function coinRender(){
 var f=$("#coinflip"),rb=$("#coinrebet");
 if(f)f.disabled=coinBusy;
 if(rb)rb.disabled=coinBusy||casinoBalance()<1;
 $$("#coinchoice button").forEach(function(b){b.classList.toggle("on",b.dataset.c===coinChoice)});
 var bi=$("#coinbet");if(bi)bi.max=Math.max(1,Math.floor(casinoBalance()))}
$("#coinchoice").addEventListener("click",function(e){var b=e.target.closest("button");if(!b||coinBusy)return;coinChoice=b.dataset.c;coinRender()});
function coinFlip(){
 if(coinBusy)return;
 var bet=casinoValidateBet($("#coinbet"));if(!bet)return;
 var res=coinNext||COIN.flip();coinNext=null;
 casinoCharge(bet,"Coin flip bet");
 store.set("vj_coin_lastbet",bet);
 coinBusy=true;coinRender();renderCasinoBalances();
 var done=function(){
  var win=res===coinChoice,ret=COIN.payout(bet,win);
  if(ret>0)casinoPay(ret,"Coin flip win");
  coinBusy=false;
  var fc=$("#coinface");if(fc){fc.textContent=res==="heads"?"🪙 Heads":"🪙 Tails";fc.classList.remove("flipping")}
  var m=$("#coinmsg");if(m)m.textContent=win?("🪙 "+(res==="heads"?"Heads":"Tails")+" — "+m2(ret)+" back on your "+m2(bet)+" bet (2:1)!"):("🪙 "+(res==="heads"?"Heads":"Tails")+" — you lose "+m2(bet)+".");
  coinRender();renderCasinoBalances();renderBank()};
 if(!animOn()){done();return}
 var fc2=$("#coinface");if(fc2)fc2.classList.add("flipping");
 setTimeout(done,650)}
$("#coinflip").onclick=coinFlip;
$("#coinrebet").onclick=coinRebet;

/* ---- Dice: Over / Under 7 pays 1:1 (a 7 loses), Lucky 7 pays 4:1.
   payout() returns the total amount handed back (stake included). ---- */
var diceNext=null,diceChoice="over";
var DICE={
 faces:["⚀","⚁","⚂","⚃","⚄","⚅"],
 roll:function(){return[Math.floor(Math.random()*6)+1,Math.floor(Math.random()*6)+1]},
 payout:function(bet,choice,total){
  if(choice==="seven")return total===7?bet*5:0;
  if(choice==="over")return total>7?bet*2:0;
  if(choice==="under")return total<7?bet*2:0;
  return 0},
 setNext:function(r){diceNext=r.slice()}
};
window.DICE=DICE;
function diceRender(){
 var f=$("#diceroll"),rb=$("#dicerebet");
 if(f)f.disabled=diceBusy;
 if(rb)rb.disabled=diceBusy||casinoBalance()<1;
 $$("#dicechoice button").forEach(function(b){b.classList.toggle("on",b.dataset.c===diceChoice)});
 var bi=$("#dicebet");if(bi)bi.max=Math.max(1,Math.floor(casinoBalance()))}
function diceShow(d){
 var a=$("#dice1"),b=$("#dice2"),t=$("#dicetotal");
 if(a)a.textContent=DICE.faces[d[0]-1];
 if(b)b.textContent=DICE.faces[d[1]-1];
 if(t)t.textContent="Total "+(d[0]+d[1])}
$("#dicechoice").addEventListener("click",function(e){var b=e.target.closest("button");if(!b||diceBusy)return;diceChoice=b.dataset.c;diceRender()});
function diceRoll(){
 if(diceBusy)return;
 var bet=casinoValidateBet($("#dicebet"));if(!bet)return;
 var d=diceNext?diceNext.slice():DICE.roll();diceNext=null;
 var total=d[0]+d[1];
 casinoCharge(bet,"Dice bet");
 store.set("vj_dice_lastbet",bet);
 diceBusy=true;diceRender();renderCasinoBalances();
 var done=function(){
  var ret=DICE.payout(bet,diceChoice,total);
  if(ret>0)casinoPay(ret,"Dice win");
  diceBusy=false;
  diceShow(d);
  var lbl=diceChoice==="over"?"Over 7":diceChoice==="under"?"Under 7":"Lucky 7";
  var winPhrase=diceChoice==="seven"?lbl+"!":lbl+" wins!";
  var m=$("#dicemsg");if(m)m.textContent=ret>0?("🎲 "+total+" — "+winPhrase+" "+m2(ret)+" back on your "+m2(bet)+" bet ("+payRatio(ret,bet)+")!"):("🎲 "+total+" — "+lbl+" loses. You lose "+m2(bet)+".");
  diceRender();renderCasinoBalances();renderBank()};
 if(!animOn()){done();return}
 var iv=setInterval(function(){diceShow([1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6)])},90);
 setTimeout(function(){clearInterval(iv);done()},550)}
$("#diceroll").onclick=diceRoll;
$("#dicerebet").onclick=diceRebet;

/* ---- Daily bonus (Bank tab): $10 on day 1, +$1 per consecutive day,
   capped at $25. A missed day resets the streak to 1. Pure math on
   window.DAILY takes an injected date so the tests can time-travel. ---- */
var DAILY={
 amountFor:function(streak){return Math.min(25,10+Math.max(0,streak-1))},
 dayDiff:function(a,b){return Math.round((new Date(b+"T12:00:00")-new Date(a+"T12:00:00"))/86400000)},
 next:function(stored,todayStr){
  stored=stored||{lastClaim:"",streak:0};
  if(stored.lastClaim===todayStr)return{canClaim:false,streak:stored.streak||0,amount:0};
  var diff=stored.lastClaim?DAILY.dayDiff(stored.lastClaim,todayStr):null;
  var streak=(diff===1)?(stored.streak||0)+1:1;
  return{canClaim:true,streak:streak,amount:DAILY.amountFor(streak)}}
};
window.DAILY=DAILY;
function dailyStored(){var d=store.get("vj_daily",{});return d&&typeof d==="object"?d:{}}
function renderDaily(){
 var btn=$("#dailybtn"),msg=$("#dailymsg");
 if(!btn)return;
 var n=DAILY.next(dailyStored(),today());
 if(n.canClaim){btn.disabled=false;btn.textContent="🎁 Daily bonus (+$"+n.amount+")"}
 else{btn.disabled=true;btn.textContent="🎁 Daily bonus"}
 if(msg)msg.textContent=n.canClaim?(n.streak>1?("🔥 "+n.streak+"-day streak — claim $"+n.amount+" today!"):("Claim your $"+n.amount+" daily bonus!")):("Come back tomorrow — "+(dailyStored().streak||0)+"-day streak.")}
function dailyClaim(){
 var n=DAILY.next(dailyStored(),today());
 if(!n.canClaim){toast("Already claimed today — come back tomorrow");return}
 BK.tx.push({id:Date.now()+Math.random(),date:today(),type:"dep",amt:n.amount,cat:"Daily bonus",note:"Daily bonus — day "+n.streak+" streak"});
 store.set("vj_daily",{lastClaim:today(),streak:n.streak});
 saveBK();renderBank();
 toast("Daily bonus: +"+m2(n.amount)+" (day "+n.streak+" streak!)")}
$("#dailybtn").onclick=dailyClaim;

/* V16 #1: Complete the look — filter the grid to fits that share this fit's
   vibe and up to two of its colors, so you can build an outfit around it. */
function fitColors(o){return COLORS.filter(function(c){return hasColor(o,c)})}
function similarFit(o){
 var vk=["lounge","date night","cozy","casual","going out","dance","cooking"].find(function(k){return (o.vibe||"").toLowerCase().indexOf(k)>-1});
 var cols=fitColors(o).slice(0,2);
 if(!vk&&!cols.length)return toast("No similar fits found for Outfit "+o.n);
 clearFilters();
 if(vk){st.vibe=vk;var vc=$('#chips button[data-v="'+vk+'"]');if(vc)vc.classList.add("on")}
 st.c=cols;
 st.c.forEach(function(c){var bc=$('#chips button[data-c="'+c+'"]');if(bc)bc.classList.add("on")});
 apply();window.scrollTo(0,0);toast("Showing fits like Outfit "+o.n)}
/* V16 #2: Printable lookbook — print just your favorites (or everything shown
   if you have none), then put the filter back how it was. */
$("#printlook").onclick=function(){
 var hadFav=st.f.fav,restored=false;
 function restore(){if(restored)return;restored=true;if(FAV.length&&!hadFav){st.f.fav=false;var fc=$('#chips button[data-f="fav"]');if(fc)fc.classList.remove("on");apply()}}
 if(FAV.length&&!hadFav){st.f.fav=true;var fc2=$('#chips button[data-f="fav"]');if(fc2)fc2.classList.add("on");apply()}
 toast(FAV.length?("Printing your "+FAV.length+" favorites — pick Save as PDF for a PDF copy"):"No favorites yet — printing everything shown");
 try{window.print()}catch(e){}
 window.onafterprint=restore;setTimeout(restore,800)};
/* V17 #5: Compare two fits — pick any two cards, see them side by side. */
var CMP=[];
function toggleCmp(n){
 var i=CMP.indexOf(n);
 if(i>-1)CMP.splice(i,1);
 else{if(CMP.length===2){CMP.shift();toast("Compare holds 2 — the oldest was swapped out")}CMP.push(n)}
 paintCard(BY[n]);if(CMP.length===2)renderCmp();else $("#cmpov").hidden=true}
function renderCmp(){
 var el=$("#cmpin");if(!el)return;
 el.innerHTML='<div class="cmpcols">'+CMP.map(function(n){var o=BY[n];
  return '<div>'+phOrNone(o.imgs&&o.imgs[0],"",' alt="Outfit '+n+'"')+'<h3>Outfit '+n+'</h3><dl>'+
  [["top",o.top],["bottoms",o.bottoms],["shoes",o.shoes],["vibe",o.vibe],["value",o.value]].map(function(r){return "<dt>"+r[0]+":</dt><dd>"+esc(r[1])+"</dd>"}).join("")+"</dl></div>"}).join("")+"</div>";
 $("#cmpov").hidden=false}
$("#cmpov").addEventListener("click",function(e){
 if(!(e.target.matches(".x")||e.target.id==="cmpov"))return;
 this.hidden=true;var old=CMP.slice();CMP=[];old.forEach(function(n){paintCard(BY[n])})});
/* V17 #4: Outfit calendar — every month from the first fit to the last, one
   cell per day, filled where a fit was posted. Tap a day to jump to it. */
function calHTML(){
 var byDate={};O.forEach(function(o){(byDate[o.iso]=byDate[o.iso]||[]).push(o)});
 var isos=Object.keys(byDate).sort(),min=isos[0].slice(0,7),max=isos[isos.length-1].slice(0,7);
 var out='<div class="panel" style="margin-top:14px"><h2>🗓️ Outfit calendar</h2><p class="note">Every day a fit was posted — tap a day to jump to it.</p>';
 var y=+min.slice(0,4),m=+min.slice(5,7),ey=+max.slice(0,4),em=+max.slice(5,7);
 while(y<ey||(y===ey&&m<=em)){
  var k=y+"-"+("0"+m).slice(-2),days=new Date(y,m,0).getDate(),cells="";
  for(var d=1;d<=days;d++){
   var iso=k+"-"+("0"+d).slice(-2),fits=byDate[iso];
   cells+=fits?'<span class="cald on" data-go="'+fits[0].n+'" title="'+iso+': Outfit '+fits.map(function(f){return f.n}).join(", ")+'">'+d+"</span>":'<span class="cald">'+d+"</span>"}
  out+='<div class="calrow"><span class="calm">'+mLabel(k)+'</span><div class="cal">'+cells+"</div></div>";
  m++;if(m>12){m=1;y++}}
 return out+"</div>"}
/* V17 #6: Mix & Match — a top from one fit, bottoms from another, saved as a combo. */
var MIX=store.get("vj_mix",[]);
function mixHTML(){
 var tops=[],bots=[];
 O.forEach(function(o){if(tops.indexOf(o.top)<0)tops.push(o.top);if(bots.indexOf(o.bottoms)<0)bots.push(o.bottoms)});
 tops.sort();bots.sort();
 var list=MIX.length?'<ul class="inslist">'+MIX.map(function(m,i){return '<li><span><a data-go="'+m.topN+'">Outfit '+m.topN+' top</a> + <a data-go="'+m.botN+'">Outfit '+m.botN+' bottoms</a><br><span class="muted">'+esc(m.top)+' · '+esc(m.bottoms)+'</span></span><button class="ghost sm" data-mixdel="'+i+'">Delete</button></li>'}).join("")+"</ul>":'<p class="note">No combos saved yet.</p>';
 return '<div class="panel" style="margin-top:14px"><h2>🧩 Mix &amp; Match</h2><p class="note">Take a top from one fit and bottoms from another — save the combo and it lives here.</p>'+
 '<div class="frm"><select id="mixTop" aria-label="Top">'+tops.map(function(t){return "<option>"+esc(t)+"</option>"}).join("")+'</select>'+
 '<select id="mixBot" aria-label="Bottoms">'+bots.map(function(t){return "<option>"+esc(t)+"</option>"}).join("")+'</select>'+
 '<button id="mixsave" class="go">💾 Save combo</button></div><div id="mixprev"></div>'+list+"</div>"}
function mixPreview(){
 var t=$("#mixTop"),b=$("#mixBot"),el=$("#mixprev");if(!t||!b||!el)return;
 var to=O.find(function(o){return o.top===t.value}),bo=O.find(function(o){return o.bottoms===b.value});
 if(!to||!bo)return;
 el.innerHTML='<div class="cmpcols" style="margin-top:10px"><div>'+phOrNone(to.imgs&&to.imgs[0],"",' alt=""')+'<div class="note">Top: '+esc(to.top)+' — <a data-go="'+to.n+'">Outfit '+to.n+'</a></div></div><div>'+phOrNone(bo.imgs&&bo.imgs[0],"",' alt=""')+'<div class="note">Bottoms: '+esc(bo.bottoms)+' — <a data-go="'+bo.n+'">Outfit '+bo.n+'</a></div></div></div>'}
$("#insights").addEventListener("change",function(e){if(e.target.id==="mixTop"||e.target.id==="mixBot")mixPreview()});
$("#insights").addEventListener("click",function(e){
 if(e.target.id==="mixsave"){
  var t=$("#mixTop").value,b=$("#mixBot").value;
  var to=O.find(function(o){return o.top===t}),bo=O.find(function(o){return o.bottoms===b});
  if(MIX.some(function(m){return m.top===t&&m.bottoms===b}))return toast("That combo is already saved");
  MIX.push({top:t,bottoms:b,topN:to.n,botN:bo.n});store.set("vj_mix",MIX);renderInsights();toast("Combo saved")}
 else if(e.target.dataset.mixdel){MIX.splice(+e.target.dataset.mixdel,1);store.set("vj_mix",MIX);renderInsights();toast("Combo deleted")}});
function download(name,text,type){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:type||"application/json"}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1000)}
var expBtn=$("#exp");if(expBtn)expBtn.onclick=function(){download("outfits.json",JSON.stringify(O,null,1),"application/json");toast("Downloaded outfits.json ("+O.length+" fits)")};
/* V7: import added outfits back from an export (the Bank already had this; outfits did not, so an export was a one-way backup). Accepts a full "Export outfits JSON" file (157 + added), a single outfit JSON, or {outfits:[...]}. A fit already here with the same top + bottoms is skipped, a number clash with a different fit gets the next free number. Shared with the V8 backup restore, so both paths follow the same rules. Returns {imp, skip}. */
function importAddedList(list){
 var have={};O.forEach(function(o){have[o.n]=1});var added=getAdded();added.forEach(function(a){if(a&&a.n)have[a.n]=1});var next=Math.max.apply(null,O.map(function(o){return o.n}).concat(added.map(function(a){return a.n||0})))+1,imp=0,skip=0;
 list.forEach(function(c){if(!c||!c.top||!c.bottoms||!c.iso)return skip++;
  var n=+c.n||0;
  if(!n)n=next++;
  else if(have[n]){var ex=BY[n]||added.filter(function(x){return +x.n===n})[0];if(ex&&String(ex.top)===String(c.top)&&String(ex.bottoms)===String(c.bottoms))return skip++;n=next++}
  var o={n:n,date:String(c.date||""),day:String(c.day||""),iso:String(c.iso),cap:String(c.cap||""),top:String(c.top),bottoms:String(c.bottoms),shoes:String(c.shoes||"White Air Force 1s (styled, not visible)"),sug:1,socks:String(c.socks||"White ankle socks (styled, not visible)"),ssug:1,hair:String(c.hair||""),bra:String(c.bra||""),bsug:1,panties:String(c.panties||""),psug:1,acc:String(c.acc||"None visible"),value:String(c.value||"$40–70"),vibe:String(c.vibe||""),weather:String(c.weather||""),imgs:Array.isArray(c.imgs)?c.imgs.filter(function(x){return x}):[],songs:Array.isArray(c.songs)?c.songs:[],covers:Array.isArray(c.covers)?c.covers:[],rep:Array.isArray(c.rep)?c.rep:[]};
  if(!o.bra||!o.panties)return skip++;
  added.push(o);have[n]=1;imp++});
 if(imp)store.set("vj_added",added);
 return{imp:imp,skip:skip}}
var impBtn=$("#imp");if(impBtn)impBtn.onclick=function(){$("#ofile").click()};
var ofile=$("#ofile");if(ofile)ofile.onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();
 r.onload=function(){try{var d=JSON.parse(r.result);var list=Array.isArray(d)?d:(d&&Array.isArray(d.outfits)?d.outfits:(d&&d.n?[d]:null));if(!list)throw 0;
  var res=importAddedList(list);
  if(!res.imp){toast(res.skip?"Nothing new to import — those outfits are already here":"That file has no added outfits to import");return}
  toast("Imported "+res.imp+" added outfit"+(res.imp>1?"s":"")+(res.skip?" ("+res.skip+" skipped)":"")+" — reloading");setTimeout(function(){location.reload()},700)}catch(e){toast("That file isn’t an outfits export")}};
 r.readAsText(f);this.value=""};
/* V8: backup / restore everything. V7's import only brought back added outfits — favorites (vj_fav) and the Bank (vj_bank) were still stuck in the old browser, and the Bank's own export was a second, separate file. One backup file now holds all three, with internal fields (_v, _added) stripped, so a fresh browser comes back exactly as it was. Restore reuses importAddedList for outfits, keeps only favorites that exist after the merge, and replaces the Bank only with a valid one (asking first if that would wipe a Bank that already has transactions; an empty backup Bank never wipes the current one). */
function cleanAdded(o){var c={};["n","date","day","iso","cap","top","bottoms","shoes","sug","socks","ssug","hair","bra","bsug","panties","psug","acc","value","vibe","weather","imgs","songs","covers","rep"].forEach(function(k){if(o[k]!==undefined)c[k]=o[k]});return c}
function cleanBank(b){if(!b||!Array.isArray(b.tx))return null;return{tx:b.tx.filter(function(t){return t&&(t.type==="dep"||t.type==="wd")&&+t.amt>0}).map(function(t){return{id:t.id||Date.now()+Math.random(),date:String(t.date||today()),type:t.type,amt:r2(+t.amt),cat:String(t.cat||"Other"),note:String(t.note||""),exp:t.exp?1:undefined,fit:t.fit?+t.fit:undefined,est:t.est?r2(+t.est):undefined}}),goal:{name:String((b.goal||{}).name||""),amt:+((b.goal||{}).amt)||0}}}
var bkupBtn=$("#bkup");if(bkupBtn)bkupBtn.onclick=function(){var b={app:"victoria-jaimes-outfits",version:12,exported:today(),added:getAdded().map(cleanAdded),favorites:FAV.slice(),want:WANT.slice(),notes:NOTES,worn:WORN,bank:cleanBank(BK)};download("victoria-backup-"+today()+".json",JSON.stringify(b,null,1),"application/json");toast("Backed up "+b.added.length+" added outfit"+(b.added.length===1?"":"s")+", "+b.favorites.length+" favorite"+(b.favorites.length===1?"":"s")+", "+b.want.length+" wanted, "+Object.keys(NOTES).length+" notes, "+Object.keys(WORN).length+" worn counts, Bank "+m2(bal()))};
var brstBtn=$("#brst");if(brstBtn)brstBtn.onclick=function(){$("#bkfile").click()};
var bkfile=$("#bkfile");if(bkfile)bkfile.onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();
 r.onload=function(){try{var d=JSON.parse(r.result);
  if(!d||typeof d!=="object")throw 0;
  if(Array.isArray(d)||Array.isArray(d.outfits)||d.n){toast("That’s an outfits export, not a backup — use “⬆ Import added outfits” for that");return}
  if(!Array.isArray(d.added)&&!Array.isArray(d.favorites)&&!Array.isArray(d.want)&&!d.notes&&!d.worn&&!d.bank){toast("That file isn’t a backup");return}
  var parts=[];
  var res=Array.isArray(d.added)?importAddedList(d.added):{imp:0,skip:0};
  if(res.imp)parts.push(res.imp+" added outfit"+(res.imp>1?"s":""));
  if(Array.isArray(d.favorites)){var valid={};O.forEach(function(o){valid[o.n]=1});getAdded().forEach(function(a){if(a&&a.n)valid[a.n]=1});FAV=d.favorites.map(function(n){return +n}).filter(function(n){return valid[n]});FAV=FAV.filter(function(n,i){return FAV.indexOf(n)===i});store.set("vj_fav",FAV);parts.push(FAV.length+" favorite"+(FAV.length===1?"":"s"))}
  if(Array.isArray(d.want)){var valid2={};O.forEach(function(o){valid2[o.n]=1});getAdded().forEach(function(a){if(a&&a.n)valid2[a.n]=1});WANT=d.want.map(function(n){return +n}).filter(function(n){return valid2[n]});WANT=WANT.filter(function(n,i){return WANT.indexOf(n)===i});store.set("vj_want",WANT);parts.push(WANT.length+" wanted")}
  if(d.notes&&typeof d.notes==="object"){var valid3={};O.forEach(function(o){valid3[o.n]=1});getAdded().forEach(function(a){if(a&&a.n)valid3[a.n]=1});NOTES={};Object.keys(d.notes).forEach(function(k){if(valid3[+k]&&typeof d.notes[k]==="string"&&d.notes[k].trim())NOTES[+k]=d.notes[k].slice(0,200)});store.set("vj_notes",NOTES);parts.push(Object.keys(NOTES).length+" notes")}
  if(d.worn&&typeof d.worn==="object"){var valid4={};O.forEach(function(o){valid4[o.n]=1});getAdded().forEach(function(a){if(a&&a.n)valid4[a.n]=1});WORN={};Object.keys(d.worn).forEach(function(k){var c=+d.worn[k];if(valid4[+k]&&c>0)WORN[+k]=Math.min(999,Math.floor(c))});store.set("vj_worn",WORN);parts.push(Object.keys(WORN).length+" worn counts")}
  var nb=cleanBank(d.bank);
  if(nb){if(BK.tx.length&&nb.tx.length&&confirm("Restore will replace your current Bank ("+BK.tx.length+" transactions, "+m2(bal())+") with the backup’s "+nb.tx.length+" transactions. Continue?")){BK=nb;saveBK();parts.push("Bank ("+nb.tx.length+" transactions)")}else if(!BK.tx.length){BK=nb;saveBK();parts.push("Bank ("+nb.tx.length+" transactions)")}}
  if(!parts.length){toast("Nothing to restore — that backup is empty");return}
  toast("Restored "+parts.join(", ")+" — reloading");setTimeout(function(){location.reload()},700)}catch(e){toast("That file isn’t a backup")}};
 r.readAsText(f);this.value=""};
var uwBtn=$("#uw");if(uwBtn)uwBtn.onclick=function(){var s=shownFits();if(!s.length)return toast("No fits shown");copy(s.map(function(o){return "Outfit "+o.n+": bra: "+stripGuess(o.bra||"—")+"; panties: "+stripGuess(o.panties||"—")}).join("\n"),"Copied underwear for "+s.length+" fits")};

function renderStats(){
 var el=$("#stats");if(!el)return;
 var mid=O.reduce(function(a,o){return a+o._v.mid},0);
 var th=O.filter(function(o){return (o.panties||"").indexOf("thong")>-1}).length;
 var la=O.filter(function(o){return ((o.bra||"")+" "+(o.panties||"")).indexOf("lace")>-1}).length;
 el.innerHTML="<span>💰 Wardrobe <b>"+money(Math.round(mid))+"</b></span><span>📊 Avg <b>"+money(Math.round(mid/O.length))+"</b> / fit</span><span>👙 <b>"+th+"</b> thongs</span><span>💕 <b>"+la+"</b> lace</span><span>⭐ <b>"+FAV.length+"</b> favorites</span><span>💭 <b>"+WANT.length+"</b> wanted</span>"}
renderStats();
/* ---------- navigate ---------- */
function goTo(n){
 tab("o");var c=CARDS[n];if(!c)return;noteRecent(n);
 if(c.hidden){clearFilters()}
 requestAnimationFrame(function(){c.scrollIntoView({behavior:"smooth",block:"center"})});
 c.classList.add("flash");setTimeout(function(){c.classList.remove("flash")},1800);
 try{history.replaceState(null,"","#o"+n)}catch(e){}}
function hashGo(){var m=/^#o(\d+)$/.exec(location.hash);if(m&&CARDS[+m[1]]){goTo(+m[1])}}
window.addEventListener("hashchange",hashGo);

/* ---------- favorites / buy ---------- */
function toggleFav(n){var i=FAV.indexOf(n);if(i<0)FAV.push(n);else FAV.splice(i,1);store.set("vj_fav",FAV);paintCard(BY[n]);renderStats();toast(i<0?"Added to favorites":"Removed from favorites");if(st.f.fav)apply()}
function toggleWant(n){var i=WANT.indexOf(n);if(i<0)WANT.push(n);else WANT.splice(i,1);store.set("vj_want",WANT);paintCard(BY[n]);renderStats();renderBank();toast(i<0?"Added to your wishlist":"Removed from your wishlist");if(st.f.want)apply()}
function buyFit(o){
 var t=owned(o.n);
 if(t){if(confirm("Return Outfit "+o.n+" for a "+m2(t.amt)+" refund?")){BK.tx=BK.tx.filter(function(x){return x!==t});saveBK();paintCard(o);renderBank();toast("Refunded "+m2(t.amt))}return}
 var p=price(o);
 if(bal()<p)return toast("Not enough in the bank ("+m2(bal())+" — needs "+m2(p)+")");
 if(!confirm("Buy Outfit "+o.n+" for "+m2(p)+"?"))return;
 var ap=null;
 try{ap=window.prompt("Actual price paid for Outfit "+o.n+"? (blank = the "+m2(p)+" estimate)","")}catch(e){ap=null}
 var paid=(ap&&+ap>0)?r2(+ap):p;
 if(bal()<paid)return toast("Not enough in the bank ("+m2(bal())+" — needs "+m2(paid)+")");
 BK.tx.push({id:Date.now()+Math.random(),date:today(),type:"wd",amt:paid,cat:"Outfit",note:"Outfit "+o.n+" · "+o.top.slice(0,40),fit:o.n,est:p});
 var wi=WANT.indexOf(o.n);if(wi>-1){WANT.splice(wi,1);store.set("vj_want",WANT)}
 saveBK();paintCard(o);renderBank();renderStats();toast("Bought Outfit "+o.n+" for "+m2(paid)+(paid!==p?" (est. "+m2(p)+")":""));
 var bb=CARDS[o.n]&&CARDS[o.n].querySelector(".buy");
 if(bb){var r=bb.getBoundingClientRect();confetti(r.left+r.width/2,r.top+r.height/2)}}

/* ---------- lightbox ---------- */
var lb={list:[],k:0};
function lbShow(){if(!lb.list.length)return;var e=lb.list[lb.k];if(!e||!e[0].imgs||!e[0].imgs[e[1]])return;setPhoto($("#lbimg"),e[0].imgs[e[1]]);$("#lbimg").setAttribute("aria-label","Outfit "+e[0].n+" — photo "+(e[1]+1)+" of "+e[0].imgs.length);$("#lbc").textContent="Outfit "+e[0].n+" · photo "+(e[1]+1)+"/"+e[0].imgs.length+"   ("+(lb.k+1)+" of "+lb.list.length+") — Hair: "+(e[0].hair||"Hair not visible in photo")}
function openLB(o,i){
 if(!o||!o.imgs||!o.imgs.length)return toast("No photo on this fit");
 noteRecent(o.n);
 lb.list=[];lb.k=0;
 shownFits().forEach(function(x){(x.imgs||[]).forEach(function(p,j){if(x===o&&j===i)lb.k=lb.list.length;lb.list.push([x,j])})});
 if(!lb.list.length)return;
 lbShow();$("#lb").hidden=false}
function stepLB(d){if(!lb.list.length)return;lb.k=(lb.k+d+lb.list.length)%lb.list.length;lbShow()}
$("#lb").addEventListener("click",function(ev){var t=ev.target;if(t.matches(".pv"))stepLB(-1);else if(t.matches(".nx"))stepLB(1);else if(t.matches(".x")||t.id==="lb"){slideStop();this.hidden=true}else if(t.matches("#lbimg"))stepLB(1)});
/* V18 #7: Slideshow — open the lightbox and let it play through the fits. */
var slideTimer=null;
function slideStop(){if(slideTimer){clearInterval(slideTimer);slideTimer=null}var p=$("#lbplay");if(p)p.textContent="▶"}
function slideStart(){slideStop();slideTimer=setInterval(function(){stepLB(1)},3000);var p=$("#lbplay");if(p)p.textContent="❚❚"}
$("#slideshow").onclick=function(){var s=shownFits().filter(function(o){return o.imgs&&o.imgs.length});if(!s.length)return toast("No photos in the fits shown");openLB(s[0],0);slideStart()};
$("#lbplay").onclick=function(){if(slideTimer)slideStop();else slideStart()};
(function(){var x0=null;var l=$("#lb");
 l.addEventListener("touchstart",function(e){x0=e.touches[0].clientX},{passive:true});
 l.addEventListener("touchend",function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>50){stepLB(dx<0?1:-1);e.preventDefault()}})})();
document.addEventListener("keydown",function(e){
 if(!$("#lb").hidden){if(e.key==="Escape"){slideStop();$("#lb").hidden=true}else if(e.key==="ArrowLeft")stepLB(-1);else if(e.key==="ArrowRight")stepLB(1);return}
 var tg=(e.target.tagName||"").toLowerCase();
 if(e.key==="Escape"&&!$("#shortcuts").hidden){toggleShortcuts(false);return}
 if(e.key==="Escape"&&!$("#wheelov").hidden){closeWheel();return}
 if(e.key==="Escape"&&!$("#bjov").hidden){closeBJ();return}
 if(!$("#bjov").hidden){
  /* V38: hub shortcuts — H/S/D in the blackjack tab, R rebet/deal on any
     casino tab. Never fire while typing in a bet input or the search box. */
  var hk=(e.key||"").toLowerCase();
  if(tg!=="input"&&tg!=="textarea"&&tg!=="select"){
   if(hk==="h"&&casinoTabName==="bj"){e.preventDefault();bjHit();return}
   if(hk==="s"&&casinoTabName==="bj"){e.preventDefault();bjStand();return}
   if(hk==="d"&&casinoTabName==="bj"){e.preventDefault();bjDouble();return}
   if(hk==="r"){e.preventDefault();casinoRebet();return}}
  return}
 if(e.key==="Escape"&&MENU.open){closeMenu(true);return}
 if(e.key==="Escape"&&$("#q").value){$("#q").value="";st.q="";apply();return}
 if(e.key==="/"&&tg!=="input"&&tg!=="textarea"&&tg!=="select"){e.preventDefault();tab("o");$("#q").focus()}
 else if(e.key==="r"&&tg!=="input"&&tg!=="textarea"&&tg!=="select"){e.preventDefault();var b=$("#rand");if(b)b.click()}
 else if(e.key==="?"&&tg!=="input"&&tg!=="textarea"&&tg!=="select"){e.preventDefault();toggleShortcuts()}
 else if(e.key==="f"&&tg!=="input"&&tg!=="textarea"&&tg!=="select"){var fc=$('#chips button[data-f="fav"]');if(fc)fc.click()}
 else if(e.key==="w"&&tg!=="input"&&tg!=="textarea"&&tg!=="select"){var wc=$('#chips button[data-f="want"]');if(wc)wc.click()}
 else if((e.key==="c"||e.key==="C")&&tg!=="input"&&tg!=="textarea"&&tg!=="select"&&!e.ctrlKey&&!e.metaKey){e.preventDefault();clearFilters();toast("Filters cleared")}});

grid.addEventListener("keydown",function(ev){if(ev.key!=="Enter"&&ev.key!==" ")return;var t=ev.target;if(!t.matches||!t.matches(".m"))return;ev.preventDefault();var c=t.closest(".card");if(!c)return;openLB(BY[+c.id.slice(1)],+t.dataset.i||0)});
grid.addEventListener("click",function(ev){
 var t=ev.target,c=t.closest(".card");if(!c)return;var o=BY[+c.id.slice(1)];
 if(t.matches(".m"))openLB(o,+t.dataset.i||0);
 else if(t.matches(".ths .ph")){var m=c.querySelector(".m");if(!m||!o.imgs)return;setPhoto(m,o.imgs[+t.dataset.i]);m.dataset.i=t.dataset.i;$$(".ths .ph",c).forEach(function(x){x.classList.toggle("on",x===t)})}
 else if(t.matches(".deladded")){if(confirm("Delete Outfit "+o.n+"? This removes the outfit you added in this browser.")){var _a=[];try{_a=JSON.parse(localStorage.getItem("vj_added")||"[]")}catch(e){_a=[]}store.set("vj_added",_a.filter(function(x){return x.n!==o.n}));purgeFit(o.n);location.reload()}}
 else if(t.matches(".copyfit"))copy(fitText(o));
 else if(t.matches(".copylook"))copy(lookText(o),"Copied look for Outfit "+o.n);
 else if(t.matches(".star"))toggleFav(o.n);
 else if(t.matches(".want"))toggleWant(o.n);
 else if(t.matches(".similar"))similarFit(o);
 else if(t.matches(".cmp"))toggleCmp(o.n);
 else if(t.matches(".share"))shareCard(o);
 else if(t.matches(".note"))noteFit(o);
 else if(t.matches(".sel"))toggleSel(o.n);
 else if(t.matches(".wornbtn"))wornFit(o);
 else if(t.matches(".cov"))setCover(o.n);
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
  return '<li data-c="'+esc(sgText(s))+'"><span><b>'+esc(s[0])+"</b>"+badge(s)+(s[1]?"<small>"+esc(s[1])+"</small>":"")+'</span><span class="rf"><button class="ghost sm preview" data-title="'+esc(s[0])+'" data-artist="'+esc(s[1]||"")+'">▶ Preview</button>'+ref(SG[k].n)+ext(sgText(s).replace(/\s*\(cut off\)|…/g,""))+"</span></li>"}).join("")||'<li class="none">No songs match.</li>';
 var cs=CV.filter(function(c){return!q||c[0].toLowerCase().indexOf(q)>-1});
 $("#cover").innerHTML=cs.map(function(c){return '<li data-c="'+esc(c[0])+'"><span><b>'+esc(c[0])+'</b></span><span class="rf">'+ref([c[1]])+ext(c[0].replace(/\s*\(.*?\)/g,""))+"</span></li>"}).join("")}
/* V25: Song previews that actually work. The old version searched iTunes with
   the raw "Title — Artist" text and played whatever came back first, so
   cut-off names ("The… (artist cut off)") poisoned the search, "WPB" played a
   Post Malone song, and TikTok "Original sound" entries never matched anything.
   Now the query is cleaned, results are scored against the real title/artist
   (wrong matches are rejected), iTunes is tried first and Deezer second, and
   the player is started with an explicit play() instead of relying on autoplay
   after an async fetch. */
function cleanQ(s){return (s||"").replace(/…/g,"").replace(/\([^)]*cut off[^)]*\)/g,"").replace(/\s+/g," ").trim()}
function cleanArtist(s){if(!s)return "";if(/cut off|…/.test(s))return "";return cleanQ(s)}
function normT(s){return (s||"").toLowerCase().replace(/[’']/g,"'").replace(/\(feat[^)]*\)/g,"").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim()}
function scoreIt(res,title,artist){
 var rt=normT(res.trackName),ra=normT(res.artistName),t=normT(title),a=normT(artist),sc=0;
 if(t){if(rt===t)sc+=10;else if(rt.indexOf(t)===0||t.indexOf(rt)===0)sc+=6;else if(rt.indexOf(t)>-1)sc+=4}
 if(a){if(ra===a)sc+=6;else if(ra.indexOf(a)>-1||a.indexOf(ra)>-1)sc+=3}
 return sc}
function itunesPreview(title,artist){
 var terms=[];if(artist)terms.push(title+" "+artist);terms.push(title);
 var chain=Promise.resolve(null);
 terms.forEach(function(term){
  chain=chain.then(function(found){if(found)return found;
   return fetch("https://itunes.apple.com/search?term="+encodeURIComponent(term)+"&media=music&limit=5").then(function(r){return r.json()}).then(function(d){
    var best=null,bs=0;((d&&d.results)||[]).forEach(function(r){if(!r.previewUrl)return;var s=scoreIt(r,title,artist);if(s>bs){bs=s;best=r}});
    return (best&&bs>=6)?{previewUrl:best.previewUrl,trackName:best.trackName,artistName:best.artistName,src:"iTunes"}:null}).catch(function(){return null})})});
 return chain}
function deezerPreview(title,artist){
 return new Promise(function(resolve){
  var cb="dz"+Date.now()+Math.floor(Math.random()*1e6),done=false;
  function fin(v){if(done)return;done=true;try{delete window[cb]}catch(e){}if(scr.parentNode)scr.parentNode.removeChild(scr);resolve(v)}
  var scr=document.createElement("script");
  window[cb]=function(d){var best=null,bs=0;((d&&d.data)||[]).forEach(function(r){if(!r.preview)return;var s=scoreIt({trackName:r.title,artistName:r.artist&&r.artist.name},title,artist);if(s>bs){bs=s;best=r}});
   fin((best&&bs>=6)?{previewUrl:best.preview,trackName:best.title,artistName:best.artist.name,src:"Deezer"}:null)};
  scr.onerror=function(){fin(null)};
  scr.src="https://api.deezer.com/search?q="+encodeURIComponent(title+(artist?" "+artist:""))+"&output=jsonp&callback="+cb;
  setTimeout(function(){fin(null)},8000);
  document.head.appendChild(scr)})}
function previewSong(btn){
 var li=btn.closest("li"),box=li&&li.querySelector(".prevbox");
 if(box){var au0=box.querySelector("audio");if(au0)au0.pause();box.remove();btn.textContent="▶ Preview";return}
 if(btn.textContent==="Searching…")return; /* a search is already running for this song */
 /* only one preview plays at a time — stop any other song first */
 $$(".prevbox").forEach(function(bx){var a=bx.querySelector("audio");if(a)a.pause();bx.remove()});
 $$("#s .preview").forEach(function(b){if(b!==btn)b.textContent="▶ Preview"});
 var title=cleanQ(btn.dataset.title),artist=cleanArtist(btn.dataset.artist);
 if(title==="Original sound"){
  toast("TikTok sounds don’t have previews — searching YouTube instead");
  window.open("https://www.youtube.com/results?search_query="+encodeURIComponent("tiktok "+artist+" original sound"),"_blank");
  return}
 btn.textContent="Searching…";
 itunesPreview(title,artist).then(function(res){return res||deezerPreview(title,artist)}).then(function(res){
  if(!li||!document.contains(btn)||btn.textContent!=="Searching…")return; /* the row went away, or another preview took over */
  if(!res){btn.textContent="▶ Preview";toast("No preview found — tap the ↗ link to search it on YouTube");return}
  var div=document.createElement("div");div.className="prevbox";
  div.innerHTML='<audio controls preload="auto" src="'+res.previewUrl+'"></audio><small class="note">'+esc(res.trackName||title)+" — "+esc(res.artistName||artist)+" · "+res.src+' preview</small><button class="ghost sm prevx" aria-label="Close preview">✕</button>';
  li.appendChild(div);btn.textContent="⏸ Preview";
  var au=div.querySelector("audio");
  try{var pr=au.play();if(pr&&pr.catch)pr.catch(function(){})}catch(e){}
  div.querySelector(".prevx").onclick=function(){au.pause();div.remove();btn.textContent="▶ Preview"}}).catch(function(){btn.textContent="▶ Preview";toast("Couldn’t reach the preview service")})}
$("#sq").oninput=function(){sst.q=this.value;renderSongs()};
$("#ssort").onchange=function(){sst.sort=this.value;renderSongs()};
$("#cs").onclick=function(){copy(sgKeys.map(function(k){return sgText(SG[k].s)}).join("\n"),"Copied "+sgKeys.length+" songs")};
$("#s").addEventListener("click",function(ev){var t=ev.target;
 if(t.matches(".preview")){previewSong(t);return}
 if(t.closest(".prevbox"))return;
 if(t.closest("a.ext"))return;
 if(t.dataset.go){ev.stopPropagation();goTo(+t.dataset.go)}
 else{var li=t.closest("li");if(li&&li.dataset.c)copy(li.dataset.c)}});

/* ---------- bank ---------- */
/* V9: the Bank is simpler now — Withdraw is just taking cash out (the spending
   categories moved to Expenses below), and Expenses is one form: amount +
   category + note, always today, always from your Bank. No Cash/Bank choice,
   no date to pick, no second form — that's the whole point vs Lucia's version. */
var CATS={dep:["Allowance","Gift","Job","Refund","Other"],wd:["Cash out","Other"]};
var EXPCATS=["Food","Clothes","Jewelry","Beauty","Rent / Bills","Fun / Nightlife","Travel","Other"];
function fillCats(){$("#bcat").innerHTML=CATS[$("#btype").value].map(function(c){return "<option>"+c+"</option>"}).join("")}
function fillExpCats(){$("#ecat").innerHTML=EXPCATS.map(function(c){return "<option>"+c+"</option>"}).join("")}
function addExpense(amt,cat,note){
 amt=r2(+amt);if(!(amt>0)){toast("Enter an amount above $0");return false}
 if(amt>1e9)return toast("That’s a lot. Try a smaller number"),false;
 if(amt>bal())return toast("Not enough in the bank ("+m2(bal())+" — needs "+m2(amt)+")"),false;
 BK.tx.push({id:Date.now()+Math.random(),date:today(),type:"wd",amt:amt,cat:cat,note:note||"",exp:1});
 saveBK();renderBank();return true}
function addTx(type,amt,cat,note,date){
 amt=r2(+amt);if(!(amt>0)){toast("Enter an amount above $0");return false}
 if(amt>1e9)return toast("That’s a lot. Try a smaller number"),false;
 if(type==="wd"&&amt>bal())return toast("Not enough in the bank ("+m2(bal())+")"),false;
 BK.tx.push({id:Date.now()+Math.random(),date:date||today(),type:type,amt:amt,cat:cat,note:note||""});
 saveBK();renderBank();return true}
function renderBank(){
 renderDaily();
 var b=bal(),inn=0,out=0,expT=0,expN=0,expBy={};BK.tx.forEach(function(t){if(t.type==="dep")inn+=t.amt;else out+=t.amt;if(t.exp){expT+=t.amt;expN++;expBy[t.cat||"Other"]=(expBy[t.cat||"Other"]||0)+t.amt}});
 $("#bbal").textContent=m2(b);$("#bbal").style.color=b<0?"var(--bad)":"";
 $("#bsum").textContent=BK.tx.length?"In "+m2(r2(inn))+" · Out "+m2(r2(out))+(expT?" · Expenses "+m2(r2(expT)):"")+" · "+BK.tx.length+" transaction"+(BK.tx.length>1?"s":""):"No transactions yet. Add a deposit to get started.";
 /* expenses: total + per-category, so you can see where the money went at a glance */
 var es=$("#bexp-stats");
 if(es){var ek=Object.keys(expBy).sort(function(a,c){return expBy[c]-expBy[a]}),mx=ek.length?expBy[ek[0]]:1;
  es.innerHTML=expN?'<div class="stats"><div class="stat"><span>Spent on expenses</span><b>'+m2(r2(expT))+'</b><small class="note">'+expN+' expense'+(expN===1?"":"s")+'</small></div><div class="stat"><span>Biggest category</span><b>'+esc(ek[0])+'</b><small class="note">'+m2(r2(expBy[ek[0]]))+'</small></div></div>'+
  ek.map(function(k){return '<div class="mrow"><span>'+esc(k)+'</span><i style="width:'+Math.max(2,expBy[k]/mx*100)+'%"></i><span>'+money(Math.round(expBy[k]))+"</span></div>"}).join(""):'<p class="note">No expenses yet — log your first one above.</p>'}
 /* goal */
 var g=BK.goal,gh="";
 if(document.activeElement!==$("#gname"))$("#gname").value=g.name||"";
 if(document.activeElement!==$("#gamt"))$("#gamt").value=g.amt||"";
 if(g.amt>0){var p=Math.max(0,Math.min(100,b/g.amt*100));gh='<div class="prog"><i style="width:'+p+'%"></i></div><small class="note">'+esc(g.name||"Goal")+": "+m2(Math.max(b,0))+" of "+m2(g.amt)+" ("+Math.floor(p)+"%)"+(b>=g.amt?" — goal reached! 🎉":" · "+m2(g.amt-b)+" to go")+"</small>"}
 $("#bgoal").innerHTML=gh;
 /* wardrobe */
 var lo=0,hi=0,mid=0,mo={};O.forEach(function(o){lo+=o._v.lo;hi+=o._v.hi;mid+=o._v.mid;var k=o.iso.slice(0,7);mo[k]=(mo[k]||0)+o._v.mid});
 var asc=O.slice().sort(SORTS.lo),cheap=asc[0],top=asc[asc.length-1];
 var spent=0,own=0,estT=0;BK.tx.forEach(function(t){if(t.fit){spent+=t.amt;own++;estT+=(t.est||t.amt)}});
 var rem=b,cnt=0;asc.forEach(function(o){if(owned(o.n))return;if(rem>=price(o)){rem-=price(o);cnt++}});
 var mk=Object.keys(mo).sort(),mx=mk.length?Math.max.apply(null,mk.map(function(k){return mo[k]})):1;
 $("#bwar").innerHTML='<div class="stats">'+
  '<div class="stat"><span>Total (midpoint)</span><b>'+money(mid)+'</b><small class="note">'+money(lo)+" – "+money(hi)+"</small></div>"+
  '<div class="stat"><span>Average fit</span><b>'+money(Math.round(mid/O.length))+'</b><small class="note">'+O.length+" fits</small></div>"+
  '<div class="stat"><span>Priciest fit</span><b>'+esc(top.value)+'</b><a data-go="'+top.n+'">Outfit '+top.n+"</a></div>"+
  '<div class="stat"><span>Cheapest fit</span><b>'+esc(cheap.value)+'</b><a data-go="'+cheap.n+'">Outfit '+cheap.n+"</a></div>"+
  '<div class="stat"><span>Bought so far</span><b>'+own+' fit'+(own===1?"":"s")+'</b><small class="note">'+m2(r2(spent))+" spent"+(estT!==spent?" · est. "+m2(r2(estT)):"")+"</small></div>"+
  '<div class="stat"><span>Balance covers</span><b>'+cnt+' more fit'+(cnt===1?"":"s")+'</b><small class="note">cheapest first</small></div>'+
  '<div class="stat"><span>Underwear</span><b>'+O.filter(function(o){return (o.panties||"").indexOf("thong")>-1}).length+' thongs</b><small class="note">'+O.filter(function(o){return ((o.bra||"")+" "+(o.panties||"")).indexOf("lace")>-1}).length+' lace · '+O.filter(function(o){return ((o.bra||"")+" "+(o.panties||"")).indexOf("cotton")>-1}).length+' cotton</small></div></div>'+
  mk.map(function(k){return '<div class="mrow"><span>'+mLabel(k)+'</span><i style="width:'+Math.max(2,mo[k]/mx*100)+'%"></i><span>'+money(Math.round(mo[k]))+"</span></div>"}).join("");
 /* ledger with running balance */
 var run=0,asc2=BK.tx.map(function(t,i){return{t:t,i:i}}).sort(function(a,b){return a.t.date<b.t.date?-1:a.t.date>b.t.date?1:a.i-b.i});
 asc2.forEach(function(x){run=r2(run+(x.t.type==="dep"?x.t.amt:-x.t.amt));x.run=run});
 $("#bledger").innerHTML=asc2.length?asc2.reverse().map(function(x){var t=x.t;
  return '<li><span><b>'+esc(t.cat||"")+"</b>"+(t.exp?' <small class="tag">expense</small>':"")+(t.fit?' <small class="tag">Outfit '+t.fit+"</small>":"")+(t.note?" · "+esc(t.note):"")+'</span><span class="amt '+t.type+'">'+(t.type==="dep"?"+":"−")+m2(t.amt)+'</span><button class="rm" data-del="'+t.id+'" title="Delete'+(t.exp?" — refunds the expense":"")+'" aria-label="Delete">✕</button><small>'+esc(t.date)+" · balance "+m2(x.run)+"</small></li>"}).join(""):'<li class="none">Nothing here yet.</li>';
 /* wishlist: what you want next, what it costs, and whether the bank covers it */
 var wb=$("#bwant");
 if(wb){var wl=WANT.map(function(n){return BY[n]}).filter(Boolean);
  if(!wl.length)wb.innerHTML='<p class="note">Nothing wanted yet — tap 💭 Want on any card and it lands here with its price.</p>';
  else{var tot=wl.reduce(function(a,o){return a+price(o)},0),bb=bal();
   wb.innerHTML='<div class="stats"><div class="stat"><span>'+wl.length+' fit'+(wl.length===1?"":"s")+' wanted</span><b>'+money(tot)+'</b><small class="note">total to buy them all</small></div><div class="stat"><span>Your balance</span><b>'+m2(bb)+'</b><small class="note">'+(bb>=tot?"🎉 You can afford all of it!":("You're "+m2(tot-bb)+" short"))+'</small></div></div>'+
   '<ul class="inslist">'+wl.map(function(o){return '<li><span><a data-go="'+o.n+'">Outfit '+o.n+'</a> · '+esc(o.top.slice(0,42))+'</span><span>'+money(price(o))+'</span></li>'}).join("")+'</ul>'+
   '<button class="ghost sm" data-clearwant="1">Clear wishlist</button>'}}
 O.forEach(paintCard)}
$("#btype").onchange=fillCats;
$("#badd").onclick=function(){if(addTx($("#btype").value,$("#bamt").value,$("#bcat").value,$("#bnote").value.trim(),$("#bdate").value)){$("#bamt").value="";$("#bnote").value="";toast("Added")}};
$("#bamt").addEventListener("keydown",function(e){if(e.key==="Enter")$("#badd").click()});
$("#ebtn").onclick=function(){var a=r2(+$("#eamt").value),c=$("#ecat").value;if(addExpense(a,c,$("#enote").value.trim())){$("#eamt").value="";$("#enote").value="";toast("Spent "+m2(a)+" on "+c)}};
$("#eamt").addEventListener("keydown",function(e){if(e.key==="Enter")$("#ebtn").click()});
$(".qd").addEventListener("click",function(e){var a=e.target.dataset.a;if(a&&addTx("dep",a,"Other","Quick deposit"))toast("+"+m2(+a))});
$("#gset").onclick=function(){BK.goal={name:$("#gname").value.trim(),amt:Math.max(0,r2(+$("#gamt").value||0))};saveBK();renderBank();toast(BK.goal.amt?"Goal saved":"Goal cleared")};
$("#bledger").addEventListener("click",function(e){var id=e.target.dataset.del;if(!id)return;
 var t=BK.tx.filter(function(x){return String(x.id)===id})[0];if(!t||!confirm("Delete this transaction?"+(t.exp?" The "+m2(t.amt)+" comes back to your balance.":"")))return;
 BK.tx=BK.tx.filter(function(x){return x!==t});saveBK();renderBank()});
$("#bwar").addEventListener("click",function(e){if(e.target.dataset.go)goTo(+e.target.dataset.go)});
$("#bwant").addEventListener("click",function(e){
 if(e.target.dataset.go)goTo(+e.target.dataset.go);
 else if(e.target.dataset.clearwant){WANT=[];store.set("vj_want",WANT);renderStats();renderBank();apply();toast("Wishlist cleared")}});
$("#bcopy").onclick=function(){copy(BK.tx.slice().sort(function(a,b){return a.date<b.date?-1:1}).map(function(t){return t.date+"  "+(t.type==="dep"?"+":"-")+m2(t.amt)+"  "+t.cat+(t.exp?" (expense)":"")+(t.note?" · "+t.note:"")}).join("\n")+"\nBalance: "+m2(bal()),"Ledger copied")};
$("#bexp").onclick=function(){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(BK,null,1)],{type:"application/json"}));a.download="victoria-bank-"+today()+".json";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1000);toast("Exported")};
$("#bimp").onclick=function(){$("#bfile").click()};
$("#bfile").onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();
 r.onload=function(){try{var d=JSON.parse(r.result);if(!d||!Array.isArray(d.tx))throw 0;
  var tx=d.tx.filter(function(t){return t&&(t.type==="dep"||t.type==="wd")&&+t.amt>0}).map(function(t){return{id:t.id||Date.now()+Math.random(),date:String(t.date||today()),type:t.type,amt:r2(+t.amt),cat:String(t.cat||"Other"),note:String(t.note||""),exp:t.exp?1:undefined,fit:t.fit?+t.fit:undefined,est:t.est?r2(+t.est):undefined}});
  if(!tx.length&&BK.tx.length)return toast("That import is empty — your Bank wasn’t changed");
  if(BK.tx.length&&tx.length&&!confirm("Import will replace your current Bank ("+BK.tx.length+" transactions, "+m2(bal())+") with "+tx.length+" transactions. Continue?"))return;
  BK={tx:tx,goal:{name:String((d.goal||{}).name||""),amt:+((d.goal||{}).amt)||0}};
  saveBK();renderBank();toast("Imported "+BK.tx.length+" transactions")}catch(e){toast("That file isn’t a bank export")}};
 r.readAsText(f);this.value=""};
$("#breset").onclick=function(){if(confirm("Reset the bank? This deletes every transaction, every expense and your goal.")){BK={tx:[],goal:{name:"",amt:0}};saveBK();renderBank();toast("Bank reset")}};

/* ---------- tabs / theme / misc ---------- */
function tab(t){
 $$("#tabs button").forEach(function(x){x.classList.toggle("on",x.dataset.t===t)});
 ["o","s","b","i","l"].forEach(function(id){$("#"+id).hidden=id!==t});
 store.set("vj_tab",t);
 if(t==="b")renderBank();if(t==="s")renderSongs();if(t==="i")renderInsights();if(t==="l")renderLog()}
$$("#tabs button").forEach(function(b){b.onclick=function(){tab(b.dataset.t);window.scrollTo(0,0)}});
function applyTheme(){var t=store.get("vj_theme","auto");if(t==="auto")document.documentElement.removeAttribute("data-theme");else document.documentElement.setAttribute("data-theme",t);$("#theme").textContent="Theme: "+t.charAt(0).toUpperCase()+t.slice(1);syncPresetHighlight()}
$("#theme").onclick=function(){var o=["auto","light","dark"],t=store.get("vj_theme","auto");store.set("vj_theme",o[(o.indexOf(t)+1)%3]);applyTheme()};
/* V11: accent color + corner stickers. The accent is the one --acc variable the
whole site already uses, so one inline override recolors buttons, chips, links,
the balance and the progress bars in both light and dark mode. Stickers are
inline SVGs pinned to the top corners, saved in this browser like the theme. */
var ACCENTS=[["Pink","#d6537b"],["Purple","#9b5de5"],["Blue","#4a7ddb"],["Teal","#0e9594"],["Green","#43aa5b"],["Red","#e63946"],["Gold","#c9962e"],["Orange","#e8590c"],["Rose","#ff6b9d"],["Violet","#7c3aed"],["Lime","#7cb518"],["Brown","#8b5e3c"],["Slate","#5c6b7a"]];
function weedSVG(){var l="";[-52,-36,-18,0,18,36,52].forEach(function(a){l+='<path d="M50,88 C47,62 46,38 50,12 C54,38 53,62 50,88 Z" transform="rotate('+a+' 50 88)"/>';});return '<svg viewBox="0 0 100 100"><g fill="#2fa04f" stroke="#fff" stroke-width="2.5" stroke-linejoin="round">'+l+'<path d="M50,88 L50,97" fill="none"/></g></svg>'}
function heartSVG(){return '<svg viewBox="0 0 100 100"><path d="M50,86 C22,62 14,44 22,30 C28,19 44,20 50,32 C56,20 72,19 78,30 C86,44 78,62 50,86 Z" fill="#ff5c8a" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>'}
function flowerSVG(){var p="";for(var a=0;a<6;a++){p+='<ellipse cx="50" cy="27" rx="12" ry="19" transform="rotate('+(a*60)+' 50 50)"/>';}return '<svg viewBox="0 0 100 100"><g fill="#ff9ec7" stroke="#fff" stroke-width="2">'+p+'</g><circle cx="50" cy="50" r="11" fill="#ffd166" stroke="#fff" stroke-width="2"/></svg>'}
function snowSVG(){var arms="";for(var a=0;a<6;a++){var r=a*60*Math.PI/180,dx=Math.cos(r),dy=Math.sin(r),px=-dy,py=dx,x2=(50+dx*34).toFixed(1),y2=(50+dy*34).toFixed(1),bx=50+dx*22,by=50+dy*22;arms+='<line x1="50" y1="50" x2="'+x2+'" y2="'+y2+'"/><line x1="'+bx.toFixed(1)+'" y1="'+by.toFixed(1)+'" x2="'+(bx+px*9-dx*7).toFixed(1)+'" y2="'+(by+py*9-dy*7).toFixed(1)+'"/><line x1="'+bx.toFixed(1)+'" y1="'+by.toFixed(1)+'" x2="'+(bx-px*9-dx*7).toFixed(1)+'" y2="'+(by-py*9-dy*7).toFixed(1)+'"/>';}return '<svg viewBox="0 0 100 100"><g stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none">'+arms+'</g><g stroke="#7ec8e3" stroke-width="5" stroke-linecap="round" fill="none">'+arms+'</g><circle cx="50" cy="50" r="6" fill="#7ec8e3" stroke="#fff" stroke-width="2"/></svg>'}
var STICKERS={none:{label:"🚫 None",svg:function(){return""}},weed:{label:"🌿 Weed",svg:weedSVG},heart:{label:"❤️ Heart",svg:heartSVG},flower:{label:"🌸 Flower",svg:flowerSVG},snow:{label:"❄️ Snowflake",svg:snowSVG}};
function hexToRgb(h){h=h.replace("#","");return{r:parseInt(h.slice(0,2),16),g:parseInt(h.slice(2,4),16),b:parseInt(h.slice(4,6),16)}}
function rgbToHex(r,g,b){return"#"+[r,g,b].map(function(v){return("0"+(+v).toString(16)).slice(-2)}).join("")}
function syncRGB(c){var rgb=hexToRgb(c),r=$("#rgbR"),g=$("#rgbG"),b=$("#rgbB");if(r){r.value=rgb.r;g.value=rgb.g;b.value=rgb.b}var rv=$("#rgbRv"),gv=$("#rgbGv"),bv=$("#rgbBv");if(rv){rv.textContent=rgb.r;gv.textContent=rgb.g;bv.textContent=rgb.b}var h=$("#rgbHex");if(h)h.textContent=c.toLowerCase()}
function applyAccent(c){c=c||store.get("vj_accent","#d6537b");store.set("vj_accent",c);document.documentElement.style.setProperty("--acc",c);var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",c);$$("#accsw button").forEach(function(b){b.classList.toggle("on",b.dataset.c.toLowerCase()===String(c).toLowerCase())});var p=$("#accpick");if(p&&/^#[0-9a-fA-F]{6}$/.test(c))p.value=c;if(/^#[0-9a-fA-F]{6}$/.test(c))syncRGB(c);syncPresetHighlight()}
function applySticker(k){k=k||store.get("vj_sticker","none");if(!STICKERS[k])k="none";store.set("vj_sticker",k);var s=STICKERS[k].svg();["#stkL","#stkR"].forEach(function(id){var e=$(id);e.innerHTML=s;e.style.display=s?"":"none"});$$("#stksw button").forEach(function(b){b.classList.toggle("on",b.dataset.s===k)});O.forEach(function(o){if(FAV.indexOf(o.n)>-1)paintCard(o)})}
(function(){var w=$("#accsw");if(w)w.innerHTML=ACCENTS.map(function(a){return '<button data-c="'+a[1]+'" title="'+a[0]+'" aria-label="'+a[0]+' accent" style="background:'+a[1]+'"></button>'}).join("");var s=$("#stksw");if(s)s.innerHTML=Object.keys(STICKERS).map(function(k){return '<button data-s="'+k+'">'+STICKERS[k].label+'</button>'}).join("")})();
$("#accsw").addEventListener("click",function(e){var b=e.target.closest("button");if(b)applyAccent(b.dataset.c)});
$("#accpick").addEventListener("input",function(){applyAccent(this.value)});
$("#stksw").addEventListener("click",function(e){var b=e.target.closest("button");if(b)applySticker(b.dataset.s)});
/* V34: theme presets — one tap sets the accent, the theme, the background
   and the header gradient together. A preset is only a shortcut: it writes
   the same vj_accent / vj_theme / vj_bg / vj_grad keys the manual controls
   use, so old saves keep working, and the highlight is derived by comparing
   the saved values (no extra key that can go stale). */
var THEMEPRE=[
 {name:"Blush",acc:"#d6537b",theme:"auto",bg:{mode:"theme",c1:"#fff7f9",c2:"#ffd6e7",ang:135},grad:{on:false,c1:"#d6537b",c2:"#9b5de5",ang:135}},
 {name:"Midnight",acc:"#9b5de5",theme:"dark",bg:{mode:"gradient",c1:"#14101a",c2:"#3a2350",ang:135},grad:{on:true,c1:"#9b5de5",c2:"#4a7ddb",ang:135}},
 {name:"Ocean",acc:"#4a7ddb",theme:"auto",bg:{mode:"gradient",c1:"#e8f6ff",c2:"#bcd9ff",ang:135},grad:{on:true,c1:"#4a7ddb",c2:"#0e9594",ang:135}},
 {name:"Sunset",acc:"#e63946",theme:"auto",bg:{mode:"gradient",c1:"#fff1e6",c2:"#ffc9c9",ang:135},grad:{on:true,c1:"#e63946",c2:"#c9962e",ang:135}},
 {name:"Forest",acc:"#43aa5b",theme:"auto",bg:{mode:"gradient",c1:"#f2fbf5",c2:"#cdeed9",ang:135},grad:{on:true,c1:"#43aa5b",c2:"#0e9594",ang:135}},
 {name:"Pastel",acc:"#ff9ec7",theme:"auto",bg:{mode:"gradient",c1:"#f6f0ff",c2:"#ffe6f2",ang:135},grad:{on:true,c1:"#ff9ec7",c2:"#9b5de5",ang:135}}];
function syncPresetHighlight(){
 var acc=String(store.get("vj_accent","#d6537b")).toLowerCase(),th=store.get("vj_theme","auto"),
 bg=store.get("vj_bg",{mode:"theme",c1:"#fff7f9",c2:"#ffd6e7",ang:135}),
 gd=store.get("vj_grad",{on:false,c1:"#d6537b",c2:"#9b5de5",ang:135});
 $$("#themepresets button").forEach(function(b){
  var p=THEMEPRE.filter(function(x){return x.name===b.dataset.p})[0];if(!p){b.classList.remove("on");return}
  b.classList.toggle("on",p.acc.toLowerCase()===acc&&p.theme===th&&p.bg.mode===bg.mode&&String(p.bg.c1).toLowerCase()===String(bg.c1).toLowerCase()&&String(p.bg.c2).toLowerCase()===String(bg.c2).toLowerCase()&&!!p.grad.on===!!gd.on&&String(p.grad.c1).toLowerCase()===String(gd.c1).toLowerCase()&&String(p.grad.c2).toLowerCase()===String(gd.c2).toLowerCase())})}
(function(){var w=$("#themepresets");if(w)w.innerHTML=THEMEPRE.map(function(p){return '<button data-p="'+p.name+'" type="button" title="'+p.name+' theme">'+p.name+"</button>"}).join("")})();
$("#themepresets").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
 var p=THEMEPRE.filter(function(x){return x.name===b.dataset.p})[0];if(!p)return;
 store.set("vj_themepreset",p.name);
 store.set("vj_theme",p.theme);applyTheme();
 applyAccent(p.acc);applyBg(p.bg);applyGrad(p.grad);
 syncPresetHighlight();toast(p.name+" theme applied")});
/* V13: RGB sliders for the accent color, and a custom header gradient.
   The sliders and the color input stay in sync both ways, and the gradient
   (two colors + an angle) is saved in vj_grad, so it comes back on reload. */
["#rgbR","#rgbG","#rgbB"].forEach(function(id){var el=$(id);if(el)el.addEventListener("input",function(){applyAccent(rgbToHex($("#rgbR").value,$("#rgbG").value,$("#rgbB").value))})});
function applyGrad(g){
 g=g||store.get("vj_grad",{on:false,c1:"#d6537b",c2:"#9b5de5",ang:135});
 if(typeof g.ang!=="number")g.ang=135;store.set("vj_grad",g);
 var hd=document.querySelector("header");
 if(hd)hd.style.background=g.on?("linear-gradient("+g.ang+"deg, "+g.c1+", "+g.c2+")"):"";
 var b=$("#gradBtn");if(b){b.textContent=g.on?"On":"Off";b.classList.toggle("on",g.on)}
 var a=$("#gang");if(a)a.value=g.ang;var av=$("#gangVal");if(av)av.textContent=g.ang+"°";
 var c1=$("#g1"),c2=$("#g2");if(c1)c1.value=g.c1;if(c2)c2.value=g.c2;syncPresetHighlight()}
$("#gradBtn").addEventListener("click",function(){var g=store.get("vj_grad",{on:false,c1:"#d6537b",c2:"#9b5de5",ang:135});g.on=!g.on;applyGrad(g)});
[["#g1","c1"],["#g2","c2"]].forEach(function(pair){var el=$(pair[0]);if(el)el.addEventListener("input",function(){var g=store.get("vj_grad",{on:false,c1:"#d6537b",c2:"#9b5de5",ang:135});g[pair[1]]=el.value;applyGrad(g)})});
$("#gang").addEventListener("input",function(){var g=store.get("vj_grad",{on:false,c1:"#d6537b",c2:"#9b5de5",ang:135});g.ang=+$("#gang").value;applyGrad(g)});
/* V15: background customization — Theme (the site's own light/dark background),
   a solid color, or a two-color gradient at any angle, plus one-tap presets.
   Saved in vj_bg, so it comes back on reload. */
var BGPRE=[["Blush","#fff7f9","#ffd6e7"],["Midnight","#14101a","#3a2350"],["Ocean","#e8f6ff","#bcd9ff"],["Mint","#f2fbf5","#cdeed9"],["Sunset","#fff1e6","#ffc9c9"],["Lavender","#f6f0ff","#e3d4ff"]];
function applyBg(b){
 b=b||store.get("vj_bg",{mode:"theme",c1:"#fff7f9",c2:"#ffd6e7",ang:135});
 if(typeof b.ang!=="number")b.ang=135;store.set("vj_bg",b);
 var de=document.documentElement,bd=document.body;
 if(b.mode==="gradient"){de.style.setProperty("--bg",b.c1);bd.style.background="linear-gradient("+b.ang+"deg, "+b.c1+", "+b.c2+") fixed"}
 else if(b.mode==="color"){de.style.setProperty("--bg",b.c1);bd.style.background=""}
 else{de.style.removeProperty("--bg");bd.style.background=""}
 $$("#bgmode button").forEach(function(x){x.classList.toggle("on",x.dataset.m===b.mode)});
 var c1=$("#bgc1"),c2=$("#bgc2"),aw=$("#bgangw"),c2w=$("#bgc2w");
 if(c1)c1.value=b.c1;if(c2)c2.value=b.c2;
 if(c2w)c2w.hidden=b.mode!=="gradient";
 if(aw)aw.hidden=b.mode!=="gradient";
 var a=$("#bgang");if(a)a.value=b.ang;var av=$("#bgangVal");if(av)av.textContent=b.ang+"°";
 $$("#bgpre button").forEach(function(x){x.classList.toggle("on",b.mode==="gradient"&&x.dataset.c1.toLowerCase()===String(b.c1).toLowerCase()&&x.dataset.c2.toLowerCase()===String(b.c2).toLowerCase())});syncPresetHighlight()}
(function(){var h="";BGPRE.forEach(function(p){h+='<button type="button" data-c1="'+p[1]+'" data-c2="'+p[2]+'" title="'+p[0]+'" aria-label="'+p[0]+' background" style="background:linear-gradient(135deg,'+p[1]+','+p[2]+')"></button>'});$("#bgpre").innerHTML=h})();
$("#bgmode").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var g=store.get("vj_bg",{mode:"theme",c1:"#fff7f9",c2:"#ffd6e7",ang:135});g.mode=b.dataset.m;applyBg(g)});
[["#bgc1","c1"],["#bgc2","c2"]].forEach(function(pair){var el=$(pair[0]);if(el)el.addEventListener("input",function(){var g=store.get("vj_bg",{mode:"theme",c1:"#fff7f9",c2:"#ffd6e7",ang:135});g[pair[1]]=el.value;if(g.mode==="theme")g.mode="color";applyBg(g)})});
$("#bgang").addEventListener("input",function(){var g=store.get("vj_bg",{mode:"theme",c1:"#fff7f9",c2:"#ffd6e7",ang:135});g.ang=+$("#bgang").value;applyBg(g)});
$("#bgpre").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;applyBg({mode:"gradient",c1:b.dataset.c1,c2:b.dataset.c2,ang:135})});
/* V12: the lot — Outfit of the Day, confetti on Buy, and the vibe donut.
   The donut groups by the same vibe words the chips use, so it always adds up
   to the whole wardrobe; tap a legend item and it filters the grid to that vibe. */
function confetti(x,y){
 if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 var c=$("#confetti");if(!c)return;
 var cols=["#d6537b","#ffd166","#9b5de5","#43aa5b","#4a7ddb","#ff5c8a"];
 for(var i=0;i<48;i++){var p=document.createElement("i");p.className="cf";
  p.style.left=x+"px";p.style.top=y+"px";p.style.background=cols[i%cols.length];
  p.style.setProperty("--dx",(Math.random()*160-80).toFixed(0)+"px");
  p.style.animationDuration=(0.7+Math.random()*0.7).toFixed(2)+"s";
  p.style.transform="rotate("+(Math.random()*360).toFixed(0)+"deg)";
  c.appendChild(p);
  (function(el){setTimeout(function(){el.remove()},1700)})(p)}}
var VIBEGROUPS=[["Lounge","lounge","#8b5cf6"],["Date night","date night","#d6537b"],["Cozy","cozy","#e8a04c"],["Casual","casual","#4a7ddb"],["Going out","going out","#0e9594"],["Dance","dance","#e63946"],["Cooking","cooking","#43aa5b"]];
function renderVibes(){
 var el=$("#vibes");if(!el)return;
 var counts=VIBEGROUPS.map(function(g){return{label:g[0],key:g[1],c:g[2],n:O.filter(function(o){return(o.vibe||"").toLowerCase().indexOf(g[1])>-1}).length}});
 var used=counts.reduce(function(a,x){return a+x.n},0),other=O.length-used;
 if(other>0)counts.push({label:"Other",key:"",c:"#b79ba6",n:other});
 counts=counts.filter(function(x){return x.n>0});
 var acc=0,stops=counts.map(function(x){var a0=acc/O.length*360;acc+=x.n;return x.c+" "+a0.toFixed(1)+"deg "+(acc/O.length*360).toFixed(1)+"deg"}).join(",");
 el.innerHTML='<div class="donut" style="background:conic-gradient('+stops+')"><span>'+O.length+'<small>fits</small></span></div><div class="vlegend">'+
  counts.map(function(x){return x.key?'<button data-v="'+esc(x.key)+'"><i style="background:'+x.c+'"></i>'+esc(x.label)+' <b>'+x.n+"</b></button>":'<span><i style="background:'+x.c+'"></i>'+esc(x.label)+' <b>'+x.n+"</b></span>"}).join("")+"</div>"}
$("#vibes").addEventListener("click",function(e){var b=e.target.closest("[data-v]");if(!b)return;var chip=$('#chips button[data-v="'+b.dataset.v+'"]');if(chip)chip.click()});
/* Outfit of the Day: same pick for everyone on the same day (date-seeded),
   Shuffle just picks another one for this visit — tomorrow it's the daily one again. */
var ootdN=null;
function dailyPick(){var d=new Date(),seed=d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();return O[seed%O.length].n}
function renderOOTD(){
 var o=BY[ootdN||(ootdN=dailyPick())];if(!o)return;
 var el=$("#ootd");if(!el)return;el.hidden=false;
 el.innerHTML=phOrNone(o.imgs&&o.imgs[0],"",' alt="Outfit of the Day — Outfit '+o.n+'" data-ootd-go="'+o.n+'"')+'<div class="ob"><h2>✨ Outfit of the Day</h2><div class="top"><b>Outfit '+o.n+'</b><span>'+esc(o.date)+' · '+esc(o.day)+'</span></div><div class="cap">'+(o.cap?esc(o.cap):esc(o.vibe||""))+'</div><div class="note">'+esc(o.top)+' · '+esc(o.bottoms)+' · est. value '+esc(o.value)+'</div><div class="btns" style="margin-top:10px"><button class="go sm" data-ootd-go="'+o.n+'">View fit</button><button class="ghost sm" data-ootd-shuffle="1">🔀 Shuffle</button></div></div>'}
$("#ootd").addEventListener("click",function(e){
 var g=e.target.closest("[data-ootd-go]");if(g){goTo(+g.dataset.ootdGo);return}
 if(e.target.closest("[data-ootd-shuffle]")){var n;do{n=O[Math.floor(Math.random()*O.length)].n}while(O.length>1&&n===ootdN);ootdN=n;renderOOTD()}});
/* V14: the Update Log, Wardrobe Insights, and the Wishlist.
   The log is a plain list of what changed in every version, newest first —
   it lives in the code so it ships with the site and never needs the internet. */
var UPDATES=[
{v:"V40",date:"Dec 10, 2026",items:["💇 Hair is in the fit now — every outfit has a hair description read from its photo, shown on the card and in the lightbox, and included when you copy the fit.","🧹 \"(guessed, not visible)\" no longer shows on cards or in copied text — bra and panties still say guessed in the data, just without the not-visible note.","📋 New Copy look button — copies only the outfit number, hair, top, bottoms, shoes, socks and accessories, without vibe, weather, songs, value or underwear. The old button is now Copy all and still copies everything."]},
{v:"V39",date:"Dec 8, 2026",items:["💰 Casino wins now show the total returned — a win says '$10.00 back on your $5.00 bet (2:1)' instead of just the profit, so the 2:1 payout is obvious. No payout amounts changed: a normal win still pays 2:1, blackjack 2.5×, three diamonds 50×, Lucky 7 5×.","📋 Payout legend in the Casino hub — every game tab lists its payouts, rendered from the same payout tables the games use, so the legend can never drift from the real payouts."]},
{v:"V38",date:"Dec 8, 2026",items:["🎰 New Casino hub (Menu → 🎰 Casino) — Blackjack moved in as a tab, joined by Slots, Coin Flip and Dice. One Bank/Practice toggle switches all four games, and the hub header always shows your Bank balance and your practice chips.","🎰 Slots — 3 reels (👗 👠 💄 🍒 ⭐ 💎) with a staggered stop. Three of a kind pays 💎 50×, ⭐ 25×, 👗 15×, 👠 10×, 💄 8×, 🍒 5×; two matching on the first two reels pays 2×.","🪙 Coin Flip — call Heads or Tails, win pays 2×. 🎲 Dice — Over 7 / Under 7 pays 1:1 (a 7 loses), Lucky 7 pays 4:1. Every game has $5/$10/$25/$50/All-in quick chips, a Rebet button and remembers its last bet.","💰 One shared practice pot — the old blackjack fun chips (vj_bj_chips) migrate into the new shared balance (vj_casino_chips, 100 to start) exactly once. Practice mode never touches the Bank; Bank mode is the default when the Bank has money.","🎁 Daily bonus (Bank tab) — claim once a day: $10 on day 1, +$1 for each consecutive day, capped at $25. Miss a day and the streak resets to 1.","🃏 Blackjack improvements — Insurance when the dealer shows an Ace (half the bet, pays 2:1 if the dealer has blackjack), Surrender before your first hit (half the bet back), dealer peek (a dealer blackjack ends the hand right after the deal), keyboard shortcuts H/S/D/R, a Rebet button, a last-10-hands history, a cards-left-in-shoe counter, and the bet input remembers your last bet. Results now say it plainly — “Dealer busts — you win $10”, “Push — bet returned”.","🐛 Bug fixes — practice chips are one shared balance (the old per-game reset is gone), the mode toggle is blocked while any casino game is running (not just a blackjack hand), the bet quick-chips can’t be tapped mid-hand, a saved hand from V37 still restores with its insurance state, and the casino overlays stay out of printouts."]},
{v:"V37",date:"Dec 8, 2026",items:["New: 🃏 Blackjack — play 21 against the dealer from the Menu. Standard rules, no insurance, no split; blackjack pays 3:2, a normal win 1:1, a push returns the bet. Hit, Stand, or Double down (double the bet, one more card, then stand). The dealer stands on all 17s, including soft 17.","Bets come from your Bank balance — a withdrawal when the hand is dealt, winnings deposited on a win, the bet returned on a push. If the Bank is empty, the game offers Practice mode with 100 fun chips, clearly labelled and stored separately, never touching the Bank, with a reset button when they run out.","Your current hand and stats (hands played/won/lost/pushed, blackjacks, biggest win, win streak) are saved, so closing the game keeps the hand. Esc closes it.","New: the toolbar action buttons are now one ☰ Menu dropdown — Random fit, Spin, Blackjack, lookbook, slideshow, backup, export and the rest all live there, so the Outfits tab is three rows shorter. The tabs, search, sort, Go-to-# and filter chips are unchanged. The menu closes on Esc or an outside click and supports arrow-key navigation."]},
{v:"V36",date:"Dec 8, 2026",items:["🎡 New spin wheel roulette — tap 🎡 Spin in the toolbar to open a real 12-slice wheel and hit SPIN to land on a fit. The wheel samples 12 fits from the same pool as 🎲 Random fit (Any fit / Not bought yet / Favorites only / Wishlist only), picks the winner first, then spins several full turns with a slow ease-out so the pointer stops exactly on it. When it lands, the winning fit shows big with its photo, top + bottoms and value, plus View fit, Spin again, Wore it and Buy buttons, confetti, and a last-8-spins strip (saved in your browser — tap one to jump to it). Empty pools get a friendly message instead of a crash, double spins are ignored, and with animations off (or reduced motion) the wheel resolves instantly. It follows your accent, theme and dark mode.","Nothing else changed: all 157 outfits, V35's 16 new fits, V34's bug fixes, UI polish, mobile, customization and QoL, V33's 24 new fits, V32's 4 new fits, V31's 2 new fits, V30's bug fixes, V27's sprite sheets, V26's customize pop-up, V25's working song previews, V24's cover photo, V23's worn-it counter / poll / roulette, V22's daily drip / bulk select / price tracker, V21's PDF lookbook / custom fonts / card styles, V20's fit notes / add by photo / duplicate detector, V19's achievements / share as image / grid density, V18's slideshow / on this day, V17's calendar / compare / mix and match, V16's Complete the look / printable lookbook / shop the look, V15's custom backgrounds, V14's Update Log / Insights / Wishlist / shortcuts, V13's RGB sliders + header gradient, V12's Outfit of the Day / confetti / vibe donut / favorite stamps, V11 colors + corner stickers, Bank + Expenses, backup/restore, import, save/export and filters all work as before."]},
{v:"V35",date:"Dec 8, 2026",items:["\U0001f457 16 new fits (#149\u2013164) \u2014 now 157 outfits, 89 thongs, 24 lace. #149 white crop top + distressed denim shorts, #150 beige & white striped off-shoulder midi dress, #151 pink strapless tube top + black lace shorts (looks like Outfit 55 again), #152 navy crop top + gray sweatpants, #153 navy polka-dot midi dress, #154 pink & white striped knit set, #155 black top + light-wash jeans, #156 white crochet cover-up dress, #157 black polka-dot halter top + cream skirt, #158 black sweatshirt + pink sweatpants (front + back photos), #159 red lace halter dress, #160 pink halter mini dress + tiara, #161 black tee + cream shorts, #162 navy halter mini dress, #163 black halter maxi dress with thigh slit + strappy heels (parking lot at sunset), #164 red top + black shorts (same top as Outfit 119). All 17 frames were clean \u2014 no captions, no songs, no dates \u2014 so the new fits are dated ~Dec 8, 2026.","\U0001f4e6 Still GitHub-friendly \u2014 15 sprite sheets, 176 photos, static, no build, deploys to Pages as-is"]},
 {v:"V34",date:"Dec 8, 2026",items:["🐛 Bug fixes — the header stats bar is a proper row again (a bank style was hijacking it), Share-as-image and the Bank export now download on iOS Safari, the Completionist badge counts all 141 fits, an import with no number gets the next free number instead of #0, and stale poll votes are pruned on boot","✨ UI polish — cards lift on keyboard focus too, responsive title size, toast with a shadow, a “Loading fits…” state, and visible focus rings on photos","📱 Mobile — every tap target is at least 44px on touch screens, the tab bar sticks while you scroll, safe-area insets on the floating buttons, and outfit photos now load lazily as you scroll (faster first paint, less data)","🎨 More customization — 6 one-tap theme presets (Blush, Midnight, Ocean, Sunset, Forest, Pastel), 6 more accent colors, 4 more fonts, Glass and Outline card styles, a Roomy grid, a Grid/List view toggle, two new sorts (Worn again first, Top A–Z), an animations on/off switch, a compact mode, and a Reset customization button","⌨️ Quality of life — keyboard shortcuts (? for the list, f/w/c for favorites/wishlist/clear), jump to any outfit by number, a recently-viewed strip, select-all-shown in bulk mode, search now matches the est. value and #numbers, outfit/song counts on the tabs, export favorites as a file, copy a fit from the lightbox, and a dismissible first-run hint","📦 Still GitHub-friendly — 29 files, static, no build, deploys to Pages as-is"]},
{v:"V33",date:"Dec 8, 2026",items:["👗 24 new fits — #118 pink & white striped mini dress, #119 red top mirror selfie, #121 NY sweatshirt (Outfit 51 again), #123 white loungewear set, #124 brown crop top, #125/#126 black knot top + denim shorts, #127 red ribbed mini dress, #129 dark green crop top + striped shorts, #130 navy crop top, #131 black crop top + floral pants, #133 SENIOR 2026 hoodie, #134 pinstripe set, #135 black bodysuit (Outfits 94/108 again), #136 camo jacket + floral pants, #137 striped knit set, #138 cream tie-front top + blue skirt, #139 burgundy dress (Outfit 81 again), #140 dark green set, #143 pink striped loungewear, #144 navy crop top + white sweatpants, #145 satin pajamas, #146 cable-knit sweater + plaid skirt, #147 black lace bikini — plus new photos for #24 and #66","🎵 Songs: Post to Be — Omarion feat. Chris Brown & Jhené Aiko, Cognac Queen — Megan Thee Stallion, It's A Wrap — Mariah Carey, Rocketeer — Far East Movement, She Da Shit — Joe Moses, Watch Me (Whip/Nae Nae) — Silento, Super Freaky Girl — Nicki Minaj, Bad As The Rest — Jessie Murph, No Flex Zone — Rae Sremmurd, Bow Bow Bow, Which One — JYT, Voices — Big Boogie, Pop Out — Big Boogie, DOD — JT (#66)","🚫 Blocked photos (play button / popup couldn't be removed cleanly, numbers reserved): #120 yellow ruched dress, #122 gingham dress, #128 black romper, #132 pinstripe set (night out), #142 pink hoodie set, #148 buffalo-plaid pants. IMG_4374 skipped as a duplicate of #83."]},
{v:"V32",date:"Dec 8, 2026",items:["👗 4 new fits — #114 burgundy keyhole bodycon dress, #115 pink floral bikini poolside, #116 white crop + dark navy pants, #117 red off-shoulder bodycon dress — plus a new second photo for #112","🎵 Songs: Mistletoe — Justin Bieber, BTTMFRN (CMONNN) — So Supa, Careless Whisper — George Michael"]},
{v:"V31",date:"Dec 8, 2026",items:["👗 2 new fits — #112 white tie-front crop + dark navy pants (1 photo), #113 black bodycon maxi dress","🎵 Songs: Won't Bite — Doja Cat feat. Smino, P.I.M.P. — 50 Cent"]},
{v:"V30",date:"Nov 29, 2026",items:["🐛 The big bug-fix update — every bug found and fixed, plus mobile QoLs (see the full list below)","▶ Only one song preview plays at a time now, and a search that finishes after you moved on no longer pops a player back in","📑 The tab you were on (Outfits, Songs, Bank, Insights or Update Log) comes back on reload; 🏦 importing a bank file asks first instead of wiping your Bank, and an empty import can't wipe it","🖼️ Fits with no photo show “No photo” instead of a broken image — in cards, the lightbox, Mix & Match, the poll and the lookbook; 🗑️ deleting an added outfit now removes it from favorites, wishlist, notes, worn counts, cover and poll too","📱 Mobile QoLs: dense grid is 2 columns on phones, bigger thumbnails, the lightbox and compare sit above the Customize button, prev/next buttons centered, search keyboards show a Search key, back-to-top appears sooner on phones"]},
{v:"V29",date:"Nov 29, 2026",items:["🔍 UI size adjuster — a slider in the 🎨 Customize panel scales the whole interface from 80% to 130% (cards, text, buttons, everything), saved per browser so it sticks; ↺ Reset puts it back to 100%"]},
{v:"V28",date:"Nov 29, 2026",items:["📱 Mobile-friendly — the card's 9 buttons now wrap instead of getting clipped, the grid fits narrow phones, tabs swipe in one row, search goes full width, the title clears the corner stickers, and inputs are 16px so iOS stops zooming on focus","Bigger tap targets on touch screens (40px buttons), the Outfit of the Day photo goes full width, compare and list view stack to one column, and the back-to-top button sits above the Customize button instead of hiding behind it"]},
{v:"V27",date:"Nov 29, 2026",items:["📦 GitHub-friendly — all 125 outfit photos now live on 11 sprite sheets, so the whole site is ~40 files and uploads to GitHub in one go (the web uploader caps at 100 files)","Nothing looks different — every photo, card, lightbox, cover, compare, poll and lookbook reads from the same sheets; run python3 build-sprites.py to rebuild them when photos are added"]},
{v:"V26",date:"Nov 29, 2026",items:["🎨 All customization is now one pop-up panel — tap the 🎨 Customize button (bottom right) to open it, — to minimize it to a little bar, ✕ to close it; it remembers how you left it","Theme, accent color, RGB sliders, header gradient, background, font, stickers, grid density and card style all live in the panel now — the header and toolbar are clean"]},
{v:"V25",date:"Nov 29, 2026",items:["▶ Song previews that actually work — the search is cleaned up, results are checked against the real title and artist (no more wrong songs), Deezer backs up iTunes when it misses, and the player is started properly instead of relying on autoplay","TikTok “Original sound” entries now open a YouTube search for the sound instead of saying no preview was found"]},
{v:"V24",date:"Nov 29, 2026",items:["🖼️ Your own cover photo — tap the 🖼️ on any card to make its photo the site's banner, tap it again to take it down","All 25 ideas are in now — see the Update Log for the full run from V16 to V24"]},
{v:"V23",date:"Nov 29, 2026",items:["👗 Worn-it counter — tap every time a fit comes back, so repeats get counted automatically (backed up too, version 12)","🗳️ Fit of the week poll — four fits picked by the week, vote for the best, poll resets every Monday","🎲 Roulette with rules — random fit, but only from the ones you haven't bought, your favorites, or your wishlist"]},
{v:"V22",date:"Nov 29, 2026",items:["🔔 Daily drip reminder — the Outfit of the Day as a notification every day at your time","☑️ Bulk select — tick several fits, then favorite, wishlist, copy or buy them all at once","💰 Price tracker — when you buy a fit, log what you actually paid vs the estimate"]},
{v:"V21",date:"Nov 29, 2026",items:["📄 PDF lookbook export — your favorites (or everything shown) as a print-ready file, open it and Save as PDF","🔤 Custom fonts — Georgia, System, Trebuchet, Palatino or Monospace, saved like everything else","🃏 Card styles — rounded, sharp, big shadows, or minimal cards"]},
{v:"V20",date:"Nov 29, 2026",items:["📝 Fit notes — your own note on any fit, shown on its card, backed up too (backup version 11)","📷 Add by photo — pick a screenshot and it lands in the Add form with the photo attached","🔍 Duplicate detector — finds fits wearing the same top + bottoms that aren't linked as repeats yet"]},
{v:"V19",date:"Nov 29, 2026",items:["🏆 Achievements — 9 badges for milestones (first buy, shopaholic, thong collector, saver, completionist…), live in the Insights tab","📸 Share as an image — any card becomes a downloadable PNG with the photo and details","📐 Grid density — comfortable, compact, or list view for the wardrobe, saved per browser"]},
{v:"V18",date:"Nov 29, 2026",items:["▶️ Slideshow — the lightbox plays through the fits on its own, with a play/pause button","▶ Song previews — hear a 30-second preview right in the Songs tab","📅 On this day — fits posted on today's date in past years, under the Outfit of the Day"]},
{v:"V17",date:"Nov 29, 2026",items:["🗓️ Outfit calendar — a heatmap of every day a fit was posted, tap a day to jump to it","⚖️ Compare two fits — pick any two cards and see them side by side","🧩 Mix & Match — a top from one fit + bottoms from another, saved as a combo"]},
{v:"V16",date:"Nov 29, 2026",items:["🔍 Complete the look — tap Similar on any card to see fits in the same vibe and colors","🖨️ Printable lookbook — print just your favorites (or everything shown) with one tap","🛍️ Shop the look — every card links out to a shopping search for that exact outfit"]},
{v:"V15",date:"Nov 29, 2026",items:["🖼️ Background customization — Theme, a solid color, or your own two-color gradient at any angle, plus 6 one-tap presets (Blush, Midnight, Ocean, Mint, Sunset, Lavender)","Your background is saved, so it comes back on reload"]},
{v:"V14",date:"Nov 29, 2026",items:["📋 Update log tab — every version's changes in one place","📊 Wardrobe Insights tab — top colors, monthly timeline, priciest & cheapest fits, most-worn fit","💭 Wishlist — tap Want on any card; the Bank shows what it all costs and whether you can afford it","⌨️ Keyboard shortcut: press r for a random fit ( / still focuses search)"]},
{v:"V13",date:"Nov 29, 2026",items:["14 new fits #98–111 — 111 outfits, 55 thongs","🎨 RGB sliders for the accent color — dial in any color exactly","🌈 Custom header gradient — your own two colors + an angle","Photos cropped tight to the photo, no black bars or app chrome"]},
{v:"V12",date:"Nov 29, 2026",items:["✨ Outfit of the Day — one fit a day, with View fit and 🔀 Shuffle","Card glow-up — cards lift, photos zoom, gradient header","🎉 Confetti when you buy an outfit","🍩 Vibe donut — the whole wardrobe by vibe, tap a legend item to filter","⭐ Your corner sticker now stamps favorite cards"]},
{v:"V11",date:"Nov 29, 2026",items:["Custom accent colors — 7 swatches + a picker for any color","✦ Corner stickers — weed, heart, flower or snowflake, your pick"]},
{v:"V10",date:"Nov 29, 2026",items:["27 new fits #71–97 — 97 outfits, 48 thongs","#62 pants fixed: green & white checkered with an all-over marijuana-leaf print","Same videos grouped onto one card; worn-again fits linked both ways"]},
{v:"V9",date:"Nov 29, 2026",items:["9 new fits #62–70 — 70 outfits, 30 thongs","Bank simplified — Withdraw is just Cash out","💸 Expenses — one form, categories, overspend blocked, per-category bars, delete to refund"]},
{v:"V8",date:"Nov 29, 2026",items:["⬇ Backup everything / ⬆ Restore backup — one file with added outfits, favorites and the Bank","Restore asks before wiping a Bank that already has transactions"]},
{v:"V7",date:"Nov 28, 2026",items:["⬆ Import added outfits — restores saved outfits from an export, skips the originals and dupes"]},
{v:"V6",date:"Nov 28, 2026",items:["💾 Save outfit — saved fits appear as #62+ in the grid, filters, stats and Export"]},
{v:"V5",date:"Nov 28, 2026",items:["GitHub-friendly — README, LICENSE, Pages deploy workflow","Stats bar, vibe chips, Add-an-outfit form with underwear suggester + Build JSON","Export outfits JSON"]},
{v:"V4",date:"Nov 27, 2026",items:["11 underwear swaps — 8 panties to thong, 3 bras to strapless","👙 Thong / 💕 Lace / 🤍 Cotton chips, Copy underwear, lightbox fix"]},
{v:"V3",date:"Nov 27, 2026",items:["Guessed bra & panties (34C) added to all 61 outfits"]},
{v:"V2",date:"Nov 27, 2026",items:["The original 61-outfit log — top, bottoms, shoes, socks, value, vibe, weather and songs"]}];
function renderLog(){
 var el=$("#updatelog");if(!el)return;
 el.innerHTML='<div class="panel"><h2>📋 Update log</h2><p class="note">Everything that\u2019s changed, newest first. You\u2019re on <b>V40</b> — '+O.length+' outfits and counting.</p>'+
 UPDATES.map(function(u,i){return '<div class="logv"><h3>'+u.v+(i===0?'<span class="latest">Latest</span>':"")+'</h3><div class="vdate">'+u.date+'</div><ul>'+u.items.map(function(x){return "<li>"+esc(x)+"</li>"}).join("")+"</ul></div>"}).join("")+"</div>"}
function renderInsights(){
 var el=$("#insights");if(!el)return;
 var cols=COLORS.map(function(c){return{c:c,n:O.filter(function(o){return hasColor(o,c)}).length}}).filter(function(x){return x.n>0}).sort(function(a,b){return b.n-a.n});
 var cmax=cols.length?cols[0].n:1;
 var mo={};O.forEach(function(o){var k=o.iso.slice(0,7);mo[k]=(mo[k]||0)+1});
 var mk=Object.keys(mo).sort(),mmax=mk.length?Math.max.apply(null,mk.map(function(k){return mo[k]})):1;
 var byVal=O.slice().sort(function(a,b){return b._v.mid-a._v.mid});
 var hi5=byVal.slice(0,5),lo5=byVal.slice(-5).reverse();
 var most=O.slice().sort(function(a,b){return((b.rep||[]).length)-((a.rep||[]).length)})[0];
 var th=O.filter(function(o){return (o.panties||"").indexOf("thong")>-1}).length;
 var la=O.filter(function(o){return ((o.bra||"")+" "+(o.panties||"")).indexOf("lace")>-1}).length;
 var co=O.filter(function(o){return ((o.bra||"")+" "+(o.panties||"")).indexOf("cotton")>-1}).length;
 function fitList(list){return '<ul class="inslist">'+list.map(function(o){return '<li><span><a data-go="'+o.n+'">Outfit '+o.n+'</a> · '+esc(o.top.slice(0,40))+'</span><span>'+esc(o.value)+'</span></li>'}).join("")+"</ul>"}
 el.innerHTML='<div class="insgrid">'+
 '<div class="panel"><h2>🎨 Top colors</h2><p class="note">What the wardrobe is made of — tap a color chip on the Outfits tab to see those fits.</p>'+
 cols.slice(0,6).map(function(x){return '<div class="mrow"><span>'+esc(x.c)+'</span><i style="width:'+Math.max(2,x.n/cmax*100)+'%"></i><span>'+x.n+" fit"+(x.n===1?"":"s")+"</span></div>"}).join("")+
 '<h2 style="margin-top:16px">📅 Fits by month</h2>'+
 mk.map(function(k){return '<div class="mrow"><span>'+mLabel(k)+'</span><i style="width:'+Math.max(2,mo[k]/mmax*100)+'%"></i><span>'+mo[k]+"</span></div>"}).join("")+"</div>"+
 '<div class="panel"><h2>💰 Priciest fits</h2>'+fitList(hi5)+
 '<h2 style="margin-top:16px">🪙 Cheapest fits</h2>'+fitList(lo5)+
 '<h2 style="margin-top:16px">🔁 Most worn again</h2><p class="note">'+(most&&most.rep&&most.rep.length?'<a data-go="'+most.n+'">Outfit '+most.n+'</a> — worn '+(most.rep.length+1)+' times in the log':'No fit has been worn twice yet — the first rep was Outfit 3.')+(function(){var ks=Object.keys(WORN);if(!ks.length)return "";var mw=ks.reduce(function(a,b){return WORN[b]>WORN[a]?b:a});return ' Your most-worn: <a data-go="'+mw+'">Outfit '+mw+'</a> ('+WORN[mw]+'×).'})()+'</p>'+
 '<h2 style="margin-top:16px">👙 Underwear mix</h2><p class="note">'+th+' thongs ('+Math.round(th/O.length*100)+'%), '+la+' lace ('+Math.round(la/O.length*100)+'%), '+co+' cotton ('+Math.round(co/O.length*100)+'%) of '+O.length+' fits.</p></div></div>'+calHTML()+mixHTML()+achHTML()+dupHTML()+pollHTML();mixPreview()}
$("#insights").addEventListener("click",function(e){if(e.target.dataset.go)goTo(+e.target.dataset.go)});
var topBtn=$("#top");
function topShow(){topBtn.hidden=window.scrollY<(window.innerWidth<600?400:700)}
window.addEventListener("scroll",topShow,{passive:true});topShow();
topBtn.onclick=function(){window.scrollTo({top:0,behavior:"smooth"})};

/* ---------- add an outfit (builds JSON to paste into outfits.json / data.js) ---------- */
function suggestUnd(top,bottoms,vibe){
 var t=(top||"").toLowerCase(),b=(bottoms||"").toLowerCase(),v=(vibe||"").toLowerCase();
 var bra="White seamless t-shirt bra, 34C (guessed)",panties="White cotton bikini briefs (guessed)";
 if(/off-shoulder|strapless|tube|halter|bandeau/.test(t))bra="Nude strapless bra, 34C (guessed)";
 else if(/sports|workout|gym|nike|athletic/.test(t+" "+b+" "+v))bra="Black sports bra, 34C (guessed)";
 else if(/pajama|lounge|sweat|hoodie|fleece/.test(t+" "+b))bra="Gray wireless bralette, 34C (guessed)";
 else if(/date|dinner|lace|going out/.test(v+" "+t))bra="Black lace balconette bra, 34C (guessed)";
 if(/mini|legging|tight|fitted|bodycon|shorts/.test(b))panties="Black seamless thong (guessed)";
 else if(/date|dinner|lace/.test(v+" "+t))panties="Black lace thong (guessed)";
 return{bra:bra,panties:panties}}
function buildAddJSON(){
 var d=$("#a-date").value,dt=d?new Date(d+"T12:00:00"):null;
 var n=Math.max.apply(null,O.map(function(o){return o.n}))+1;
 return{n:n,date:dt?dt.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}):"",day:dt?dt.toLocaleDateString("en-US",{weekday:"long"}):"",iso:d||"",cap:$("#a-cap").value.trim(),top:$("#a-top").value.trim(),bottoms:$("#a-bottoms").value.trim(),shoes:$("#a-shoes").value.trim()||"White Air Force 1s (styled, not visible)",sug:1,socks:$("#a-socks").value.trim()||"White ankle socks (styled, not visible)",ssug:1,hair:$("#a-hair").value.trim(),bra:$("#a-bra").value.trim(),bsug:1,panties:$("#a-panties").value.trim(),psug:1,acc:$("#a-acc").value.trim()||"None visible",value:(function(v){return /\$\d/.test(v)?v:"$40–70"})($("#a-value").value.trim()),vibe:$("#a-vibe").value.trim(),weather:$("#a-weather").value.trim(),imgs:["images/o"+String(n).padStart(2,"0")+"a.jpg"],songs:[],covers:[],rep:[]}}
var asug=$("#a-suggest");if(asug)asug.onclick=function(){var u=suggestUnd($("#a-top").value,$("#a-bottoms").value,$("#a-vibe").value);$("#a-bra").value=u.bra;$("#a-panties").value=u.panties;toast("Underwear suggested — edit it if you like")};
var ab=$("#a-build");if(ab)ab.onclick=function(){var o=buildAddJSON();if(!o.top||!o.bottoms||!o.hair||!o.bra||!o.panties||!o.iso)return toast("Fill in date, top, bottoms, hair, bra and panties first");$("#a-out").value=JSON.stringify(o,null,1);toast("Outfit "+o.n+" JSON ready — copy it into outfits.json and data.js")};
var ac=$("#a-copy");if(ac)ac.onclick=function(){if(!$("#a-out").value)return toast("Build the JSON first");copy($("#a-out").value,"Copied outfit JSON")};
var ad=$("#a-dl");if(ad)ad.onclick=function(){if(!$("#a-out").value)return toast("Build the JSON first");download("outfit-"+(Math.max.apply(null,O.map(function(o){return o.n}))+1)+".json",$("#a-out").value,"application/json");toast("Downloaded outfit JSON")};
/* ---------- save an outfit straight into the site (V6) ---------- */
function getAdded(){var a=[];try{a=JSON.parse(localStorage.getItem("vj_added")||"[]")}catch(e){a=[]}return Array.isArray(a)?a:[]}
function renderAddedList(){
 var el=$("#added-list");if(!el)return;
 var a=getAdded();
 el.innerHTML=a.length?'<b>Your added outfits ('+a.length+')</b> '+a.map(function(o){return '<span class="addeditem">Outfit '+o.n+' &mdash; '+esc(o.top)+' / '+esc(o.bottoms)+' <button class="ghost sm" data-deladded="'+o.n+'">Delete</button></span>'}).join(""):'<span class="note">No outfits added yet in this browser.</span>'}
var asave=$("#a-save");if(asave)asave.onclick=function(){
 var o=buildAddJSON();
 if(!o.top||!o.bottoms||!o.hair||!o.bra||!o.panties||!o.iso)return toast("Fill in date, top, bottoms, hair, bra and panties first");
 var ph=$("#a-photo")?$("#a-photo").value.trim():"";
 o.imgs=ph?[ph]:[]; /* no photo file yet -> the card shows "No photo" instead of a broken image */
 var a=getAdded();a.push(o);store.set("vj_added",a);
 toast("Saved Outfit "+o.n+" — it is now in the grid, filters and stats");
 setTimeout(function(){location.reload()},700)};
var alist=$("#added-list");if(alist)alist.addEventListener("click",function(ev){
 var n=ev.target.dataset&&ev.target.dataset.deladded;if(!n)return;
 if(!confirm("Delete Outfit "+n+"? This removes the outfit you added in this browser."))return;
 store.set("vj_added",getAdded().filter(function(x){return String(x.n)!==String(n)}));purgeFit(+n);location.reload()});
renderAddedList();
/* ---------- V34: quality of life ---------- */
/* Shortcuts help overlay. */
function toggleShortcuts(show){
 var el=$("#shortcuts");if(!el)return;
 el.hidden=show===undefined?!el.hidden:!show}
$("#shortbtn").addEventListener("click",function(){toggleShortcuts()});
$("#shortcuts").addEventListener("click",function(e){if(e.target.matches(".x")||e.target.id==="shortcuts")toggleShortcuts(false)});
/* Recently viewed — the last 8 fits you opened, saved per browser. */
var RECENT=store.get("vj_recent",[]);
function renderRecent(){
 var el=$("#recent");if(!el)return;
 var list=RECENT.map(function(n){return BY[n]}).filter(Boolean);
 if(!list.length){el.hidden=true;el.innerHTML="";return}
 el.hidden=false;
 el.innerHTML='<span class="note" style="align-self:center;flex:none">Recently viewed:</span>'+list.map(function(o){return '<button class="rchip" data-go="'+o.n+'">'+phOrNone(o.imgs&&o.imgs[0],"",' alt=""')+'<span>Outfit '+o.n+"</span></button>"}).join("")}
function noteRecent(n){
 RECENT=[n].concat(RECENT.filter(function(x){return x!==n})).slice(0,8);
 store.set("vj_recent",RECENT);renderRecent()}
$("#recent").addEventListener("click",function(e){var b=e.target.closest("[data-go]");if(b)goTo(+b.dataset.go)});
/* Jump to an outfit by number. */
function jumpTo(){
 var n=+($("#jump").value||"");
 if(!n||!BY[n])return toast(n?"No outfit "+n:"Type an outfit number first");
 goTo(n)}
$("#jumpbtn").addEventListener("click",jumpTo);
$("#jump").addEventListener("keydown",function(e){if(e.key==="Enter")jumpTo()});
/* Export favorites as a file. */
$("#expfav").addEventListener("click",function(){
 var s=O.filter(function(o){return FAV.indexOf(o.n)>-1});
 if(!s.length)return toast("No favorites yet: tap ☆ on a fit");
 download("victoria-favorites-"+today()+".json",JSON.stringify(s.map(cleanAdded),null,1),"application/json");
 toast("Exported "+s.length+" favorites")});
/* Grid / List view toggle (drives the same density setting as the panel). */
$("#viewtoggle").addEventListener("click",function(){
 var d=store.get("vj_density","comfy");applyDensity(d==="list"?"comfy":"list")});
/* Bulk select: select everything currently shown. */
$("#selall").addEventListener("click",function(){
 shownFits().forEach(function(o){if(SEL.indexOf(o.n)<0)SEL.push(o.n)});
 O.forEach(function(o){if(SEL.indexOf(o.n)>-1)paintCard(o)});
 selUpdate();toast(SEL.length+" selected")});
/* Copy the fit open in the lightbox. */
$("#lbcopy").addEventListener("click",function(){
 var e=lb.list[lb.k];if(!e)return;
 copy(fitText(e[0]),"Copied Outfit "+e[0].n)});
$("#lblook").addEventListener("click",function(){
 var e=lb.list[lb.k];if(!e)return;
 copy(lookText(e[0]),"Copied look for Outfit "+e[0].n)});
/* First-run hint — dismiss it once and it stays gone. */
function applyHint(){
 var el=$("#hint");if(!el)return;
 el.hidden=store.get("vj_hint",0)===1}
$("#hintx").addEventListener("click",function(){store.set("vj_hint",1);applyHint()});
/* Outfit and song counts on the tab buttons. */
function renderTabCounts(){
 $$("#tabs button").forEach(function(b){
  if(b.dataset.t==="o")b.textContent="Outfits ("+O.length+")";
  else if(b.dataset.t==="s")b.textContent="Songs ("+sgKeys.length+")"})}

/* ---------- boot ---------- */
O.forEach(function(o){if(!o.bra||!o.panties)console.warn("Outfit "+o.n+" is missing bra/panties",o)});
$("#count").textContent=O.length+" outfits · "+O.filter(function(o){return (o.panties||"").indexOf("thong")>-1}).length+" thongs · "+O.filter(function(o){return ((o.bra||"")+" "+(o.panties||"")).indexOf("lace")>-1}).length+" lace · "+sgKeys.length+" songs · "+O.reduce(function(a,o){return a+(o.imgs||[]).length},0)+" photos";
/* V24 #25: Your own cover photo — pick any fit's photo as the site's banner.
   Tap the 🖼️ on a card to set it, tap it again on the same card to remove it. */
var COVER=store.get("vj_cover",null);
function applyCover(){
 var el=$("#coverph");if(!el)return;
 var o=COVER&&BY[COVER];
 if(o&&o.imgs&&o.imgs[0]){var s=photoSlot(o.imgs[0]);
  if(s){el.style.backgroundImage="url("+s.sheet+")";el.style.backgroundSize="300% 400%";el.style.backgroundPosition=phPos(s)}
  else{el.style.backgroundImage="url('"+o.imgs[0]+"')";el.style.backgroundSize="";el.style.backgroundPosition=""}
  el.hidden=false}
 else{el.style.backgroundImage="";el.style.backgroundSize="";el.style.backgroundPosition="";el.hidden=true}}
function setCover(n){
 if(COVER===n){COVER=null;store.set("vj_cover",null);applyCover();O.forEach(paintCard);return toast("Cover photo removed")}
 COVER=n;store.set("vj_cover",n);applyCover();O.forEach(paintCard);toast("Cover photo set — Outfit "+n)}
/* V23 #22: Worn-it counter — tap every time a fit comes back, so repeats get
   counted automatically. */
var WORN=store.get("vj_worn",{});
function wornFit(o){
 WORN[o.n]=(WORN[o.n]||0)+1;store.set("vj_worn",WORN);paintCard(BY[o.n]);toast("Outfit "+o.n+" — worn "+WORN[o.n]+"×")}
/* V23 #23: Fit of the week poll — four fits picked by the week number, one
   vote per week (you can change it). */
function weekNum(){return Math.floor(Date.now()/604800000)}
var POLL=store.get("vj_poll",{week:-1,votes:{},voted:null});
function pollCands(){
 var seed=weekNum(),x=seed;
 function rnd(){x=(x*1103515245+12345)%2147483648;return x/2147483648}
 var idx=[],n=O.length;
 while(idx.length<4&&idx.length<n){var i=Math.floor(rnd()*n);if(idx.indexOf(i)<0)idx.push(i)}
 return idx.map(function(i){return O[i]})}
function pollHTML(){
 var wk=weekNum();
 if(POLL.week!==wk)POLL={week:wk,votes:{},voted:null};
 var cands=pollCands(),total=Object.keys(POLL.votes).reduce(function(a,k){return a+(POLL.votes[k]||0)},0);
 var rows=cands.map(function(o){var v=POLL.votes[o.n]||0;
  return '<li>'+phOrNone(o.imgs&&o.imgs[0],"",' alt="Outfit '+o.n+'"')+'<div><b>Outfit '+o.n+'</b> · '+esc(o.top.slice(0,36))+'<div class="mrow" style="margin-top:6px"><span>'+v+' vote'+(v===1?"":"s")+'</span><i style="width:'+(total?Math.max(2,v/total*100):2)+'%"></i><span>'+(total?Math.round(v/total*100):0)+'%</span></div><button class="ghost sm" data-pollvote="'+o.n+'">'+(POLL.voted===o.n?"✓ Your pick":"Vote")+"</button></div></li>"}).join("");
 return '<div class="panel" style="margin-top:14px"><h2>🗳️ Fit of the week</h2><p class="note">Vote for the best of these four — the poll resets every Monday. '+total+' vote'+(total===1?"":"s")+' so far.</p><ul class="polllist">'+rows+"</ul></div>"}
$("#insights").addEventListener("click",function(e){
 var b=e.target.closest("[data-pollvote]");if(!b)return;
 var n=+b.dataset.pollvote,wk=weekNum();
 if(POLL.week!==wk)POLL={week:wk,votes:{},voted:null};
 if(POLL.voted===n)return;
 if(POLL.voted!=null&&POLL.votes[POLL.voted])POLL.votes[POLL.voted]--;
 POLL.votes[n]=(POLL.votes[n]||0)+1;POLL.voted=n;store.set("vj_poll",POLL);renderInsights();toast("Voted for Outfit "+n)});
/* V22 #19: Daily drip reminder — a notification with the Outfit of the Day
   every day at your chosen time. Needs the browser's notification permission. */
var DRIP=store.get("vj_drip",{on:false,time:"09:00",done:""});
function dripState(){
 var t=$("#dript");if(t)t.value=DRIP.time;
 var s=$("#dripstate");if(s)s.textContent=DRIP.on?("On — every day at "+DRIP.time):"Off"}
function checkDrip(){
 if(!DRIP.on||typeof Notification==="undefined"||Notification.permission!=="granted")return;
 var now=new Date(),hh=String(now.getHours()).padStart(2,"0")+":"+String(now.getMinutes()).padStart(2,"0");
 if(hh>=DRIP.time&&DRIP.done!==today()){
  DRIP.done=today();store.set("vj_drip",DRIP);
  var o=BY[ootdN]||O[0];
  try{new Notification("✨ Outfit of the Day",{body:"Outfit "+o.n+" — "+o.top+" · "+o.bottoms})}catch(e){}}}
$("#dripbtn").onclick=function(){
 if(DRIP.on){DRIP.on=false;store.set("vj_drip",DRIP);dripState();return toast("Daily drip off")}
 if(typeof Notification==="undefined")return toast("Notifications aren’t available in this browser");
 var go=function(){DRIP.on=true;DRIP.time=$("#dript").value||"09:00";store.set("vj_drip",DRIP);dripState();toast("Daily drip on — every day at "+DRIP.time)};
 if(Notification.permission==="granted")go();
 else if(Notification.requestPermission){var pr=null;try{pr=Notification.requestPermission()}catch(e){}
  if(pr&&pr.then)pr.then(function(p){if(p==="granted")go();else toast("Notifications blocked — allow them to get the drip")});
  else if(Notification.requestPermission.length)Notification.requestPermission(function(p){if(p==="granted")go();else toast("Notifications blocked — allow them to get the drip")});
  else toast("Notifications aren’t available in this browser")}
 else toast("Notifications aren’t available in this browser")};
$("#dript").addEventListener("change",function(){if(DRIP.on){DRIP.time=this.value;store.set("vj_drip",DRIP);dripState()}});
/* V22 #20: Bulk select — tick several fits, then favorite, wishlist, copy or
   buy them all at once. */
var SEL=[];
function selUpdate(){
 var bb=$("#bulkbar");if(!bb)return;
 bb.hidden=!SEL.length;
 var c=$("#bulkcount");if(c)c.textContent=SEL.length+" selected"}
function toggleSel(n){
 var i=SEL.indexOf(n);
 if(i>-1)SEL.splice(i,1);else SEL.push(n);
 paintCard(BY[n]);selUpdate()}
$("#selmode").onclick=function(){
 var on=document.body.classList.toggle("selmode");
 this.classList.toggle("on",on);
 if(!on){var old=SEL.slice();SEL=[];old.forEach(function(n){paintCard(BY[n])});selUpdate()}
 toast(on?"Select mode — tap the ☑ on any card":"Select mode off")};
$("#bulkbar").addEventListener("click",function(e){
 var b=e.target.closest("button");if(!b)return;
 var act=b.dataset.bulk;
 if(act==="clear"){var old=SEL.slice();SEL=[];old.forEach(function(n){paintCard(BY[n])});selUpdate();return}
 if(!SEL.length)return;
 if(act==="fav"){SEL.forEach(function(n){if(FAV.indexOf(n)<0)FAV.push(n)});store.set("vj_fav",FAV);SEL.slice().forEach(function(n){paintCard(BY[n])});renderStats();toast(SEL.length+" fits favorited")}
 else if(act==="want"){SEL.forEach(function(n){if(WANT.indexOf(n)<0)WANT.push(n)});store.set("vj_want",WANT);SEL.slice().forEach(function(n){paintCard(BY[n])});renderStats();renderBank();toast(SEL.length+" fits added to your wishlist")}
 else if(act==="copy"){copy(SEL.map(function(n){return fitText(BY[n])}).join("\n\n"),"Copied "+SEL.length+" fits")}
 else if(act==="buy"){
  var items=SEL.map(function(n){return BY[n]}).filter(function(o){return o&&!owned(o.n)});
  if(!items.length)return toast("All of those are already owned");
  var total=items.reduce(function(a,o){return a+price(o)},0);
  if(bal()<total)return toast("Not enough in the bank ("+m2(bal())+" — needs "+m2(total)+")");
  if(!confirm("Buy "+items.length+" fits for "+m2(total)+"?"))return;
  items.forEach(function(o){BK.tx.push({id:Date.now()+Math.random(),date:today(),type:"wd",amt:price(o),cat:"Outfit",note:"Outfit "+o.n+" · "+o.top.slice(0,40),fit:o.n,est:price(o)});var wi=WANT.indexOf(o.n);if(wi>-1)WANT.splice(wi,1)});
  store.set("vj_want",WANT);saveBK();SEL.slice().forEach(function(n){paintCard(BY[n])});renderBank();renderStats();selUpdate();toast("Bought "+items.length+" fits for "+m2(total))}});
/* V20 #13: Fit notes — your own note on any fit, shown on its card. */
var NOTES=store.get("vj_notes",{});
function noteFit(o){
 var cur=NOTES[o.n]||"",v=null;
 try{v=window.prompt("Note for Outfit "+o.n+":",cur)}catch(e){v=null}
 if(v===null)return;
 v=v.trim();
 if(v)NOTES[o.n]=v;else delete NOTES[o.n];
 store.set("vj_notes",NOTES);paintCard(BY[o.n]);toast(v?"Note saved":"Note removed")}
/* V20 #14: Add by photo — pick a screenshot and it lands in the Add form with
   the photo attached, ready to fill in and save. */
$("#photofind").addEventListener("change",function(){
 var f=this.files&&this.files[0];if(!f)return;
 var r=new FileReader();
 r.onload=function(){
  var ph=$("#a-photo");if(ph)ph.value=r.result;
  var form=$("#addform");if(form){form.open=true;try{form.scrollIntoView({behavior:"smooth"})}catch(e){}}
  toast("Photo attached — fill in the details and hit Save outfit")};
 r.readAsDataURL(f);this.value=""});
/* V21 #16: PDF lookbook export — a standalone, print-ready lookbook of your
   favorites (or everything shown) as an HTML file. Open it and print → Save as
   PDF. The photos use the same relative paths, so keep it next to the images. */
$("#pdflb").onclick=function(){
 var s=FAV.length?O.filter(function(o){return FAV.indexOf(o.n)>-1}):shownFits();
 if(!s.length)return toast("Nothing to put in the lookbook");
 var rows=s.map(function(o){return '<div class="lk">'+phOrNone(o.imgs&&o.imgs[0],"",' alt="Outfit '+o.n+'"')+'<div><h2>Outfit '+o.n+'</h2><p>'+esc(o.top)+' · '+esc(o.bottoms)+'</p><p>'+esc(o.shoes)+' · '+esc(o.vibe)+'</p><p>est. value '+esc(o.value)+'</p></div></div>'}).join("");
 var doc='<!DOCTYPE html><html><head><meta charset="utf-8"><title>Victoria Jaimes — Lookbook</title><style>body{font-family:Georgia,serif;margin:24px;color:#2a1f24}.lk{display:flex;gap:16px;margin-bottom:24px;page-break-inside:avoid}.lk .ph{width:220px;height:293px;border-radius:10px;background-repeat:no-repeat}.lk .noph{display:flex;align-items:center;justify-content:center;background:#fde6ee;color:#7a6870;font-size:1rem}.lk h2{margin:0 0 6px}</style></head><body><h1>Victoria Jaimes — Lookbook</h1><p>'+s.length+' fits · '+today()+'</p>'+rows+'<p>Print this page and choose “Save as PDF”.</p></body></html>';
 download("victoria-lookbook-"+today()+".html",doc,"text/html");
 toast("Lookbook downloaded — open it and print → Save as PDF")};
/* V21 #17: Custom fonts — pick the site's font like you pick its color. */
function applyFont(f){
 f=(f===undefined)?store.get("vj_font",""):f;store.set("vj_font",f);
 if(f)document.documentElement.style.setProperty("--font",f);else document.documentElement.style.removeProperty("--font");
 var p=$("#fontpick");if(p)p.value=f}
$("#fontpick").addEventListener("change",function(){applyFont(this.value)});
/* V21 #18: Card styles — rounded, sharp, big shadows, or minimal. */
function applyCardStyle(s){
 s=s||store.get("vj_cardstyle","round");store.set("vj_cardstyle",s);
 var g=$("#grid");g.classList.remove("cs-sharp","cs-shadow","cs-minimal","cs-glass","cs-outline");if(s!=="round")g.classList.add("cs-"+s);
 $$("#cardstyle button").forEach(function(b){b.classList.toggle("on",b.dataset.s===s)})}
$("#cardstyle").addEventListener("click",function(e){var b=e.target.closest("button");if(b)applyCardStyle(b.dataset.s)});
/* V20 #15: Duplicate detector — groups wearing the same top + bottoms that
   aren't linked as repeats yet. */
function dupHTML(){
 var groups={};
 O.forEach(function(o){var k=(o.top+" | "+o.bottoms).toLowerCase();(groups[k]=groups[k]||[]).push(o)});
 var gs=Object.keys(groups).map(function(k){return groups[k]}).filter(function(g){return g.length>1});
 function linked(g){return g.every(function(o){return g.every(function(x){return x===o||(o.rep||[]).indexOf(x.n)>-1})})}
 var unlinked=gs.filter(function(g){return !linked(g)}),linkedN=gs.length-unlinked.length;
 var h='<div class="panel" style="margin-top:14px"><h2>🔍 Possible duplicates</h2>';
 if(!unlinked.length)h+='<p class="note">No unlinked duplicates — '+linkedN+' repeat group'+(linkedN===1?"":"s")+' already linked both ways.</p>';
 else h+='<p class="note">'+unlinked.length+' group'+(unlinked.length===1?"":"s")+' wear the same top + bottoms but aren’t linked as repeats yet:</p><ul class="inslist">'+unlinked.map(function(g){return '<li><span>'+esc(g[0].top)+' · '+esc(g[0].bottoms)+'</span><span>'+g.map(function(o){return '<a data-go="'+o.n+'">Outfit '+o.n+"</a>"}).join(" ")+"</span></li>"}).join("")+"</ul>";
 return h+"</div>"}
/* V19 #10: Achievements — badges for milestones, checked live from the Bank,
   favorites, wishlist and wardrobe. */
function ownCount(){return BK.tx.filter(function(t){return t.fit}).length}
function spentFit(){return BK.tx.filter(function(t){return t.fit}).reduce(function(a,t){return a+t.amt},0)}
var ACH=[
 {icon:"🛍️",name:"First fit",desc:"Buy your first outfit",ok:function(){return ownCount()>0}},
 {icon:"🛒",name:"Shopaholic",desc:"Own 10 fits",ok:function(){return ownCount()>=10}},
 {icon:"💸",name:"High roller",desc:"Spend $500 on fits",ok:function(){return spentFit()>=500}},
 {icon:"👙",name:"Thong collector",desc:"50 thongs in the wardrobe",ok:function(){return O.filter(function(o){return (o.panties||"").indexOf("thong")>-1}).length>=50}},
 {icon:"💕",name:"Lace lover",desc:"20 lace pieces",ok:function(){return O.filter(function(o){return ((o.bra||"")+" "+(o.panties||"")).indexOf("lace")>-1}).length>=20}},
 {icon:"✅",name:"Wishlist zero",desc:"Buy everything on your wishlist",ok:function(){return WANT.length===0&&ownCount()>0}},
 {icon:"⭐",name:"Superfan",desc:"Favorite 10 fits",ok:function(){return FAV.length>=10}},
 {icon:"🐷",name:"Saver",desc:"Bank balance $500+",ok:function(){return bal()>=500}},
 {icon:"👑",name:"Completionist",desc:"Own all "+O.length+" fits",ok:function(){return ownCount()>=O.length}}];
function achHTML(){
 var un=ACH.filter(function(a){return a.ok()}).length;
 return '<div class="panel" style="margin-top:14px"><h2>🏆 Achievements</h2><p class="note">'+un+' of '+ACH.length+' unlocked.</p><div class="achgrid">'+ACH.map(function(a){var u=a.ok();return '<div class="ach'+(u?" on":"")+'"><span class="achic">'+(u?a.icon:"🔒")+'</span><b>'+a.name+'</b><small>'+a.desc+"</small></div>"}).join("")+"</div></div>"}
/* V19 #11: Share as an image — draw the fit's photo + details onto a canvas
   and download it as a PNG you can post or send. */
function shareCard(o){
 var cv=document.createElement("canvas");cv.width=620;cv.height=900;
 var ctx=cv.getContext("2d");
 if(!ctx)return toast("Sharing as an image isn’t supported in this browser");
 var src=o.imgs&&o.imgs[0]||"",sl=photoSlot(src);
 var img=new Image();
 img.onload=function(){
  ctx.fillStyle="#fff7f9";ctx.fillRect(0,0,620,900);
  if(sl)ctx.drawImage(img,sl.col*620,sl.row*1063,620,1063,0,0,620,827);else ctx.drawImage(img,0,0,620,827);
  ctx.fillStyle="#2a1f24";ctx.font="bold 34px Georgia,serif";ctx.fillText("Outfit "+o.n,24,868);
  ctx.font="20px Georgia,serif";ctx.fillText(o.top.slice(0,44),24,895);
  cv.toBlob(function(b){if(!b)return toast("Couldn’t make the image");var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="victoria-outfit-"+o.n+".png";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1000);toast("Shared Outfit "+o.n+" as an image")},"image/png")};
 img.onerror=function(){toast("Couldn’t load the photo to share it")};
 img.src=sl?sl.sheet:src}
/* V19 #12: Grid density — comfortable, compact, or a list, saved per browser. */
function applyDensity(d){
 d=d||store.get("vj_density","comfy");store.set("vj_density",d);
 var g=$("#grid");g.classList.remove("dense","list","roomy");if(d==="compact")g.classList.add("dense");else if(d==="list")g.classList.add("list");else if(d==="roomy")g.classList.add("roomy");
 $$("#density button").forEach(function(b){b.classList.toggle("on",b.dataset.d===d)});
 var vt=$("#viewtoggle");if(vt)vt.textContent=d==="list"?"▦ Grid view":"☰ List view"}
$("#density").addEventListener("click",function(e){var b=e.target.closest("button");if(b)applyDensity(b.dataset.d)});
/* V29: UI size adjuster — scales the whole interface, saved per browser. */
function applyUiScale(p){
 p=p==null?store.get("vj_uiscale",100):p;
 p=Math.max(80,Math.min(130,+p||100));
 store.set("vj_uiscale",p);
 document.body.style.setProperty("zoom",p/100);
 var s=$("#uiscale"),v=$("#uiscaleVal");
 if(s)s.value=p; if(v)v.textContent=p+"%"}
$("#uiscale").addEventListener("input",function(e){applyUiScale(e.target.value)});
$("#uiscaleReset").addEventListener("click",function(){applyUiScale(100)});
/* V34: animations on/off and compact mode, saved per browser, plus a reset
   for every appearance setting. Favorites, wishlist, Bank and backup are
   never touched by the reset — it only clears the look-and-feel keys. */
function applyAnim(on){
 on=on==null?store.get("vj_anim",true):on;store.set("vj_anim",on);
 document.body.classList.toggle("noanim",!on);
 var b=$("#animBtn");if(b){b.textContent=on?"On":"Off";b.classList.toggle("on",on)}}
$("#animBtn").addEventListener("click",function(){applyAnim(!store.get("vj_anim",true))});
function applyCompact(on){
 on=on==null?store.get("vj_compact",false):on;store.set("vj_compact",on);
 document.body.classList.toggle("compact",on);
 var b=$("#compactBtn");if(b){b.textContent=on?"On":"Off";b.classList.toggle("on",on)}}
$("#compactBtn").addEventListener("click",function(){applyCompact(!store.get("vj_compact",false))});
$("#custreset").addEventListener("click",function(){
 if(!confirm("Reset all appearance settings (theme, colors, background, font, cards, grid, size) to the defaults? Your outfits, favorites, wishlist and Bank stay as they are."))return;
 ["vj_accent","vj_sticker","vj_grad","vj_bg","vj_density","vj_font","vj_cardstyle","vj_uiscale","vj_theme","vj_themepreset","vj_anim","vj_compact"].forEach(function(k){store.remove(k)});
 applyTheme();applyAccent();applySticker();applyGrad();applyBg();applyDensity();applyFont();applyCardStyle();applyUiScale();applyAnim();applyCompact();syncPresetHighlight();
 toast("Customization reset to defaults")});
/* V18 #9: On this day — fits posted on today's month and day, any year. */
function renderOTD(){
 var el=$("#otd");if(!el)return;
 var md=today().slice(5),list=O.filter(function(o){return o.iso.slice(5)===md});
 if(!list.length){el.hidden=true;return}
 el.hidden=false;
 var label=MN[+md.slice(0,2)-1]+" "+(+md.slice(3));
 el.innerHTML='<div class="panel"><h2>📅 On this day</h2><p class="note">Posted on '+label+' in past years: '+list.map(function(o){return '<a data-go="'+o.n+'">Outfit '+o.n+"</a>"}).join(", ")+"</p></div>"}
$("#otd").addEventListener("click",function(e){if(e.target.dataset.go)goTo(+e.target.dataset.go)});
/* V26: all customization lives in a pop-up panel you can minimize.
   Theme, accent color, RGB, header gradient, background, font, stickers,
   grid density and card style all moved here from the header and toolbar. */
var CUST=store.get("vj_custpanel","closed");
function applyCust(){
 var p=$("#custpanel"),f=$("#custfab");
 if(CUST==="closed"){p.hidden=true;f.hidden=false}
 else{p.hidden=false;f.hidden=true;p.classList.toggle("min",CUST==="min")}
 $("#custmin").textContent=CUST==="min"?"+":"—";
 $("#custmin").title=CUST==="min"?"Expand":"Minimize"}
$("#custfab").onclick=function(){CUST="open";store.set("vj_custpanel",CUST);applyCust()};
$("#custx").onclick=function(){CUST="closed";store.set("vj_custpanel",CUST);applyCust()};
$("#custmin").onclick=function(ev){ev.stopPropagation();CUST=CUST==="min"?"open":"min";store.set("vj_custpanel",CUST);applyCust()};
$("#custpanel .custhead").addEventListener("click",function(ev){if(ev.target.closest("button"))return;CUST=CUST==="min"?"open":"min";store.set("vj_custpanel",CUST);applyCust()});
/* V30: purge stale refs — when an added outfit is deleted, its number could
   linger in favorites, wishlist, notes, worn counts, the cover photo or the
   poll, and the counts would keep counting a fit that no longer exists. */
function purgeFit(n){
 var ch=false;
 if(FAV.indexOf(n)>-1){FAV.splice(FAV.indexOf(n),1);ch=true}
 if(WANT.indexOf(n)>-1){WANT.splice(WANT.indexOf(n),1);ch=true}
 if(NOTES[n]){delete NOTES[n];ch=true}
 if(WORN[n]){delete WORN[n];ch=true}
 if(COVER===n){COVER=null;ch=true}
 if(POLL&&POLL.voted===n){POLL.voted=null;if(POLL.votes)delete POLL.votes[n];ch=true}
 if(ch){store.set("vj_fav",FAV);store.set("vj_want",WANT);store.set("vj_notes",NOTES);store.set("vj_worn",WORN);store.set("vj_cover",COVER);store.set("vj_poll",POLL)}}
(function(){var ch=false,fl=FAV.length,wl=WANT.length;
 FAV=FAV.filter(function(n){return BY[n]});WANT=WANT.filter(function(n){return BY[n]});
 if(FAV.length!==fl||WANT.length!==wl)ch=true;
 Object.keys(NOTES).forEach(function(k){if(!BY[+k]){delete NOTES[k];ch=true}});
 Object.keys(WORN).forEach(function(k){if(!BY[+k]){delete WORN[k];ch=true}});
 if(COVER!=null&&!BY[COVER]){COVER=null;ch=true}
 if(POLL&&POLL.voted!=null&&!BY[POLL.voted]){POLL.voted=null;ch=true}
 if(POLL&&POLL.votes){Object.keys(POLL.votes).forEach(function(k){if(!BY[+k]){delete POLL.votes[k];ch=true}})}
 if(ch){store.set("vj_fav",FAV);store.set("vj_want",WANT);store.set("vj_notes",NOTES);store.set("vj_worn",WORN);store.set("vj_cover",COVER);store.set("vj_poll",POLL);renderStats()}})();
$("#bdate").value=today();fillCats();fillExpCats();applyTheme();applyAccent();applySticker();applyGrad();applyBg();applyDensity();applyFont();applyCardStyle();applyCover();applyUiScale();applyAnim();applyCompact();applyCust();applyHint();dripState();checkDrip();setInterval(checkDrip,60000);apply();watchPhotos();renderSongs();renderBank();renderVibes();renderOOTD();renderOTD();renderInsights();renderLog();renderRecent();renderTabCounts();
var t0=store.get("vj_tab","o");tab(["o","s","b","i","l"].indexOf(t0)>-1?t0:"o");
hashGo();
})();

