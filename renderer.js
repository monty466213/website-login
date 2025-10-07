// Data structures and constants
let products = [];
let invoices = [];
let cart = [];
const TAX_RATE = 0.14; // 14% tax rate, adjustable

// Calculator variables
let calcCurrentInput = '';
let calcPreviousInput = '';
let calcOperation = null;

// DOM elements
const navButtons = document.querySelectorAll('.nav-btn');
const sections = document.querySelectorAll('.section');
const productsGrid = document.getElementById('products-grid');
const cartItems = document.getElementById('cart-items');
const productSearch = document.getElementById('product-search');
const categoryFilter = document.getElementById('category-filter');
const discountInput = document.getElementById('discount-input');
const discountType = document.getElementById('discount-type');
const paymentAmount = document.getElementById('payment-amount');
const payBtn = document.getElementById('pay-btn');
const productForm = document.getElementById('product-form');
const productsList = document.getElementById('products-list');
const invoicesTable = document.getElementById('invoices-table').querySelector('tbody');
const paymentModal = document.getElementById('payment-modal');
const confirmPayBtn = document.getElementById('confirm-pay-btn');
const cancelPayBtn = document.getElementById('cancel-pay-btn');

// Calculator elements
const calcDisplay = document.getElementById('calc-display');
const calcButtons = document.querySelectorAll('.calc-btn');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    setupEventListeners();
    loadTheme();
    displayProducts();
    updateCategories();
});

// Load data from localStorage or initialize with sample data
function loadData() {
    products = JSON.parse(localStorage.getItem('pos-products-v2')) || getSampleProducts();
    invoices = JSON.parse(localStorage.getItem('pos-invoices-v2')) || [];
    saveData(); // Save initial data if loaded from samples
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('pos-products-v2', JSON.stringify(products));
    localStorage.setItem('pos-invoices-v2', JSON.stringify(invoices));
}

// Sample products data for hot drinks store
function getSampleProducts() {
    return [
        {
            id: 1,
            name: 'قهوة عربية',
            description: 'قهوة عربية تقليدية مع هيل',
            price: 5.00,
            cost: 3.00,
            category: 'قهوة',
            quantity: 50,
            image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=200&h=120&fit=crop'
        },
        {
            id: 2,
            name: 'قهوة تركية',
            description: 'قهوة تركية أصيلة',
            price: 6.00,
            cost: 4.00,
            category: 'قهوة',
            quantity: 40,
            image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=200&h=120&fit=crop'
        },
        {
            id: 3,
            name: 'شاي أخضر',
            description: 'شاي أخضر طبيعي',
            price: 4.00,
            cost: 2.50,
            category: 'شاي',
            quantity: 60,
            image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=200&h=120&fit=crop'
        },
        {
            id: 4,
            name: 'لاتيه',
            description: 'لاتيه بالحليب الساخن',
            price: 8.00,
            cost: 5.00,
            category: 'قهوة',
            quantity: 30,
            image: 'https://images.unsplash.com/photo-1561047029-3000c68339ca?w=200&h=120&fit=crop'
        },
        {
            id: 5,
            name: 'شاي بالنعناع',
            description: 'شاي بالنعناع الطازج',
            price: 4.50,
            cost: 3.00,
            category: 'شاي',
            quantity: 45,
            image: 'https://images.unsplash.com/photo-1576092762793-48e02c1c68e4?w=200&h=120&fit=crop'
        }
    ];
}

// Setup event listeners
function setupEventListeners() {
    // Navigation
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => switchSection(btn.id.replace('-btn', '-section')));
    });

    // POS events
    productSearch.addEventListener('input', filterProducts);
    categoryFilter.addEventListener('change', filterProducts);
    discountInput.addEventListener('input', updateTotals);
    discountType.addEventListener('change', updateTotals);
    paymentAmount.addEventListener('input', updateChange);
    payBtn.addEventListener('click', showPaymentModal);

    // Product form
    productForm.addEventListener('submit', saveProduct);
    document.getElementById('cancel-btn').addEventListener('click', resetProductForm);

    // Payment modal
    confirmPayBtn.addEventListener('click', processPayment);
    cancelPayBtn.addEventListener('click', hidePaymentModal);

    // Theme toggle
    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);

    // Calculator
    calcButtons.forEach(btn => {
        btn.addEventListener('click', handleCalcButton);
    });
}

