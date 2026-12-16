
const SUPABASE_URL = "https://lxyfcriagcnfzzjfwxse.supabase.co";
const SUPABASE_KEY = "sb_publishable_hXSVypmB_YAZFhzfqiaLqg_166jAYkL";

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let products = [];
let selectedCategory = "Men";
let cart = JSON.parse(localStorage.getItem("nicck_cart") || "[]");
let currentUser = null;

const demoProducts = [
  { id: "m1", name: "Oversized T-Shirt", description: "Premium everyday fit", price: 599, category: "Men", active: true },
  { id: "m2", name: "Premium Hoodie", description: "Comfortable premium hoodie", price: 1299, category: "Men", active: true },
  { id: "m3", name: "Casual Shirt", description: "Smart casual style", price: 899, category: "Men", active: true },
  { id: "m4", name: "Baggy Jeans", description: "Relaxed fit denim", price: 1499, category: "Men", active: true },
  { id: "m5", name: "Cargo Pants", description: "Everyday utility style", price: 1199, category: "Men", active: true },
  { id: "m6", name: "Sweatshirt", description: "Soft and comfortable", price: 999, category: "Men", active: true },
  { id: "w1", name: "Women's Oversized Tee", description: "Relaxed everyday fit", price: 599, category: "Women", active: true },
  { id: "w2", name: "Women's Hoodie", description: "Premium comfort", price: 1199, category: "Women", active: true },
  { id: "w3", name: "Women's Top", description: "Stylish everyday top", price: 699, category: "Women", active: true },
  { id: "w4", name: "Women's Casual Shirt", description: "Modern casual style", price: 899, category: "Women", active: true },
  { id: "w5", name: "Women's Baggy Jeans", description: "Relaxed fit denim", price: 1399, category: "Women", active: true },
  { id: "w6", name: "Women's Cargo Pants", description: "Trendy everyday style", price: 1199, category: "Women", active: true },
  { id: "w7", name: "Women's Sweatshirt", description: "Soft premium fabric", price: 999, category: "Women", active: true },
  { id: "w8", name: "Women's Dress", description: "Elegant everyday dress", price: 1499, category: "Women", active: true }
];

function element(id) {
  return document.getElementById(id);
}

function safeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;"
  })[char]);
}

function money(value) {
  return "₹" + Number(value || 0).toLocaleString("en-IN");
}

function saveCart() {
  localStorage.setItem("nicck_cart", JSON.stringify(cart));
}

function showToast(message) {
  const toast = element("toast");
  if (toast) {
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2500);
  } else {
    alert(message);
  }
}

async function loadProducts() {
  const grid = element("product-grid");
  if (grid) grid.innerHTML = "<p>Loading products...</p>";

  const { data, error } = await db
    .from("products")
    .select("id,name,description,price,image_url,active,category")
    .eq("active", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Product loading error:", error);
    products = demoProducts;
    showToast("Demo products showing. Database check karein.");
  } else if (data && data.length > 0) {
    products = data;
  } else {
    products = demoProducts;
    showToast("Abhi demo products dikh rahe hain.");
  }

  renderProducts();
}

function renderProducts() {
  const grid = element("product-grid");
  if (!grid) return;

  const filtered = products.filter(product =>
    String(product.category || "Men").toLowerCase() === selectedCategory.toLowerCase()
  );

  if (!filtered.length) {
    grid.innerHTML = "<p>Is category mein abhi products available nahi hain.</p>";
    return;
  }

  grid.innerHTML = filtered.map(product => `
    <article class="product-card">
      ${
        product.image_url
          ? `<img src="${safeText(product.image_url)}" alt="${safeText(product.name)}">`
          : `<div class="product-placeholder">NICCK</div>`
      }
      <div class="product-info">
        <h3>${safeText(product.name)}</h3>
        <p>${safeText(product.description || "")}</p>
        <strong>${money(product.price)}</strong>
        <button type="button" data-add="${safeText(product.id)}">
          Add to Cart
        </button>
      </div>
    </article>
  `).join("");
}

