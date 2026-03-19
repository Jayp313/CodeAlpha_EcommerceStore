// Cart logic using local storage
let cart = JSON.parse(localStorage.getItem('nexus_cart')) || [];

// Update cart count badge
function updateCartCount() {
  const countElement = document.getElementById('cart-count');
  if (countElement) {
    countElement.textContent = cart.length;
  }
}

// Show Toast Notification
function showToast(message, isSuccess = true) {
  const toast = document.getElementById('toast');
  if (toast) {
    toast.textContent = message;
    toast.style.background = isSuccess ? 'var(--success)' : '#ef4444';
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }
}

// Add item to cart
function addToCart(product) {
  cart.push(product);
  localStorage.setItem('nexus_cart', JSON.stringify(cart));
  updateCartCount();
  showToast(`${product.name} added to cart!`);
}

// Remove item from cart
function removeFromCart(index) {
  cart.splice(index, 1);
  localStorage.setItem('nexus_cart', JSON.stringify(cart));
  updateCartCount();
  renderCart(); // Re-render cart page if we are on it
}

// Calculate total price
function calculateTotal() {
  return cart.reduce((total, item) => total + item.price, 0).toFixed(2);
}

// ----- Page Specific Logic -----

// 1. Home Page / Products Page
const productsGrid = document.getElementById('products-grid');
if (productsGrid) {
  // Fetch products from API
  fetch('/products')
    .then(res => res.json())
    .then(products => {
      const loader = document.getElementById('loader');
      if (loader) loader.style.display = 'none';
      
      products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
          <img src="${product.image}" alt="${product.name}" class="product-image">
          <div class="product-info">
            <h3 class="product-name">${product.name}</h3>
            <div class="product-price">$${product.price.toFixed(2)}</div>
            <button onclick='window.handleAddToCart(${JSON.stringify(product)})'>
              <i class="ri-shopping-cart-line"></i> Add to Cart
            </button>
          </div>
        `;
        productsGrid.appendChild(card);
      });
    })
    .catch(err => {
      console.error('Error fetching products:', err);
      const loader = document.getElementById('loader');
      if (loader) loader.style.display = 'none';
      productsGrid.innerHTML = `<p style="text-align:center;width:100%;color:#ef4444;">Failed to load products. Ensure server is running.</p>`;
    });

  // Attach to window so onclick works
  window.handleAddToCart = addToCart;
}

// 2. Cart Page
const cartContainer = document.getElementById('cart-container');
function renderCart() {
  if (!cartContainer) return;

  if (cart.length === 0) {
    cartContainer.innerHTML = `
      <div class="empty-cart">
        <i class="ri-shopping-cart-line" style="font-size: 4rem; color: var(--text-secondary); margin-bottom: 1rem; display: block;"></i>
        <h2>Your cart is empty</h2>
        <p style="color: var(--text-secondary); margin-top: 0.5rem; margin-bottom: 2rem;">Looks like you haven't added anything yet.</p>
        <button onclick="window.location.href='/'" style="max-width: 200px; margin: 0 auto;">Start Shopping</button>
      </div>
    `;
    return;
  }

  // Build items HTML
  let itemsHtml = '<div class="cart-items">';
  cart.forEach((item, index) => {
    itemsHtml += `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" class="cart-item-img">
        <div class="cart-item-info">
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-price">$${item.price.toFixed(2)}</div>
        </div>
        <button class="remove-btn" onclick="window.removeFromCart(${index})" title="Remove">
          <i class="ri-delete-bin-line"></i>
        </button>
      </div>
    `;
  });
  itemsHtml += '</div>';

  // Build summary HTML
  const total = calculateTotal();
  const summaryHtml = `
    <div class="cart-summary">
      <h2 style="margin-bottom: 1.5rem;">Order Summary</h2>
      <div class="summary-row">
        <span>Items (${cart.length}):</span>
        <span>$${total}</span>
      </div>
      <div class="summary-row">
        <span>Shipping:</span>
        <span style="color: var(--success);">Free</span>
      </div>
      <div class="summary-total">
        <span>Total:</span>
        <span>$${total}</span>
      </div>
      <button class="checkout-btn" onclick="window.placeOrder()">
        Place Order <i class="ri-arrow-right-line"></i>
      </button>
    </div>
  `;

  cartContainer.innerHTML = itemsHtml + summaryHtml;
}

// Place Order
window.placeOrder = function() {
  const btn = document.querySelector('.checkout-btn');
  btn.innerHTML = '<i class="ri-loader-4-line ri-spin"></i> Processing...';
  btn.disabled = true;

  fetch('/order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cartItems: cart, total: calculateTotal() })
  })
  .then(res => res.json())
  .then(data => {
    showToast(data.message || 'Order placed!');
    cart = []; // Clear cart
    localStorage.removeItem('nexus_cart');
    updateCartCount();
    
    // Show success message and re-render after short delay
    setTimeout(() => {
      renderCart();
    }, 2000);
  })
  .catch(err => {
    console.error('Checkout error:', err);
    showToast('Failed to place order. Try again.', false);
    btn.innerHTML = 'Place Order <i class="ri-arrow-right-line"></i>';
    btn.disabled = false;
  });
};

// Make sure global function works
window.removeFromCart = removeFromCart;

// Initialization
updateCartCount();
if (cartContainer) {
  renderCart();
}
