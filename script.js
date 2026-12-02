/* Amun-Ra Relics — shared script (auth, products, cart, favorites, UI) */
/* To use real photos: add  photo:"imgs/photos/yourfile.jpg"  to a product; the SVG in img is the fallback. */
const PRODUCTS=[
{id:1,name:"Anubis Stele",category:"Artifacts",price:420,img:"imgs/photos/anubis-stele.jpg",pos:"50% 40%"},
{id:2,name:"Abu Simbel Great Hall",category:"Monuments",price:260,img:"imgs/photos/abu-simbel-hall.jpg",pos:"50% 50%"},
{id:3,name:"Nefertiti Golden Portrait",category:"Pharaohs",price:350,img:"imgs/photos/nefertiti-gold.jpg",pos:"50% 35%"},
{id:4,name:"Temple of Abu Simbel",category:"Monuments",price:280,img:"imgs/photos/abu-simbel-temple.jpg",pos:"50% 45%"},
{id:5,name:"Golden Sarcophagus Chamber",category:"Pharaohs",price:520,img:"imgs/photos/sarcophagus-chamber.jpg",pos:"50% 50%"},
{id:6,name:"Ramesses II Colossus",category:"Pharaohs",price:310,img:"imgs/photos/ramesses-museum.jpg",pos:"50% 30%"},
{id:7,name:"Nefertiti & the Guardian Gods",category:"Pharaohs",price:290,img:"imgs/photos/nefertiti-guardians.jpg",pos:"50% 40%"},
{id:8,name:"Golden Tomb Chamber",category:"Artifacts",price:450,img:"imgs/photos/golden-tomb.jpg",pos:"50% 45%"},
{id:9,name:"Colossus of the Temple",category:"Monuments",price:330,img:"imgs/photos/temple-colossus.jpg",pos:"50% 25%"},
{id:10,name:"Royal Sarcophagus",category:"Artifacts",price:480,img:"imgs/photos/royal-sarcophagus.jpg",pos:"50% 35%"},
{id:11,name:"Pyramids of Giza",category:"Monuments",price:150,img:"imgs/photos/giza-pyramids.jpg",pos:"50% 45%"},
{id:12,name:"Blue Osiris Statue",category:"Pharaohs",price:370,img:"imgs/photos/blue-osiris.jpg",pos:"50% 40%"},
{id:13,name:"Hathor Columns of Dendera",category:"Monuments",price:240,img:"imgs/photos/dendera-columns.jpg",pos:"50% 40%"},
{id:14,name:"Guardian Anubis",category:"Artifacts",price:390,img:"imgs/photos/guardian-anubis.jpg",pos:"50% 25%"},
{id:15,name:"Golden Pharaoh Queen",category:"Pharaohs",price:340,img:"imgs/photos/golden-queen.jpg",pos:"50% 35%"},
{id:16,name:"Ankh & Eye of Horus",category:"Symbols",price:180,img:"imgs/photos/ankh-eye.jpg",pos:"50% 50%"}];
const $=id=>document.getElementById(id);
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
let cart=[],favorites=[],currentList=PRODUCTS,io;
const user=()=>{try{return JSON.parse(sessionStorage.getItem('currentUser'))||read('currentUser',null)}catch(e){return read('currentUser',null)}};
const key=(k,u=user())=>k+'_'+(u?u.email:'guest');
const find=id=>PRODUCTS.find(p=>p.id===id);
const src=p=>p.img;
const imgTag=(p,c='')=>`<img class="${c}" src="${src(p)}" alt="${p.name}" loading="lazy" style="object-position:${p.pos||'center'}">`;
const subtotal=()=>cart.reduce((s,c)=>s+find(c.id).price*c.qty,0);
const count=()=>cart.reduce((s,c)=>s+c.qty,0);

/* navigation with fade transition */
function go(p){document.body.classList.add('leaving');setTimeout(()=>{location.href=p},230)}
function redirectTo(p){go(p)}

/* auth */
function register(){
 const f=$('firstName').value.trim(),l=$('lastName').value.trim(),e=$('email').value.trim().toLowerCase(),p=$('password').value;
 if(!f||!l||!e||p.length<6)return alert('Please fill every field. Password needs at least 6 characters.');
 const users=read('users',[]);
 if(users.some(u=>u.email===e))return alert('This email is already registered.');
 users.push({firstName:f,lastName:l,email:e,password:p});write('users',users);
 alert('Welcome to the dynasty! Please log in.');redirectTo('login.html');
}
function login(){
 const e=$('email').value.trim().toLowerCase(),p=$('password').value;
 const u=read('users',[]).find(x=>x.email===e&&x.password===p);
 if(!u)return alert('Wrong email or password.');
 const g=read(key('cart',null),[]),gf=read(key('favs',null),[]),uc=read(key('cart',u),[]),uf=read(key('favs',u),[]);
 g.forEach(i=>{const x=uc.find(c=>c.id===i.id);x?x.qty+=i.qty:uc.push(i)});   // merge guest cart
 write(key('cart',u),uc);write(key('favs',u),[...new Set([...uf,...gf])]);
 localStorage.removeItem(key('cart',null));localStorage.removeItem(key('favs',null));
 const keep=$('rememberMe')&&$('rememberMe').checked;   // Remember Me: persistent vs. this tab only
 if(keep)write('currentUser',u);else sessionStorage.setItem('currentUser',JSON.stringify(u));
 const next=read('afterLogin',null);localStorage.removeItem('afterLogin');
 redirectTo(next||'loggedin.html');
}
function logout(){localStorage.removeItem('currentUser');sessionStorage.removeItem('currentUser');redirectTo('index.html')}