function renderCart() {
  const container = element("cart");
  if (!container) return;

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity), 0
  );

  container.innerHTML = `
    <h2>Your Cart (${cart.reduce((s, i) => s + i.quantity, 0)})</h2>
    ${
      cart.length
        ? cart.map(item => `
          <div class="cart-item">
            <span>${safeText(item.name)} × ${item.quantity}</span>
            <strong>${money(item.price * item.quantity)}</strong>
            <button type="button" data-remove="${safeText(item.id)}">Remove</button>
          </div>
        `).join("")
        : "<p>Your cart is empty.</p>"
    }
    <h3>Total: ${money(total)}</h3>
  `;
}

function addToCart(id) {
  const product = products.find(item => String(item.id) === String(id));
  if (!product) return;

  const existing = cart.find(item => String(item.id) === String(id));

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      quantity: 1
    });
  }

  saveCart();
  renderCart();
  showToast("Product cart mein add ho gaya!");
}

function removeFromCart(id) {
  cart = cart.filter(item => String(item.id) !== String(id));
  saveCart();
  renderCart();
}

async function updateAuthStatus() {
  const { data } = await db.auth.getSession();
  currentUser = data.session?.user || null;

  const status = element("auth-status");
  if (status) {
    status.textContent = currentUser
      ? "Logged in: " + currentUser.email
      : "You are not logged in.";
  }

  const signout = element("signout-btn");
  if (signout) signout.hidden = !currentUser;
}

async function signUp() {
  const email = element("email")?.value.trim();
  const password = element("password")?.value;

  if (!email || !password) return showToast("Email aur password bharein.");
  if (password.length < 6) return showToast("Password minimum 6 characters ka ho.");

  const { error } = await db.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: "https://mausamram.github.io/Nicck/"
    }
  });

  if (error) return showToast(error.message);

  showToast("Account created! Email check karein.");
}

async function signIn() {
  const email = element("email")?.value.trim();
  const password = element("password")?.value;

  if (!email || !password) return showToast("Email aur password bharein.");

  const { error } = await db.auth.signInWithPassword({ email, password });

  if (error) return showToast(error.message);

  await updateAuthStatus();
  showToast("Login successful!");
}

async function signOut() {
  const { error } = await db.auth.signOut();
  if (error) return showToast(error.message);

  currentUser = null;
  await updateAuthStatus();
  showToast("Logout successful!");
}

async function placeOrder(event) {
  event.preventDefault();

  if (!currentUser) {
    showToast("Order karne se pehle login karein.");
    return;
  }

  if (!cart.length) {
    showToast("Your cart is empty.");
    return;
  }

  const name = element("customer-name")?.value.trim();
  const phone = element("customer-phone")?.value.trim();
  const address = element("customer-address")?.value.trim();
  const payment = element("payment-method")?.value || "COD";

  if (!name || !phone || !address) {
    showToast("Delivery details complete karein.");
    return;
  }

  if (payment !== "COD") {
    showToast("Razorpay abhi configure nahi hua. COD select karein.");
    return;
  }

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity, 0
  );

  const orderItems = cart.map(item => ({
    product_id: String(item.id),
    name: item.name,
    price: Number(item.price),
    quantity: item.quantity
  }));

  const { error } = await db.from("orders").insert({
    user_id: currentUser.id,
    customer_name: name,
    phone: phone,
    address: address,
    items: orderItems,
    total_amount: total,
    payment_method: "COD",
    status: "pending"
  });

  if (error) {
    console.error("Order error:", error);
    showToast("Order save nahi hua: " + error.message);
    return;
  }

  cart = [];
  saveCart();
  renderCart();
  element("checkout-form")?.reset();
  showToast("Order placed successfully!");
}

document.addEventListener("click", event => {
  const addButton = event.target.closest("[data-add]");
  if (addButton) addToCart(addButton.dataset.add);

  const removeButton = event.target.closest("[data-remove]");
  if (removeButton) removeFromCart(removeButton.dataset.remove);

  const categoryButton = event.target.closest("[data-category]");
  if (categoryButton) {
    selectedCategory = categoryButton.dataset.category;

    document.querySelectorAll("[data-category]").forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.category === selectedCategory
      );
    });

    renderProducts();
  }
});

element("signup-btn")?.addEventListener("click", signUp);
element("signin-btn")?.addEventListener("click", signIn);
element("signout-btn")?.addEventListener("click", signOut);
element("checkout-form")?.addEventListener("submit", placeOrder);

db.auth.onAuthStateChange(() => {
  updateAuthStatus();
});

loadProducts();
renderCart();
updateAuthStatus();
