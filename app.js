// NICCK storefront. Add your Supabase project URL and publishable/anon key below.const SUPABASE_URL = "https://lxyfcriagcnfzzjfwxse.supabase.const SUPABASE_URL = "https://lxyfcriagcnfzzjfwxse.supabase.co";
const SUPABASE_URL = "https://lxyfcriagcnfzzjfwxse.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_hXSVypmB_YAZFhzfqiaLqg_166jAYkL";
const supabaseReady = true;
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const SUPABASE_ANON_KEY = "sb_publishable_hXSVypmB_YAZFhzfqiaLqg_166jAYkL";
const supabaseReady = true;
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const db = supabaseReady ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const starterProducts = [
  {id:"demo-1",name:"Essential Tee",description:"Everyday relaxed-fit T-shirt",price:599,image:"",active:true},
  {id:"demo-2",name:"Everyday Hoodie",description:"A clean, comfortable layer",price:1299,image:"",active:true},
  {id:"demo-3",name:"Classic Shirt",description:"Easy styling for every day",price:899,image:"",active:true}
];
let products = starterProducts;
let cart = JSON.parse(localStorage.getItem("nicck-cart") || "[]");
let currentUser = null;
const money = n => "₹" + Number(n).toLocaleString("en-IN");
const toast = message => { const el=document.getElementById("toast"); el.textContent=message; el.classList.add("show"); setTimeout(()=>el.classList.remove("show"),2600); };

async function loadProducts(){
  if(db){
    const {data,error}=await db.from("products").select("id,name,description,price,image_url,active").eq("active",true).order("created_at",{ascending:false});
    if(!error && data && data.length) products=data.map(p=>({...p,image:p.image_url}));
  }
  renderProducts(); renderCart();
}
function renderProducts(){
  const grid=document.getElementById("product-grid");
  grid.innerHTML=products.map(p=>`<article class="product-card">
    <div class="product-image">${p.image?`<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}">`:`<div class="placeholder-art">NICCK</div>`}</div>
    <div class="product-info"><div><h3>${escapeHtml(p.name)}</h3><span class="muted">${escapeHtml(p.description||"")}</span></div><p>${money(p.price)}</p></div>
    <button class="add-button" data-add="${escapeHtml(p.id)}">ADD TO BAG</button></article>`).join("");
  grid.querySelectorAll("[data-add]").forEach(btn=>btn.addEventListener("click",()=>addToCart(btn.dataset.add)));
}
function escapeHtml(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function addToCart(id){const p=products.find(x=>String(x.id)===String(id));if(!p)return;const found=cart.find(x=>String(x.id)===String(id));if(found)found.qty++;else cart.push({id:p.id,name:p.name,price:Number(p.price),qty:1});saveCart();toast("Added to your bag.");}
function saveCart(){localStorage.setItem("nicck-cart",JSON.stringify(cart));renderCart();}
function renderCart(){
  document.getElementById("cart-count").textContent=cart.reduce((s,x)=>s+x.qty,0);
  const panel=document.getElementById("cart");
  if(!cart.length){panel.innerHTML="<p>Your cart is empty.</p>";return;}
  panel.innerHTML=cart.map((x,i)=>`<div class="cart-line"><span>${escapeHtml(x.name)} × ${x.qty}</span><span>${money(x.price*x.qty)} <button data-remove="${i}">Remove</button></span></div>`).join("")+
    `<div class="cart-total">Total: ${money(cart.reduce((s,x)=>s+x.price*x.qty,0))}</div>`;
  panel.querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",()=>{cart.splice(Number(b.dataset.remove),1);saveCart();}));
}
async function refreshSession(){
  if(!db)return;
  const {data}=await db.auth.getSession();currentUser=data.session?.user||null;updateAuthUI();
  db.auth.onAuthStateChange((_event,session)=>{currentUser=session?.user||null;updateAuthUI();});
}
function updateAuthUI(){
  document.getElementById("auth-status").textContent=currentUser?`Signed in as ${currentUser.email}`:"You are not signed in.";
  document.getElementById("auth-form").classList.toggle("hidden",!!currentUser);
  document.getElementById("signout-btn").classList.toggle("hidden",!currentUser);
}
document.getElementById("auth-form").addEventListener("submit",async e=>{
  e.preventDefault();if(!db){toast("Connect Supabase first. See README.");return;}
  const email=document.getElementById("email").value,password=document.getElementById("password").value;
  const {error}=await db.auth.signInWithPassword({email,password});if(error)toast(error.message);else toast("Signed in.");
});
document.getElementById("signup-btn").addEventListener("click",async()=>{
  if(!db){toast("Connect Supabase first. See README.");return;}
  const email=document.getElementById("email").value,password=document.getElementById("password").value;
  if(!email||password.length<6){toast("Enter email and password (6+ characters).");return;}
  const {error}=await db.auth.signUp({email,password});if(error)toast(error.message);else toast("Check your email to confirm signup.");
});
document.getElementById("signout-btn").addEventListener("click",async()=>{if(db)await db.auth.signOut();currentUser=null;updateAuthUI();toast("Signed out.");});
document.getElementById("checkout-form").addEventListener("submit",async e=>{
  e.preventDefault();
  if(!cart.length){toast("Your cart is empty.");return;}
  if(!db){toast("Connect Supabase before placing real orders. See README.");return;}
  if(!currentUser){toast("Please sign in before checkout.");document.getElementById("account").scrollIntoView();return;}
  const customer={name:document.getElementById("customer-name").value.trim(),phone:document.getElementById("customer-phone").value.trim(),address:document.getElementById("customer-address").value.trim()};
  const method=document.getElementById("payment-method").value;
  const items=cart.map(x=>({product_id:String(x.id),name:x.name,unit_price:x.price,quantity:x.qty}));
  const total=cart.reduce((s,x)=>s+x.price*x.qty,0);
  if(method==="razorpay"){toast("Razorpay setup is required. Follow README before enabling online payment.");return;}
  const {data:order,error}=await db.from("orders").insert({user_id:currentUser.id,customer_name:customer.name,customer_phone:customer.phone,delivery_address:customer.address,payment_method:"cod",payment_status:"pending",status:"placed",total_amount:total,items}).select().single();
  if(error){toast("Order failed: "+error.message);return;}
  cart=[];saveCart();e.target.reset();toast("Order placed! Order ID: "+order.id);
});
document.getElementById("year").textContent=new Date().getFullYear();
loadProducts();refreshSession();
