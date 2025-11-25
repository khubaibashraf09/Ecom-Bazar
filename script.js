// Global Variables
let products = [];
let cart = [];
let currentCategory = 'all';
let currentSearch = '';
let searchTimeout = null;
let searchDropdownTimeout = null;

// DOM Elements
const productsGrid = document.getElementById('productsGrid');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.querySelector('.search-btn');
const searchDropdown = document.getElementById('searchDropdown');
const filterBtns = document.querySelectorAll('.filter-btn');
const filterToggleBtn = document.getElementById('filterToggleBtn');
const filtersContainer = document.getElementById('filtersContainer');
const cartBtn = document.getElementById('cartBtn');
const cartSidebar = document.getElementById('cartSidebar');
const closeCart = document.getElementById('closeCart');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');
const overlay = document.getElementById('overlay');
const checkoutModal = document.getElementById('checkoutModal');
const closeCheckout = document.getElementById('closeCheckout');
const checkoutBody = document.getElementById('checkoutBody');
const checkoutTotal = document.getElementById('checkoutTotal');
const placeOrderBtn = document.getElementById('placeOrderBtn');
const productsTitle = document.getElementById('productsTitle');
const noProducts = document.getElementById('noProducts');

// Load Products from JSON
async function loadProducts() {
    try {
        const response = await fetch('products.json');
        products = await response.json();
        displayProducts(products);
    } catch (error) {
        console.error('Error loading products:', error);
        productsGrid.innerHTML = '<p style="text-align: center; color: red;">Error loading products. Please refresh the page.</p>';
    }
}

// Display Products
function displayProducts(productsToShow) {
    if (productsToShow.length === 0) {
        productsGrid.style.display = 'none';
        noProducts.style.display = 'block';
        return;
    }

    productsGrid.style.display = 'grid';
    noProducts.style.display = 'none';
    productsGrid.innerHTML = '';

    productsToShow.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
}

