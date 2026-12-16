/* NICCK E-commerce Website */
(() => {
"use strict";

const SUPABASE_URL = "https://lxyfcriagcnfzzjfwxse.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_hXSVypmB_YAZFhzfqiaLqg_166jAYkL";

let db = null;
let currentUser = null;

let products = [
 {id:"demo-1",name:"Essential Tee",description:"Everyday relaxed-fit T-shirt",price:599,image:""},
 {id:"demo-2",name:"Everyday Hoodie",description:"A clean comfortable layer",price:1299,image:""},
 {id:"demo-3",name:"Classic Shirt",description:"Easy styling for every day",price:899,image:""}
];

let cart = [];

try {
 cart = JSON.parse(localStorage.getItem("nicck-cart") || "[]");
 if (!Array.isArray(cart)) cart = [];
} catch(e) {
 cart = [];
}

const $ = id => document.getElementById(id);

function toast(message) {
 const el = $("toast");
 if (el) {
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 3500);
 } else {
  alert(message);
 }
}

function money(value) {
 return "₹" + Number(value || 0).toLocaleString("en-IN");
}

function escapeHtml(value) {
 return String(value ?? "").replace(/[&<>"']/g, c => ({
  "&":"&amp;",
  "<":"&lt;",
  ">":"&gt;",
  '"':"&quot;",
  "'":"&#39;"
 }[c]));
}

function saveCart() {
 localStorage.setItem("nicck-cart", JSON.stringify(cart));
 renderCart();
}

function addToCart(id) {
 const p = products.find(x => String(x.id) === String(id));
 if (!p) return;

 const found = cart.find(x => String(x.id) === String(id));

 if (found) found.qty++;
 else cart.push({
  id:p.id,
  name:p.name,
  price:Number(p.price),
  qty:1
 });

 saveCart();
 toast("Added to your bag.");
}