// Switch between sections
function switchSection(sectionId) {
    sections.forEach(section => section.classList.remove('active'));
    navButtons.forEach(btn => btn.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');
    document.getElementById(sectionId.replace('-section', '-btn')).classList.add('active');

    if (sectionId === 'products-section') {
        displayProductList();
    } else if (sectionId === 'reports-section') {
        displayReports();
    }
}

// POS functionality
function displayProducts(filteredProducts = products) {
    productsGrid.innerHTML = '';
    filteredProducts.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <h4>${product.name}</h4>
            <p>السعر: ${product.price.toFixed(2)} جنيه</p>
            <p>الكمية المتاحة: ${product.quantity}</p>
        `;
        card.addEventListener('click', () => addToCart(product));
        productsGrid.appendChild(card);
    });
}

function updateCategories() {
    const categories = [...new Set(products.map(p => p.category))];
    categoryFilter.innerHTML = '<option value="">جميع الفئات</option>';
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        categoryFilter.appendChild(option);
    });
}

function filterProducts() {
    const searchTerm = productSearch.value.toLowerCase();
    const category = categoryFilter.value;
    let filtered = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm) &&
        (category === '' || p.category === category)
    );
    displayProducts(filtered);
}

function addToCart(product) {
    if (product.quantity <= 0) return alert('المنتج غير متوفر');
    const existing = cart.find(item => item.productId === product.id);
    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            productId: product.id,
            name: product.name,
            price: product.price,
            quantity: 1
        });
    }
    product.quantity--; // Reduce available quantity
    displayCart();
    updateTotals();
    saveData(); // Update product quantities
}

function displayCart() {
    cartItems.innerHTML = '';
    cart.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
            <span>${item.name}</span>
            <input type="number" value="${item.quantity}" min="1" onchange="updateCartQuantity(${index}, this.value)">
            <span>${(item.price * item.quantity).toFixed(2)} جنيه</span>
            <button onclick="removeFromCart(${index})">حذف</button>
        `;
        cartItems.appendChild(div);
    });
}

function updateCartQuantity(index, quantity) {
    cart[index].quantity = parseInt(quantity);
    displayCart();
    updateTotals();
}

function removeFromCart(index) {
    const item = cart[index];
    const product = products.find(p => p.id === item.productId);
    product.quantity += item.quantity; // Restore quantity
    cart.splice(index, 1);
    displayCart();
    updateTotals();
    saveData();
}

function updateTotals() {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = subtotal * TAX_RATE;
    const discountValue = discountType.value === 'percent' ?
        subtotal * (parseFloat(discountInput.value) / 100 || 0) :
        parseFloat(discountInput.value) || 0;
    const total = subtotal + tax - discountValue;

    document.getElementById('total-items').textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('total-tax').textContent = tax.toFixed(2) + ' جنيه';
    document.getElementById('total-final').textContent = total.toFixed(2) + ' جنيه';
    updateChange();
}

function updateChange() {
    const total = parseFloat(document.getElementById('total-final').textContent.replace(' جنيه', ''));
    const payment = parseFloat(paymentAmount.value) || 0;
    const change = payment - total;
    document.getElementById('change-amount').textContent = change.toFixed(2) + ' جنيه';
}

function showPaymentModal() {
    if (cart.length === 0) return alert('السلة فارغة');
    const total = document.getElementById('total-final').textContent;
    const payment = paymentAmount.value;
    const change = document.getElementById('change-amount').textContent;
    document.getElementById('confirm-total').textContent = total;
    document.getElementById('confirm-payment').textContent = payment + ' جنيه';
    document.getElementById('confirm-change').textContent = change;
    paymentModal.style.display = 'flex';
}

function hidePaymentModal() {
    paymentModal.style.display = 'none';
}

function processPayment() {
    const invoice = {
        id: Date.now(),
        date: new Date().toISOString(),
        items: [...cart],
        subtotal: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
        tax: cart.reduce((sum, item) => sum + item.price * item.quantity, 0) * TAX_RATE,
        discount: discountType.value === 'percent' ?
            cart.reduce((sum, item) => sum + item.price * item.quantity, 0) * (parseFloat(discountInput.value) / 100 || 0) :
            parseFloat(discountInput.value) || 0,
        total: parseFloat(document.getElementById('total-final').textContent.replace(' جنيه', ''))
    };
    invoices.push(invoice);
    saveData();
    printReceipt(invoice);
    cart = [];
    displayCart();
    updateTotals();
    discountInput.value = '';
    paymentAmount.value = '';
    hidePaymentModal();
    alert('تم حفظ الفاتورة بنجاح');
}