/* state */
function loadCartAndFavorites(){cart=read(key('cart'),[]);favorites=read(key('favs'),[])}
function save(){write(key('cart'),cart);write(key('favs'),favorites)}
function refresh(){renderCartItems();renderFavoriteItems();updateCartDropdown()}

/* cart actions */
function addToCart(id,btn){
 const i=cart.find(c=>c.id===id);i?i.qty++:cart.push({id,qty:1});
 save();refresh();bumpBadge();
 toast(`<b>${find(id).name}</b> added to cart <a href="cart.html">View cart</a>`);
 if(btn){const t=btn.textContent;btn.classList.add('added');btn.textContent='Added ✓';setTimeout(()=>{btn.classList.remove('added');btn.textContent=t},1100)}
}
function changeQty(id,d){const i=cart.find(c=>c.id===id);if(!i)return;i.qty+=d;if(i.qty<1)cart=cart.filter(c=>c.id!==id);save();refresh()}
function removeFromCart(id){cart=cart.filter(c=>c.id!==id);save();refresh()}
function toggleFavorite(id){
 favorites=favorites.includes(id)?favorites.filter(f=>f!==id):[...favorites,id];
 save();renderProducts(currentList);renderFavoriteItems();
}
function checkout(){
 if(!cart.length)return toast('Your cart is empty — add a treasure first.');
 if(!user()){write('afterLogin','cart.html');toast('Please log in to complete your order.');return setTimeout(()=>redirectTo('login.html'),900)}
 const total=subtotal(),ref='ARR-'+Date.now().toString(36).toUpperCase();
 cart=[];save();refresh();
 const o=document.createElement('div');o.className='order-overlay';
 o.innerHTML=`<div class="order-box"><div class="ank">☥</div><h3>Order confirmed</h3><p>Thank you, ${user().firstName}. Order <b>${ref}</b> for <b>$${total}</b> is on its way across the Nile.</p><button class="btn checkout-btn">Continue shopping</button></div>`;
 o.querySelector('button').onclick=()=>{o.remove();redirectTo('loggedin.html')};
 document.body.appendChild(o);
}

/* UI helpers */
function toast(html){
 document.querySelectorAll('.toast-egypt').forEach(t=>t.remove());
 const t=document.createElement('div');t.className='toast-egypt';t.innerHTML=html;document.body.appendChild(t);
 setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),300)},2600);
}
function bumpBadge(){const b=$('cartCount');if(!b)return;b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')}

/* rendering */
function renderProducts(list){
 currentList=list;const row=$('products-row');if(!row)return;
 row.innerHTML=list.length?list.map(p=>`<div class="col-lg-3 col-md-4 col-sm-6 product-col reveal"><div class="product-card">
 <button class="fav-btn" title="Favorite" onclick="toggleFavorite(${p.id})"><i class="${favorites.includes(p.id)?'fas':'far'} fa-heart"></i></button>
 <div class="img-wrap">${imgTag(p)}</div>
 <div class="card-body"><span class="badge-cat">${p.category}</span><h5>${p.name}</h5><p class="price">$${p.price}</p>
 <button class="btn add-btn" onclick="addToCart(${p.id},this)">Add to Cart</button></div></div></div>`).join(''):'<div class="col-12 empty">No treasures found in this tomb.</div>';
 observe();
}
function searchProducts(){
 const q=($('searchBox').value||'').toLowerCase().trim(),t=$('searchType').value;
 renderProducts(PRODUCTS.filter(p=>p[t].toLowerCase().includes(q)));
}
function renderCartItems(){
 const box=$('cart-items');if(!box)return;
 box.innerHTML=cart.length?cart.map(c=>{const p=find(c.id);return `<div class="cart-row row align-items-center no-gutters">
 <div class="col-md-2 col-12">${imgTag(p)}</div>
 <div class="col-md-3 col-6 pl-md-3"><h5 class="mb-0">${p.name}</h5><small>${p.category}</small></div>
 <div class="col-md-2 col-6 text-center price">$${p.price}</div>
 <div class="col-md-2 col-6 text-center mt-2 mt-md-0"><span class="qty"><button onclick="changeQty(${p.id},-1)">−</button>${c.qty}<button onclick="changeQty(${p.id},1)">+</button></span></div>
 <div class="col-md-2 col-6 text-center mt-2 mt-md-0 price">$${p.price*c.qty}</div>
 <div class="col-md-1 col-12 text-md-right mt-2 mt-md-0"><button class="btn btn-sm btn-outline-danger" onclick="removeFromCart(${p.id})">✕</button></div></div>`}).join(''):'<div class="cart-empty empty">Your cart is empty<br><a href="loggedin.html" class="btn add-btn mt-3">Explore the treasures</a></div>';
 $('totalPrice').textContent=subtotal();const s=$('subtotalPrice');if(s)s.textContent=subtotal();
}
function renderFavoriteItems(){
 const box=$('favorite-items');if(!box)return;
 box.innerHTML=favorites.length?favorites.map(id=>{const p=find(id);return `<div class="fav-item">${imgTag(p)}<h6 class="mt-2">${p.name}</h6><span class="price">$${p.price}</span><br>
 <button class="btn btn-sm add-btn mt-2" onclick="addToCart(${id},this)">Add to Cart</button> <button class="btn btn-sm btn-outline-danger mt-2" onclick="toggleFavorite(${id})">✕</button></div>`}).join(''):'<p class="empty">No favorites yet. Tap the heart on any treasure.</p>';
}
function updateCartDropdown(){
 const n=$('cartCount');if(!n)return;
 n.textContent=count();
 $('cartDropdownItems').innerHTML=cart.length?cart.map(c=>{const p=find(c.id);return `<div class="cart-mini">${imgTag(p)}<div class="info"><div class="name">${p.name}</div><small>$${p.price} each</small><br>
 <span class="mini-qty"><button onclick="changeQty(${p.id},-1)">−</button><b>${c.qty}</b><button onclick="changeQty(${p.id},1)">+</button></span></div>
 <b>$${p.price*c.qty}</b><button class="mini-rm" title="Remove" onclick="removeFromCart(${p.id})">✕</button></div>`}).join(''):'<div class="cart-empty">Your cart awaits its first treasure</div>';
 const f=$('cartDropdownFooter');
 if(f)f.innerHTML=cart.length?`<div class="cart-sum"><span>Subtotal</span><b>$${subtotal()}</b></div><div class="cart-sum total"><span>Total</span><b>$${subtotal()}</b></div><button class="btn checkout-btn" onclick="checkout()">Checkout</button>`:'';
}
function toggleCartDropdown(e){e.preventDefault();e.stopPropagation();$('cartDropdownMenu').classList.toggle('show')}
function observe(){
 const els=document.querySelectorAll('.reveal:not(.in)');
 if(!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('in'));return}
 io=io||new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.1});
 els.forEach((e,i)=>{e.style.transitionDelay=(i%4)*80+'ms';io.observe(e)});
}