function renderProducts() {
 const grid = $("product-grid");
 if (!grid) return;

 grid.innerHTML = products.map(p => `
 <article class="product-card">
  <div class="product-image">
   ${p.image
    ? `<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}">`
    : `<div class="placeholder-art">NICCK</div>`}
  </div>
  <div class="product-info">
   <div>
    <h3>${escapeHtml(p.name)}</h3>
    <span class="muted">${escapeHtml(p.description || "")}</span>
   </div>
   <p>${money(p.price)}</p>
  </div>
  <button class="add-button" type="button" data-add="${escapeHtml(p.id)}">ADD TO BAG</button>
 </article>
 `).join("");

 grid.querySelectorAll("[data-add]").forEach(btn => {
  btn.addEventListener("click", () => addToCart(btn.dataset.add));
 });
}
function renderCart() {
 const count = $("cart-count");
 const panel = $("cart");

 if (count) {
  count.textContent = String(
   cart.reduce((sum, item) => sum + Number(item.qty || 0), 0)
  );
 }

 if (!panel) return;

 if (!cart.length) {
  panel.innerHTML = "<p>Your cart is empty.</p>";
  return;
 }

 panel.innerHTML = cart.map((item, i) => `
  <div class="cart-line">
   <span>${escapeHtml(item.name)} × ${item.qty}</span>
   <span>
    ${money(item.price * item.qty)}
    <button type="button" data-remove="${i}">Remove</button>
   </span>
  </div>
 `).join("") + `
  <div class="cart-total">
   Total: ${money(cart.reduce((s,x) => s + x.price*x.qty, 0))}
  </div>
 `;

 panel.querySelectorAll("[data-remove]").forEach(btn => {
  btn.addEventListener("click", () => {
   cart.splice(Number(btn.dataset.remove), 1);
   saveCart();
  });
 });
}

async function loadProducts() {
 if (db) {
  try {
   const {data,error} = await db
    .from("products")
    .select("id,name,description,price,image_url,active")
    .eq("active",true)
    .order("created_at",{ascending:false});

   if (!error && data && data.length) {
    products = data.map(p => ({
     ...p,
     image:p.image_url || ""
    }));
   }
  } catch(e) {
   console.error("Products error:",e);
  }
 }

 renderProducts();
 renderCart();
}

function updateAuthUI() {
 const status = $("auth-status");
 const form = $("auth-form");
 const signout = $("signout-btn");

 if (status) {
  status.textContent = currentUser
   ? "Signed in as " + currentUser.email
   : "You are not signed in.";
 }

 if (form) form.classList.toggle("hidden",!!currentUser);
 if (signout) signout.classList.toggle("hidden",!currentUser);
}

async function refreshSession() {
 if (!db) {
  updateAuthUI();
  return;
 }

 try {
  const {data,error} = await db.auth.getSession();
  if (error) throw error;

  currentUser = data.session?.user || null;
  updateAuthUI();

  db.auth.onAuthStateChange((_event,session) => {
   currentUser = session?.user || null;
   updateAuthUI();
  });
 } catch(e) {
  console.error("Session error:",e);
  toast("Login status check failed.");
 }
}

function setupAuth() {
 const authForm = $("auth-form");

 if (authForm) {
  authForm.addEventListener("submit",async e => {
   e.preventDefault();

   const email = $("email")?.value.trim() || "";
   const password = $("password")?.value || "";

   if (!db) {
    toast("Supabase connection is unavailable.");
    return;
   }

   try {
    const {error} = await db.auth.signInWithPassword({
     email,password
    });

    if (error) throw error;
    toast("Signed in successfully.");
   } catch(err) {
    toast(err.message || "Login failed.");
   }
  });
 }

 const signup = $("signup-btn");

 if (signup) {
  signup.addEventListener("click",async e => {
   e.preventDefault();

   const email = $("email")?.value.trim() || "";
   const password = $("password")?.value || "";

   if (!db) {
    toast("Supabase connection is unavailable.");
    return;
   }

   if (!email || password.length < 6) {
    toast("Enter email and password (minimum 6 characters).");
    return;
   }

   signup.disabled = true;

   try {
    const {data,error} = await db.auth.signUp({
     email,password
    });

    if (error) throw error;

    if (data.user && !data.session) {
     toast("Account created. Check your email to confirm.");
    } else {
     toast("Account created successfully.");
    }
   } catch(err) {
    toast(err.message || "Signup failed.");
   } finally {
    signup.disabled = false;
   }
  });
 }

 const signout = $("signout-btn");

 if (signout) {
  signout.addEventListener("click",async () => {
   if (!db) return;

   const {error} = await db.auth.signOut();

   if (error) {
    toast(error.message);
    return;
   }

   currentUser = null;
   updateAuthUI();
   toast("Signed out.");
  });
 }
}
function setupCheckout() {
 const form = $("checkout-form");
 if (!form) return;

 form.addEventListener("submit", async e => {
  e.preventDefault();

  if (!cart.length) {
   toast("Your cart is empty.");
   return;
  }

  if (!db || !currentUser) {
   toast("Please sign in before checkout.");
   return;
  }

  const customer = {
   name: $("customer-name")?.value.trim() || "",
   phone: $("customer-phone")?.value.trim() || "",
   address: $("customer-address")?.value.trim() || ""
  };

  if (!customer.name || !customer.phone || !customer.address) {
   toast("Please complete your delivery details.");
   return;
  }

  const method = $("payment-method")?.value || "cod";

  if (method === "razorpay") {
   toast("Online payment is not configured yet. Choose COD.");
   return;
  }

  const items = cart.map(x => ({
   product_id:String(x.id),
   name:x.name,
   unit_price:Number(x.price),
   quantity:Number(x.qty)
  }));

  const total = cart.reduce(
   (sum,x) => sum + Number(x.price)*Number(x.qty),0
  );

  try {
   const {data,error} = await db
    .from("orders")
    .insert({
     user_id:currentUser.id,
     customer_name:customer.name,
     customer_phone:customer.phone,
     delivery_address:customer.address,
     payment_method:"cod",
     payment_status:"pending",
     status:"placed",
     total_amount:total,
     items
    })
    .select()
    .single();

   if (error) throw error;

   cart = [];
   saveCart();
   form.reset();
   toast("Order placed! Order ID: " + data.id);

  } catch(err) {
   toast("Order failed: " + err.message);
  }
 });
}

function startApp() {
 if (!window.supabase ||
     typeof window.supabase.createClient !== "function") {
  toast("Supabase library did not load. Check internet.");
  return;
 }

 try {
  db = window.supabase.createClient(
   SUPABASE_URL,
   SUPABASE_PUBLISHABLE_KEY
  );
 } catch(err) {
  console.error(err);
  toast("Supabase connection failed.");
  return;
 }

 setupAuth();
 setupCheckout();

 const year = $("year");
 if (year) year.textContent = new Date().getFullYear();

 renderCart();
 loadProducts();
 refreshSession();
}

if (document.readyState === "loading") {
 document.addEventListener("DOMContentLoaded",startApp);
} else {
 startApp();
}

})();
