const endpoint = "https://sheetdb.io/api/v1/i4junv4z5txyi"; 
let cart = [];


const hoverSound = new Audio('shoes/lightning sound effect.mp3');
const clickSound = new Audio('shoes/lightning sound effect.mp3');
const lightningSound = new Audio('shoes/lightning sound effect.mp3');

window.onload = () => {
  loadProducts();
  addButtonHoverSounds();
  startRandomLightning();
  setInterval(loadProducts, 15000);
};

async function loadProducts() {
  try {
    let res = await fetch(endpoint);
    let data = await res.json();
    const grid = document.getElementById("productGrid");
    grid.innerHTML = "";

    data.forEach(item => {
      if (item.VISIBLE?.toLowerCase() !== "true") return;
      const card = document.createElement("div");
      card.className = "product-card";
      card.dataset.brand = item.BRAND || "Other";
      card.onclick = () => orderShoe(item.PRODUCTNAME);

      card.innerHTML = `
        <img src="shoes/${item.PRODUCTNAME}.jpg" alt="${item.PRODUCTNAME}">
        <p class="product-name">${item.PRODUCTNAME}</p>
        <p class="price">₱${item.PRICE}</p>
        <span id="stock-${item.PRODUCTNAME}" class="stock-count">Stock: ${item.STOCK}</span>
      `;

      card.addEventListener('mouseenter', () => hoverSound.play());
      grid.appendChild(card);
    });

  } catch (e) {
    console.error("Error loading products:", e);
  }
}

async function orderShoe(name) {
  clickSound.play();
  showClickLightning();

  try {
    let res = await fetch(`${endpoint}/search?PRODUCTNAME=${encodeURIComponent(name)}`);
    let data = await res.json();
    if (!data.length) { alert("⚠️ Product not found!"); return; }

    let currentStock = parseInt(data[0].STOCK);
    if (currentStock > 0) {
      let newStock = currentStock - 1;
      await fetch(`${endpoint}/PRODUCTNAME/${encodeURIComponent(name)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: { STOCK: newStock.toString() } })
      });
      document.getElementById(`stock-${name}`).textContent = `Stock: ${newStock}`;
      addToCart(name);
      alert(`✅ Added ${name} to cart!`);
    } else {
      alert("❌ Out of stock!");
    }

  } catch (e) {
    console.error("Order Error:", e);
  }
}


function addToCart(item) { cart.push(item); updateCartDisplay(); }
function updateCartDisplay() {
  const cartCountEl = document.getElementById("cartCount");
  const cartItemsEl = document.getElementById("cartItems");
  cartCountEl.textContent = cart.length;
  cartItemsEl.innerHTML = "";

  cart.forEach((item, index) => {
    const div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML = `${item} <button class="remove-btn" onclick="removeFromCart(${index})">Remove</button>`;
    cartItemsEl.appendChild(div);
  });
}

function removeFromCart(index) { cart.splice(index, 1); updateCartDisplay(); }
function openCart() { document.getElementById("cartPopup").style.display = "flex"; }
function closeCart() { document.getElementById("cartPopup").style.display = "none"; }
function confirmPurchase() {
  if (!cart.length) { alert("⚠️ Your cart is empty!"); return; }
  alert(`✅ Purchase confirmed!\nItems:\n- ${cart.join("\n- ")}`);
  cart = [];
  updateCartDisplay();
  closeCart();
}


function filterBrand(brand) {
  const products = document.querySelectorAll('.product-card');
  products.forEach(p => {
    p.style.display = (brand === 'All' || p.dataset.brand === brand) ? "block" : "none";
  });
}


function showClickLightning() {
  const l = document.createElement('div');
  l.className = 'click-lightning';
  document.body.appendChild(l);
  setTimeout(() => document.body.removeChild(l), 500);
}

function startRandomLightning() {
  const flash = document.querySelector('.random-lightning');
  setInterval(() => {
    flash.style.opacity = Math.random() * 0.5;
    if (Math.random() < 0.4) lightningSound.play();
    setTimeout(() => flash.style.opacity = 0, 100);
  }, Math.random() * 3000 + 1000);
}


function addButtonHoverSounds() {
  document.querySelectorAll('.brand-btn img').forEach(btn => {
    btn.addEventListener('mouseenter', () => hoverSound.play());
  });
}
