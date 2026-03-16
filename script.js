/* =======================================
   Modern Food Delivery - JavaScript
======================================= */

// --- Menu Data Simulation ---
const menuItems = [
    { id: 5, name: "Pepperoni Pizza", category: "pizza", price: 599, rating: 4.8, img: "https://images.unsplash.com/photo-1628840042765-356cda07504e?q=80&w=600&auto=format&fit=crop" },
    { id: 6, name: "Vegetarian Pizza", category: "pizza", price: 499, rating: 4.5, img: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?q=80&w=600&auto=format&fit=crop" },
    { id: 7, name: "Spicy Chicken Burger", category: "burger", price: 299, rating: 4.6, img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=600&auto=format&fit=crop" },
    { id: 8, name: "Cheeseburger Deluxe", category: "burger", price: 349, rating: 4.9, img: "https://images.unsplash.com/photo-1586816001966-79b736744398?q=80&w=600&auto=format&fit=crop" },
    { id: 9, name: "Chocolate Cake", category: "dessert", price: 199, rating: 4.7, img: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=600&auto=format&fit=crop" },
    { id: 10, name: "Strawberry Ice Cream", category: "dessert", price: 149, rating: 4.8, img: "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?q=80&w=600&auto=format&fit=crop" },
    { id: 11, name: "Fresh Lemonade", category: "drink", price: 99, rating: 4.5, img: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?q=80&w=600&auto=format&fit=crop" },
    { id: 12, name: "Iced Coffee", category: "drink", price: 120, rating: 4.6, img: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?q=80&w=600&auto=format&fit=crop" }
];

// Combine predefined HTML items with these items for cart purposes
const productDatabase = [
    { id: 1, name: "Classic Margherita Pizza", price: 999, img: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=600&auto=format&fit=crop" },
    { id: 2, name: "Double Beef Burger", price: 699, img: "https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=600&auto=format&fit=crop" },
    { id: 3, name: "Premium Sushi Roll Set", price: 1499, img: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=600&auto=format&fit=crop" },
    { id: 4, name: "Spicy Basil Pasta", price: 1099, img: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?q=80&w=600&auto=format&fit=crop" },
    ...menuItems
];

// --- DOM Elements ---
const initApp = () => {

    // Navbar scroll effect
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Mobile Menu Toggle
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    
    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        hamburger.innerHTML = navLinks.classList.contains('active') 
            ? "<i class='bx bx-x'></i>" 
            : "<i class='bx bx-menu'></i>";
    });

    // Close mobile menu on link click
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            hamburger.innerHTML = "<i class='bx bx-menu'></i>";
            
            // Handle active state
            document.querySelectorAll('.nav-links a').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });

    // Populate Menu
    const menuGrid = document.getElementById('menuGrid');
    const renderMenu = (items) => {
        menuGrid.innerHTML = '';
        if (items.length === 0) {
            menuGrid.innerHTML = '<p style="text-align:center; grid-column:1/-1;">No foods found.</p>';
            return;
        }

        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'product-card 3d-card';
            card.dataset.id = item.id;
            card.innerHTML = `
                <div class="card-img-wrapper">
                    <img src="${item.img}" alt="${item.name}">
                </div>
                <div class="card-content">
                    <div class="rating"><i class='bx bxs-star'></i> ${item.rating}</div>
                    <h3 class="food-name">${item.name}</h3>
                    <div class="card-footer">
                        <span class="price">₹${item.price}</span>
                        <button class="add-to-cart-btn"><i class='bx bx-cart-add'></i></button>
                    </div>
                </div>
            `;
            menuGrid.appendChild(card);
        });

        // Re-attach event listeners to new buttons
        attachAddToCartListeners();
    };

    renderMenu(menuItems);

    // Menu Filtering
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');

            const filter = e.target.dataset.filter;
            if (filter === 'all') {
                renderMenu(menuItems);
            } else {
                const filtered = menuItems.filter(item => item.category === filter);
                renderMenu(filtered);
            }
        });
    });

    // Search Feature
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        
        // Filter menu items by search query
        const filtered = menuItems.filter(item => item.name.toLowerCase().includes(query));
        
        // Find main category to focus on (Optional enhancement: scroll to menu)
        renderMenu(filtered);
    });

    // --- Cart System ---
    let cart = [];
    
    const cartSidebar = document.getElementById('cartSidebar');
    const cartOverlay = document.getElementById('cartOverlay');
    const openCartBtn = document.getElementById('openCart');
    const closeCartBtn = document.getElementById('closeCart');
    const cartItemsContainer = document.getElementById('cartItems');
    const cartTotalValue = document.getElementById('cartTotalValue');
    const cartCount = document.getElementById('cartCount');

    // Toggle Cart Functions
    const toggleCart = () => {
        cartSidebar.classList.toggle('open');
        cartOverlay.classList.toggle('active');
    };

    openCartBtn.addEventListener('click', toggleCart);
    closeCartBtn.addEventListener('click', toggleCart);
    cartOverlay.addEventListener('click', toggleCart);

    // Render Cart
    const updateCartDisplay = () => {
        cartItemsContainer.innerHTML = '';
        let total = 0;
        let count = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<div class="empty-cart-msg">Your cart is empty.</div>';
        } else {
            cart.forEach(item => {
                total += item.price * item.quantity;
                count += item.quantity;

                const cartItemEl = document.createElement('div');
                cartItemEl.className = 'cart-item';
                cartItemEl.innerHTML = `
                    <img src="${item.img}" alt="${item.name}">
                    <div class="item-details">
                        <h4>${item.name}</h4>
                        <span class="price">₹${(item.price * item.quantity)}</span>
                        <div class="item-quantity">
                            <button class="qty-btn minus" data-id="${item.id}">-</button>
                            <span>${item.quantity}</span>
                            <button class="qty-btn plus" data-id="${item.id}">+</button>
                        </div>
                    </div>
                    <button class="remove-item" data-id="${item.id}"><i class='bx bx-trash'></i></button>
                `;
                cartItemsContainer.appendChild(cartItemEl);
            });
        }

        cartTotalValue.innerText = `₹${total}`;
        cartCount.innerText = count;

        // Add event listeners to newly created cart buttons
        attachCartActionListeners();
    };

    // Add To Cart logic
    const addToCart = (productId) => {
        const product = productDatabase.find(p => p.id === productId);
        if (!product) return;

        const existingItem = cart.find(item => item.id === productId);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                img: product.img,
                quantity: 1
            });
        }
        
        updateCartDisplay();
        showToast();
        
        // Cart bounce animation
        cartCount.style.transform = 'scale(1.5)';
        setTimeout(() => cartCount.style.transform = 'scale(1)', 200);
    };

    // Toast notification
    const toast = document.getElementById('toast');
    let toastTimeout;
    const showToast = () => {
        clearTimeout(toastTimeout);
        toast.classList.add('show');
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    };

    // Attach listeners to all "Add to Cart" buttons
    function attachAddToCartListeners() {
        document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const card = e.target.closest('.product-card');
                const id = parseInt(card.dataset.id);
                addToCart(id);
            });
        });
    }

    // Attach listeners for cart actions (+, -, trash)
    function attachCartActionListeners() {
        document.querySelectorAll('.qty-btn.plus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.dataset.id);
                const item = cart.find(i => i.id === id);
                if (item) item.quantity++;
                updateCartDisplay();
            });
        });

        document.querySelectorAll('.qty-btn.minus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.target.dataset.id);
                const item = cart.find(i => i.id === id);
                if (item) {
                    item.quantity--;
                    if (item.quantity === 0) {
                        cart = cart.filter(i => i.id !== id);
                    }
                }
                updateCartDisplay();
            });
        });

        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Get closest button in case icon is clicked
                const id = parseInt(e.target.closest('button').dataset.id);
                cart = cart.filter(i => i.id !== id);
                updateCartDisplay();
            });
        });
    }

    // Initialize initial buttons
    attachAddToCartListeners();

    // Form submission
    document.getElementById('contactForm').addEventListener('submit', (e) => {
        e.preventDefault();
        alert('Thanks for your message! We will get back to you soon.');
        e.target.reset();
    });

    // Checkout Logic & Animation
    const checkoutBtn = document.getElementById('checkoutBtn');
    const successModal = document.getElementById('successModal');
    const closeSuccessModal = document.getElementById('closeSuccessModal');

    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            alert("Your cart is empty! Add some delicious food first.");
            return;
        }
        
        // Hide cart sidebar and overlay
        cartSidebar.classList.remove('open');
        cartOverlay.classList.remove('active');
        
        // Show success modal
        setTimeout(() => {
            successModal.classList.add('active');
        }, 300);
        
        // Clear cart
        cart = [];
        updateCartDisplay();
    });

    closeSuccessModal.addEventListener('click', () => {
        successModal.classList.remove('active');
    });
};

document.addEventListener('DOMContentLoaded', initApp);