// Create Product Card
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
        <img src="${product.image}" alt="${product.title}" class="product-image" onerror="this.src='https://via.placeholder.com/500?text=Image+Not+Found'">
        <div class="product-info">
            <div class="product-category">${product.category}</div>
            <h3 class="product-title">${product.title}</h3>
            <p class="product-description">${product.description}</p>
            <div class="product-footer">
                <span class="product-price">$${product.price.toFixed(2)}</span>
                <button class="add-to-cart-btn" onclick="addToCart(${product.id})">
                    Add to Cart
                </button>
            </div>
        </div>
    `;
    return card;
}

// Filter Products by Category
function filterProductsByCategory(category) {
    currentCategory = category;
    applyFilters();
}

// Search Products with Debounce
function searchProducts(searchTerm) {
    // Clear previous timeout
    if (searchTimeout) {
        clearTimeout(searchTimeout);
    }

    const term = searchTerm.toLowerCase().trim();
    
    // Show dropdown immediately for suggestions
    showSearchDropdown(term);
    
    // Debounce actual search by 0.5 seconds
    searchTimeout = setTimeout(() => {
        currentSearch = term;
        applyFilters();
        // Hide dropdown after search
        hideSearchDropdown();
    }, 500);
}

// Show Search Dropdown
function showSearchDropdown(searchTerm) {
    if (!searchTerm) {
        hideSearchDropdown();
        return;
    }

    // Clear previous dropdown timeout
    if (searchDropdownTimeout) {
        clearTimeout(searchDropdownTimeout);
    }

    const matchingProducts = products.filter(product => 
        product.title.toLowerCase().includes(searchTerm)
    ).slice(0, 5); // Show max 5 suggestions

    if (matchingProducts.length === 0) {
        hideSearchDropdown();
        return;
    }

    searchDropdown.innerHTML = '';
    matchingProducts.forEach(product => {
        const item = document.createElement('div');
        item.className = 'search-dropdown-item';
        item.textContent = product.title;
        item.addEventListener('mousedown', (e) => {
            e.preventDefault(); // Prevent input blur
            searchInput.value = product.title;
            currentSearch = product.title.toLowerCase();
            if (searchTimeout) {
                clearTimeout(searchTimeout);
            }
            applyFilters();
            hideSearchDropdown();
        });
        searchDropdown.appendChild(item);
    });

    searchDropdown.classList.add('active');
}

// Hide Search Dropdown
function hideSearchDropdown() {
    if (searchDropdownTimeout) {
        clearTimeout(searchDropdownTimeout);
    }
    searchDropdownTimeout = setTimeout(() => {
        searchDropdown.classList.remove('active');
    }, 200);
}

// Apply Filters and Search
function applyFilters() {
    let filteredProducts = products;

    // Apply category filter
    if (currentCategory !== 'all') {
        filteredProducts = filteredProducts.filter(product => 
            product.category === currentCategory
        );
    }

    // Apply search filter
    if (currentSearch) {
        filteredProducts = filteredProducts.filter(product => 
            product.title.toLowerCase().includes(currentSearch) ||
            product.description.toLowerCase().includes(currentSearch) ||
            product.category.toLowerCase().includes(currentSearch)
        );
    }

    // Update title
    if (currentCategory !== 'all' || currentSearch) {
        productsTitle.textContent = `Search Results (${filteredProducts.length})`;
    } else {
        productsTitle.textContent = 'All Products';
    }

    displayProducts(filteredProducts);
}

// Add to Cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    updateCart();
    showNotification(`${product.title} added to cart!`);
}

// Remove from Cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCart();
}

// Update Quantity
function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;

    item.quantity += change;
    
    if (item.quantity <= 0) {
        removeFromCart(productId);
    } else {
        updateCart();
    }
}

// Update Cart UI
function updateCart() {
    // Save to localStorage
    localStorage.setItem('cart', JSON.stringify(cart));

    // Update cart count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;

    // Update cart items display
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        checkoutBtn.disabled = true;
    } else {
        cartItems.innerHTML = '';
        cart.forEach(item => {
            const cartItem = createCartItem(item);
            cartItems.appendChild(cartItem);
        });
        checkoutBtn.disabled = false;
    }

    // Update total
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = total.toFixed(2);
}

// Create Cart Item
function createCartItem(item) {
    const cartItem = document.createElement('div');
    cartItem.className = 'cart-item';
    cartItem.innerHTML = `
        <img src="${item.image}" alt="${item.title}" class="cart-item-image" onerror="this.src='https://via.placeholder.com/80?text=Image'">
        <div class="cart-item-info">
            <div class="cart-item-title">${item.title}</div>
            <div class="cart-item-price">$${item.price.toFixed(2)}</div>
            <div class="cart-item-quantity">
                <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                <span class="quantity-value">${item.quantity}</span>
                <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
            </div>
        </div>
        <button class="remove-item-btn" onclick="removeFromCart(${item.id})">Remove</button>
    `;
    return cartItem;
}

// Open Cart
function openCart() {
    cartSidebar.classList.add('open');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close Cart
function closeCartSidebar() {
    cartSidebar.classList.remove('open');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
}

// Open Checkout
function openCheckout() {
    if (cart.length === 0) return;
    
    closeCartSidebar();
    
    checkoutBody.innerHTML = '';
    let grandTotal = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        grandTotal += itemTotal;

        const checkoutItem = document.createElement('div');
        checkoutItem.className = 'checkout-item';
        checkoutItem.innerHTML = `
            <img src="${item.image}" alt="${item.title}" class="checkout-item-image" onerror="this.src='https://via.placeholder.com/100?text=Image'">
            <div class="checkout-item-details">
                <div class="checkout-item-title">${item.title}</div>
                <div class="checkout-item-info">Quantity: ${item.quantity} × $${item.price.toFixed(2)}</div>
                <div class="checkout-item-total">$${itemTotal.toFixed(2)}</div>
            </div>
        `;
        checkoutBody.appendChild(checkoutItem);
    });

    checkoutTotal.textContent = grandTotal.toFixed(2);
    checkoutModal.classList.add('active');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close Checkout
function closeCheckoutModal() {
    checkoutModal.classList.remove('active');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
}

// Place Order
function placeOrder() {
    if (cart.length === 0) return;

    // Show success message
    alert(`Order placed successfully!\n\nTotal: $${checkoutTotal.textContent}\nItems: ${cart.reduce((sum, item) => sum + item.quantity, 0)}\n\nThank you for your purchase!`);

    // Clear cart
    cart = [];
    updateCart();
    closeCheckoutModal();
    
    showNotification('Order placed successfully!');
}

// Toggle Filters on Mobile
function toggleFilters() {
    filtersContainer.classList.toggle('active');
}

// Show Notification
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #667eea;
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 3000;
        animation: slideIn 0.3s ease-out;
    `;
    notification.textContent = message;

    // Add animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(style);

    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s ease-out reverse';
        setTimeout(() => {
            document.body.removeChild(notification);
            document.head.removeChild(style);
        }, 300);
    }, 3000);
}