document.addEventListener('DOMContentLoaded',()=>{
 const page=location.pathname.split('/').pop()||'index.html';
 if(page==='loggedin.html'&&!user())return redirectTo('index.html');
 if(page==='index.html'&&user())return redirectTo('loggedin.html');
 const u=user();
 if($('usernameDisplay')&&u)$('usernameDisplay').textContent='Greetings, '+u.firstName;
 const lo=document.querySelector('button[onclick="logout()"]');
 if(lo&&!u){lo.textContent='Login';lo.className='btn btn-outline-primary ml-3';lo.setAttribute('onclick',"redirectTo('login.html')")}
 loadCartAndFavorites();
 if($('products-row')){renderProducts(PRODUCTS);$('searchBox').addEventListener('keyup',searchProducts);$('searchType').addEventListener('change',searchProducts)}
 updateCartDropdown();
 const icon=document.querySelector('.fas.fa-shopping-cart');
 if(icon&&!$('cart-items'))icon.addEventListener('click',toggleCartDropdown);
 const menu=$('cartDropdownMenu');
 if(menu)menu.addEventListener('click',e=>e.stopPropagation());
 document.addEventListener('click',e=>{if(menu&&!e.target.closest('#cartDropdown'))menu.classList.remove('show');
  const a=e.target.closest('a[href$=".html"]');if(a&&!a.target&&!e.ctrlKey&&!e.metaKey){e.preventDefault();go(a.getAttribute('href'))}});
 window.addEventListener('pageshow',()=>document.body.classList.remove('leaving'));
 observe();
});

/* ===== Animated background: photo crossfade + Ken Burns + gold dust. Optional video: set BG_VIDEO="imgs/bg.mp4" ===== */
const BG_VIDEO="";
function initBackground(){
 const st=document.createElement('div');st.id='bgStage';
 if(BG_VIDEO)st.innerHTML=`<video class="bg-video" src="${BG_VIDEO}" autoplay muted loop playsinline></video>`;
 else for(let i=0;i<4;i++)st.insertAdjacentHTML('beforeend',`<div class="bg-slide" style="--i:${i};background-image:url(imgs/photos/bg${i+1}.jpg)"></div>`);
 const n=innerWidth<768?10:22;
 for(let i=0;i<n;i++){const d=document.createElement('i');d.className='dust';
  d.style.cssText=`left:${Math.random()*100}%;--s:${2+Math.random()*3}px;--d:${9+Math.random()*10}s;--x:${(Math.random()-.5)*120}px;animation-delay:${-Math.random()*14}s`;st.appendChild(d)}
 document.body.prepend(st);
}
document.addEventListener('DOMContentLoaded',initBackground);
