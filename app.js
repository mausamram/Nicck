
/* NICCK - Complete Store App with Email OTP */
(() => {
  "use strict";

  const SUPABASE_URL = "https://lxyfcriagcnfzzjfwxse.supabase.co";
  const SUPABASE_KEY = "sb_publishable_hXSVypmB_YAZFhzfqiaLqg_166jAYkL";

  const PHOTO_BASE =
    "https://lxyfcriagcnfzzjfwxse.supabase.co/storage/v1/object/public/product-images/";

  const $ = (id) => document.getElementById(id);

  let db = null;
  let currentUser = null;
  let cart = [];
  let allProducts = [];
  let activeCategory = "All";

  const demoProducts = [
    { id:"demo-1", name:"Oversized T-Shirt", description:"Premium everyday fit", price:599, category:"Men", image:"men_product_01.jpg" },
    { id:"demo-2", name:"Premium Hoodie", description:"Comfortable streetwear", price:1299, category:"Men", image:"men_product_02.jpg" },
    { id:"demo-3", name:"Casual Shirt", description:"Modern casual style", price:899, category:"Men", image:"men_product_03.jpg" },
    { id:"demo-4", name:"Baggy Jeans", description:"Relaxed fit denim", price:1199, category:"Men", image:"men_product_04.jpg" },
    { id:"demo-5", name:"Cargo Pants", description:"Everyday street style", price:1099, category:"Men", image:"men_product_05.jpg" },
    { id:"demo-6", name:"Sweatshirt", description:"Soft premium fabric", price:999, category:"Men", image:"men_product_06.jpg" },
    { id:"demo-7", name:"Women Top", description:"Everyday fashion", price:699, category:"Women", image:"women_product_01.jpg" },
    { id:"demo-8", name:"Women Hoodie", description:"Comfortable fit", price:1199, category:"Women", image:"women_product_02.jpg" },
    { id:"demo-9", name:"Women Casual Shirt", description:"Modern everyday style", price:899, category:"Women", image:"women_product_03.jpg" },
    { id:"demo-10", name:"Women Sweatshirt", description:"Premium comfort", price:999, category:"Women", image:"women_product_04.jpg" }
  ];

  function toast(message) {
    const el = $("toast");
    if (el) {
      el.textContent = message;
      el.classList.add("show");
      setTimeout(() => el.classList.remove("show"), 3000);
    } else {
      alert(message);
    }
  }

  function money(value) {
    return "₹" + Number(value || 0).toLocaleString("en-IN");
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (c) => ({
      "&":"&amp;", "<":"&lt;", ">":"&gt;",
      '"':"&quot;", "'":"&#39;"
    }[c]));
  }

  function getProductImage(product, index) {
    if (product.image_url) return product.image_url;
    if (product.image) return PHOTO_BASE + product.image;

    const category = String(product.category || "Men").toLowerCase();

    if (category.includes("women")) {
      return PHOTO_BASE + "women_product_" +
        String((index % 4) + 1).padStart(2, "0") + ".jpg";
    }

    return PHOTO_BASE + "men_product_" +
      String((index % 6) + 1).padStart(2, "0") + ".jpg";
  }

  function setupCategoryButtons() {
    const grid = $("product-grid");
    if (!grid || $("nicck-filters")) return;

    const filters = document.createElement("div");
    filters.id = "nicck-filters";
    filters.style.cssText =
      "display:flex;gap:10px;flex-wrap:wrap;margin:20px 0;";

    filters.innerHTML = `
      <button type="button" data-category="All">ALL</button>
      <button type="button" data-category="Men">MEN</button>
      <button type="button" data-category="Women">WOMEN</button>
    `;

    grid.parentNode.insertBefore(filters, grid);

    filters.querySelectorAll("button").forEach((button) => {
      button.style.cssText =
        "padding:11px 20px;border:1px solid #171714;background:white;color:#171714;font-weight:bold;";

      button.addEventListener("click", () => {
        activeCategory = button.dataset.category;
        renderProducts();
      });
    });
  }

  function renderProducts() {
    const grid = $("product-grid");
    if (!grid) return;

    const visibleProducts = allProducts.filter((p) => {
      if (activeCategory === "All") return true;
      return String(p.category || "Men").toLowerCase() ===
        activeCategory.toLowerCase();
    });

    if (!visibleProducts.length) {
      grid.innerHTML = "<p>No products found.</p>";
      return;
    }

    grid.innerHTML = visibleProducts.map((p) => {
      const index = allProducts.indexOf(p);
      const image = getProductImage(p, index);

      return `
        <article class="product-card">
          <div class="product-image">
            <img
              src="${escapeHtml(image)}"
              alt="${escapeHtml(p.name)}"
              loading="lazy"
              onerror="this.onerror=null;this.src='${PHOTO_BASE}men_model_01.jpg';"
            >
          </div>
          <div class="product-info">
            <div>
              <h3>${escapeHtml(p.name)}</h3>
              <span class="muted">${escapeHtml(p.description || "")}</span>
            </div>
            <p>${money(p.price)}</p>
          </div>
          <button class="add-button" type="button"
            data-add="${escapeHtml(p.id)}">ADD TO BAG</button>
        </article>
      `;
    }).join("");

    grid.querySelectorAll("[data-add]").forEach((button) => {
      button.addEventListener("click", () => {
        addToCart(button.dataset.add);
      });
    });
  }

  function saveCart() {
    try {
      localStorage.setItem("nicck-cart", JSON.stringify(cart));
    } catch (e) {
      console.error("Cart save error:", e);
    }
    renderCart();
  }

  function addToCart(id) {
    const product = allProducts.find(
      (p) => String(p.id) === String(id)
    );
    if (!product) return;

    const existing = cart.find(
      (item) => String(item.id) === String(id)
    );

    if (existing) {
      existing.qty++;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: Number(product.price),
        qty: 1
      });
    }

    saveCart();
    toast("Product added to your bag!");
  }

  function renderCart() {
    const panel = $("cart");
    const count = $("cart-count");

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

    panel.innerHTML = cart.map((item, index) => `
      <div class="cart-line">
        <span>${escapeHtml(item.name)} × ${item.qty}</span>
        <span>
          ${money(item.price * item.qty)}
          <button type="button" data-remove="${index}">Remove</button>
        </span>
      </div>
    `).join("") + `
      <div class="cart-total">
        Total: ${money(cart.reduce(
          (sum, item) => sum + item.price * item.qty, 0
        ))}
      </div>
    `;

    panel.querySelectorAll("[data-remove]").forEach((button) => {
      button.addEventListener("click", () => {
        cart.splice(Number(button.dataset.remove), 1);
        saveCart();
      });
    });
  }

  async function loadProducts() {
    allProducts = demoProducts.map((p) => ({ ...p }));

    if (db) {
      try {
        const { data, error } = await db
          .from("products")
          .select("id,name,description,price,image_url,active,category")
          .eq("active", true)
          .order("created_at", { ascending: false });

        if (error) throw error;

        if (data && data.length) {
          allProducts = data.map((p) => ({
            ...p,
            category: p.category || "Men",
            image_url: p.image_url || "",
            image: p.image || ""
          }));
        }
      } catch (error) {
        console.error("Product database error:", error);
        toast("Showing sample products. Database products could not load.");
      }
    }

    setupCategoryButtons();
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

    if (form) form.classList.toggle("hidden", !!currentUser);
    if (signout) signout.classList.toggle("hidden", !currentUser);
  }

  async function refreshSession() {
    if (!db) {
      updateAuthUI();
      return;
    }

    try {
      const { data, error } = await db.auth.getSession();
      if (error) throw error;

      currentUser = data.session ? data.session.user : null;
      updateAuthUI();

      db.auth.onAuthStateChange((_event, session) => {
        currentUser = session ? session.user : null;
        updateAuthUI();
      });
    } catch (error) {
      console.error("Session error:", error);
      updateAuthUI();
    }
  }

  // EMAIL OTP LOGIN
  function setupAuth() {
    const form = $("auth-form");
    if (!form) return;

    const emailInput = $("email");
    const passwordInput = $("password");
    const signup = $("signup-btn");
    const signout = $("signout-btn");

    let otpSent = false;
    let busy = false;

    if (passwordInput) {
      passwordInput.required = false;
      passwordInput.style.display = "none";

      const passwordLabel = passwordInput.closest("label");
      if (passwordLabel) passwordLabel.style.display = "none";
    }

    let otpInput = $("nicck-otp");

    if (!otpInput) {
      otpInput = document.createElement("input");
      otpInput.id = "nicck-otp";
      otpInput.type = "text";
      otpInput.inputMode = "numeric";
      otpInput.autocomplete = "one-time-code";
      otpInput.maxLength = 6;
      otpInput.placeholder = "Enter 6-digit email OTP";
      otpInput.style.cssText =
        "display:none;width:100%;padding:12px;margin:10px 0;box-sizing:border-box;";
      form.appendChild(otpInput);
    }

    const loginButton =
      $("signin-btn") || form.querySelector('button[type="submit"]');

    async function sendOTP() {
      if (busy) return;

      if (!db) {
        toast("Supabase connection unavailable.");
        return;
      }

      const email = emailInput?.value.trim() || "";

      if (!email) {
        toast("Please enter your email address.");
        emailInput?.focus();
        return;
      }

      busy = true;
      if (loginButton) loginButton.disabled = true;
      if (signup) signup.disabled = true;

      try {
        const { error } = await db.auth.signInWithOtp({
          email: email,
          options: {
            shouldCreateUser: true
          }
        });

        if (error) throw error;

        otpSent = true;
        otpInput.style.display = "block";
        otpInput.value = "";
        otpInput.focus();

        if (loginButton) loginButton.textContent = "VERIFY OTP";

        toast("OTP sent! Please check your email.");
      } catch (error) {
        console.error("OTP send error:", error);
        toast(error.message || "Could not send OTP.");
      } finally {
        busy = false;
        if (loginButton) loginButton.disabled = false;
        if (signup) signup.disabled = false;
      }
    }

    async function verifyOTP() {
      if (busy) return;

      const email = emailInput?.value.trim() || "";
      const token = otpInput.value.trim();

      if (!email || !token) {
        toast("Enter your email and OTP.");
        return;
      }

      if (!/^[0-9]{6}$/.test(token)) {
        toast("Please enter the 6-digit OTP.");
        otpInput.focus();
        return;
      }

      busy = true;
      if (loginButton) loginButton.disabled = true;

      try {
        const { data, error } = await db.auth.verifyOtp({
          email: email,
          token: token,
          type: "email"
        });

        if (error) throw error;

        currentUser = data.user || data.session?.user || null;
        otpSent = false;
        updateAuthUI();
        toast("Login successful!");
      } catch (error) {
        console.error("OTP verify error:", error);
        toast(error.message || "Invalid or expired OTP.");
      } finally {
        busy = false;
        if (loginButton) loginButton.disabled = false;
      }
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!otpSent) {
        await sendOTP();
      } else {
        await verifyOTP();
      }
    });

    if (signup) {
      signup.addEventListener("click", async (event) => {
        event.preventDefault();
        await sendOTP();
      });
    }

    if (signout) {
      signout.addEventListener("click", async () => {
        if (!db) return;

        const { error } = await db.auth.signOut();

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

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!cart.length) {
        toast("Your cart is empty.");
        return;
      }

      if (!db || !currentUser) {
        toast("Please sign in before checkout.");
        return;
      }

      const name = $("customer-name")?.value.trim() || "";
      const phone = $("customer-phone")?.value.trim() || "";
      const address = $("customer-address")?.value.trim() || "";
      const method = $("payment-method")?.value || "cod";

      if (!name || !phone || !address) {
        toast("Please complete delivery details.");
        return;
      }

      if (method === "razorpay") {
        toast("Online payment is not configured yet. Choose COD.");
        return;
      }

      const items = cart.map((item) => ({
        product_id: String(item.id),
        name: item.name,
        unit_price: Number(item.price),
        quantity: Number(item.qty)
      }));

      const total = cart.reduce(
        (sum, item) => sum + Number(item.price) * Number(item.qty), 0
      );

      try {
        const { data, error } = await db
          .from("orders")
          .insert({
            user_id: currentUser.id,
            customer_name: name,
            customer_phone: phone,
            delivery_address: address,
            payment_method: "cod",
            payment_status: "pending",
            status: "placed",
            total_amount: total,
            items
          })
          .select()
          .single();

        if (error) throw error;

        cart = [];
        saveCart();
        form.reset();
        toast("Order placed! Order ID: " + data.id);
      } catch (error) {
        console.error("Order error:", error);
        toast("Order failed: " + error.message);
      }
    });
  }

  function startApp() {
    try {
      const savedCart = JSON.parse(
        localStorage.getItem("nicck-cart") || "[]"
      );
      cart = Array.isArray(savedCart) ? savedCart : [];
    } catch (error) {
      cart = [];
    }

    setupCategoryButtons();
    setupAuth();
    setupCheckout();

    const year = $("year");
    if (year) year.textContent = new Date().getFullYear();

    renderCart();

    if (window.supabase &&
        typeof window.supabase.createClient === "function") {
      try {
        db = window.supabase.createClient(
          SUPABASE_URL,
          SUPABASE_KEY
        );
      } catch (error) {
        console.error("Supabase setup error:", error);
      }
    }

    loadProducts();
    refreshSession();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startApp);
  } else {
    startApp();
  }
})();