// Load Cart from LocalStorage
function loadCart() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCart();
    }
}

// Event Listeners
searchInput.addEventListener('input', (e) => {
    searchProducts(e.target.value);
});

searchInput.addEventListener('focus', () => {
    if (searchInput.value) {
        showSearchDropdown(searchInput.value);
    }
});

searchInput.addEventListener('blur', () => {
    hideSearchDropdown();
});

searchBtn.addEventListener('click', () => {
    if (searchTimeout) {
        clearTimeout(searchTimeout);
    }
    currentSearch = searchInput.value.toLowerCase().trim();
    applyFilters();
    hideSearchDropdown();
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        if (searchTimeout) {
            clearTimeout(searchTimeout);
        }
        currentSearch = searchInput.value.toLowerCase().trim();
        applyFilters();
        hideSearchDropdown();
    }
});

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-wrapper') && !e.target.closest('.search-dropdown')) {
        hideSearchDropdown();
    }
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filterProductsByCategory(btn.dataset.category);
        // Close filters on mobile after selection
        if (window.innerWidth <= 768) {
            filtersContainer.classList.remove('active');
        }
    });
});

filterToggleBtn.addEventListener('click', toggleFilters);

cartBtn.addEventListener('click', openCart);
closeCart.addEventListener('click', closeCartSidebar);
overlay.addEventListener('click', () => {
    closeCartSidebar();
    closeCheckoutModal();
});

checkoutBtn.addEventListener('click', openCheckout);
closeCheckout.addEventListener('click', closeCheckoutModal);
placeOrderBtn.addEventListener('click', placeOrder);

// Initialize
loadProducts();
loadCart();

// Set current year in footer (if element exists)
try {
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
} catch (e) {
    // ignore
}

// Filters horizontal scroller (prev/next) for tablet and desktop
(function initFilterScroller(){
    const filtersWrap = document.querySelector('.filters-wrapper');
    const scroller = document.getElementById('filtersContainer');
    const btnPrev = document.querySelector('.filter-prev');
    const btnNext = document.querySelector('.filter-next');

    if (!filtersWrap || !scroller || !btnPrev || !btnNext) return;

    const SCROLL_AMOUNT = () => Math.round(scroller.clientWidth * 0.75);

    function updateNavButtons(){
        btnPrev.disabled = scroller.scrollLeft <= 0;
        btnNext.disabled = scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 1;
    }

    btnPrev.addEventListener('click', ()=>{
        scroller.scrollBy({ left: -SCROLL_AMOUNT(), behavior: 'smooth' });
        setTimeout(updateNavButtons, 300);
    });

    btnNext.addEventListener('click', ()=>{
        scroller.scrollBy({ left: SCROLL_AMOUNT(), behavior: 'smooth' });
        setTimeout(updateNavButtons, 300);
    });

    scroller.addEventListener('scroll', updateNavButtons);
    window.addEventListener('resize', updateNavButtons);

    // Initial state (run after a tick so layout is settled)
    setTimeout(updateNavButtons, 50);
})();