// Product management
function displayProductList() {
    productsList.innerHTML = '';
    products.forEach(product => {
        const div = document.createElement('div');
        div.className = 'product-list-item';
        div.innerHTML = `
            <h4>${product.name}</h4>
            <p>السعر: ${product.price.toFixed(2)} جنيه</p>
            <p>الكمية: ${product.quantity}</p>
            <p>الفئة: ${product.category}</p>
            <div class="product-actions">
                <button class="edit-btn" onclick="editProduct(${product.id})">تعديل</button>
                <button class="delete-btn" onclick="deleteProduct(${product.id})">حذف</button>
            </div>
        `;
        productsList.appendChild(div);
    });
}

function saveProduct(e) {
    e.preventDefault();
    const fileInput = document.getElementById('product-image-file');
    const urlInput = document.getElementById('product-image');

    let image = urlInput.value || 'https://via.placeholder.com/200x120?text=No+Image';

    if (fileInput.files && fileInput.files[0]) {
        const file = fileInput.files[0];
        const reader = new FileReader();
        reader.onload = function(e) {
            image = e.target.result;
            saveProductData(image);
        };
        reader.readAsDataURL(file);
    } else {
        saveProductData(image);
    }
}

function saveProductData(image) {
    const id = document.getElementById('product-id').value;
    const product = {
        id: id ? parseInt(id) : Date.now(),
        name: document.getElementById('product-name').value,
        description: document.getElementById('product-description').value,
        price: parseFloat(document.getElementById('product-price').value),
        cost: parseFloat(document.getElementById('product-cost').value) || 0,
        category: document.getElementById('product-category').value,
        quantity: parseInt(document.getElementById('product-quantity').value),
        image: image
    };

    if (id) {
        const index = products.findIndex(p => p.id === parseInt(id));
        products[index] = product;
    } else {
        products.push(product);
    }

    saveData();
    resetProductForm();
    displayProductList();
    updateCategories();
    displayProducts();
}

function editProduct(id) {
    const product = products.find(p => p.id === id);
    document.getElementById('product-id').value = product.id;
    document.getElementById('product-name').value = product.name;
    document.getElementById('product-description').value = product.description;
    document.getElementById('product-price').value = product.price;
    document.getElementById('product-cost').value = product.cost;
    document.getElementById('product-category').value = product.category;
    document.getElementById('product-quantity').value = product.quantity;
    document.getElementById('product-image').value = product.image.startsWith('data:') ? '' : product.image;
    document.getElementById('product-image-file').value = '';
}

function deleteProduct(id) {
    if (confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
        products = products.filter(p => p.id !== id);
        saveData();
        displayProductList();
        updateCategories();
        displayProducts();
    }
}

function resetProductForm() {
    productForm.reset();
    document.getElementById('product-id').value = '';
    document.getElementById('product-image-file').value = '';
}

// Reports
function displayReports() {
    // Calculate statistics
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getFullYear(), now.getMonth(), 1);

    const dailySales = invoices.filter(inv => new Date(inv.date) >= today).reduce((sum, inv) => sum + inv.total, 0);
    const weeklySales = invoices.filter(inv => new Date(inv.date) >= weekAgo).reduce((sum, inv) => sum + inv.total, 0);
    const monthlySales = invoices.filter(inv => new Date(inv.date) >= monthAgo).reduce((sum, inv) => sum + inv.total, 0);

    document.getElementById('daily-sales').textContent = dailySales.toFixed(2) + ' جنيه';
    document.getElementById('weekly-sales').textContent = weeklySales.toFixed(2) + ' جنيه';
    document.getElementById('monthly-sales').textContent = monthlySales.toFixed(2) + ' جنيه';
    document.getElementById('total-invoices').textContent = invoices.length;

    // Top products
    const productSales = {};
    invoices.forEach(inv => {
        inv.items.forEach(item => {
            productSales[item.name] = (productSales[item.name] || 0) + item.quantity;
        });
    });
    const topProducts = Object.entries(productSales)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5);

    const topProductsDiv = document.getElementById('top-products');
    topProductsDiv.innerHTML = '';
    topProducts.forEach(([name, qty]) => {
        const div = document.createElement('div');
        div.className = 'top-product';
        div.innerHTML = `<span>${name}</span><span>${qty}</span>`;
        topProductsDiv.appendChild(div);
    });

    // Invoices table
    invoicesTable.innerHTML = '';
    invoices.forEach(inv => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${inv.id}</td>
            <td>${new Date(inv.date).toLocaleDateString('ar-SA')}</td>
            <td>${inv.total.toFixed(2)} جنيه</td>
            <td><button onclick="printReceiptById(${inv.id})">طباعة</button></td>
        `;
        invoicesTable.appendChild(row);
    });
}

// Receipt printing
function printReceipt(invoice) {
    document.getElementById('receipt-number').textContent = invoice.id;
    document.getElementById('receipt-date').textContent = new Date(invoice.date).toLocaleString('ar-SA');
    document.getElementById('receipt-subtotal').textContent = invoice.subtotal.toFixed(2) + ' جنيه';
    document.getElementById('receipt-tax').textContent = invoice.tax.toFixed(2) + ' جنيه';
    document.getElementById('receipt-discount').textContent = invoice.discount.toFixed(2) + ' جنيه';
    document.getElementById('receipt-total').textContent = invoice.total.toFixed(2) + ' جنيه';

    const tbody = document.getElementById('receipt-items-body');
    tbody.innerHTML = '';
    invoice.items.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.name}</td>
            <td>${item.quantity}</td>
            <td>${item.price.toFixed(2)}</td>
            <td>${(item.price * item.quantity).toFixed(2)}</td>
        `;
        tbody.appendChild(row);
    });

    // Show receipt and print
    const receipt = document.getElementById('receipt-template');
    receipt.style.display = 'block';
    window.print();
    receipt.style.display = 'none';
}

function printReceiptById(id) {
    const invoice = invoices.find(inv => inv.id === id);
    if (invoice) {
        printReceipt(invoice);
    }
}

// Theme management
function loadTheme() {
    const theme = localStorage.getItem('pos-theme') || 'light';
    document.body.classList.toggle('dark', theme === 'dark');
    updateThemeIcon();
}

function toggleTheme() {
    const isDark = document.body.classList.toggle('dark');
    localStorage.setItem('pos-theme', isDark ? 'dark' : 'light');
    updateThemeIcon();
}

function updateThemeIcon() {
    const toggleBtn = document.getElementById('theme-toggle');
    const isDark = document.body.classList.contains('dark');
    toggleBtn.textContent = isDark ? '☀️' : '🌙';
}

// Calculator functions
function handleCalcButton(e) {
    const value = e.target.dataset.value;
    if (value >= '0' && value <= '9' || value === '.') {
        appendNumber(value);
    } else if (['+', '-', '*', '/'].includes(value)) {
        chooseOperation(value);
    } else if (value === '=') {
        compute();
    } else if (value === 'C') {
        clearCalc();
    }
}

function appendNumber(number) {
    if (calcCurrentInput.includes('.') && number === '.') return;
    calcCurrentInput += number;
    updateDisplay();
}

function chooseOperation(operation) {
    if (calcCurrentInput === '') return;
    if (calcPreviousInput !== '') {
        compute();
    }
    calcOperation = operation;
    calcPreviousInput = calcCurrentInput;
    calcCurrentInput = '';
}

function compute() {
    let result;
    const prev = parseFloat(calcPreviousInput);
    const current = parseFloat(calcCurrentInput);
    if (isNaN(prev) || isNaN(current)) return;
    switch (calcOperation) {
        case '+':
            result = prev + current;
            break;
        case '-':
            result = prev - current;
            break;
        case '*':
            result = prev * current;
            break;
        case '/':
            result = prev / current;
            break;
        default:
            return;
    }
    calcCurrentInput = result.toString();
    calcOperation = null;
    calcPreviousInput = '';
    updateDisplay();
}

function clearCalc() {
    calcCurrentInput = '';
    calcPreviousInput = '';
    calcOperation = null;
    updateDisplay();
}

function updateDisplay() {
    calcDisplay.value = calcCurrentInput;
}

// Note: To change saving to backend API, replace localStorage calls with fetch() requests.
// For example: fetch('/api/products', { method: 'POST', body: JSON.stringify(products) })