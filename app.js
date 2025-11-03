// global variabless
let products = [];
let cart = [];
let balance = localStorage.getItem('balance') ? parseFloat(localStorage.getItem('balance')) : 1000;
let bannerIdx = 0;
let reviewIdx = 0;
let discount = 0;
let couponUsed = false;

// initialize eerything g 
document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('userBalance').textContent = balance.toFixed(0);
    loadProducts();
    loadReviews();
    setupEvents();
    startBanner();
    startReviews();
});

function setupEvents() {
    // mobile menu
    document.getElementById('mobileMenuBtn').onclick = function() {
        document.getElementById('mobileMenu').classList.toggle('hidden');
    };
    
    // nav links
    let links = document.querySelectorAll('.nav-link');
    for(let i = 0; i < links.length; i++) {
        links[i].onclick = function(e) {
            e.preventDefault();
            let target = document.querySelector(this.getAttribute('href'));
            if(target) target.scrollIntoView({behavior: 'smooth'});
            for(let j = 0; j < links.length; j++) links[j].classList.remove('text-blue-600');
            this.classList.add('text-blue-600');
            document.getElementById('mobileMenu').classList.add('hidden');
        };
    }
    
    // banner buttons
    document.getElementById('prevBanner').onclick = function() { changeBanner(-1); };
    document.getElementById('nextBanner').onclick = function() { changeBanner(1); };
    
    // cart modal
    document.getElementById('cartToggle').onclick = function() {
        document.getElementById('cartModal').classList.remove('hidden');
        document.getElementById('cartModal').classList.add('flex');
    };
    document.getElementById('closeCart').onclick = function() {
        document.getElementById('cartModal').classList.add('hidden');
    };
    
    // add money
    document.getElementById('addMoneyBtn').onclick = function() {
        balance += 1000;
        localStorage.setItem('balance', balance);
        document.getElementById('userBalance').textContent = balance.toFixed(0);
        alert('1000 BDT added!');
    };
    
    // search & filter
    document.getElementById('searchInput').oninput = filterProds;
    let filters = document.querySelectorAll('.category-filter');
    for(let i = 0; i < filters.length; i++) {
        filters[i].onclick = function() {
            for(let j = 0; j < filters.length; j++) {
                filters[j].className = 'category-filter bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300 transition';
            }
            this.className = 'category-filter bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition';
            filterProds();
        };
    }
    
    // coupon & checkout
    document.getElementById('applyCoupon').onclick = applyCoupon;
    document.getElementById('checkoutBtn').onclick = checkout;
    
    // reviews
    document.getElementById('prevReview').onclick = function() { changeReview(-1); };
    document.getElementById('nextReview').onclick = function() { changeReview(1); };
    
    // contact form
    document.getElementById('contactForm').onsubmit = function(e) {
        e.preventDefault();
        let name = document.getElementById('contactName').value.trim();
        let email = document.getElementById('contactEmail').value.trim();
        let msg = document.getElementById('contactMessage').value.trim();
        let valid = true;
        
        if(!name) { document.getElementById('nameError').classList.remove('hidden'); valid = false; }
        else document.getElementById('nameError').classList.add('hidden');
        
        if(!email || !email.includes('@')) { document.getElementById('emailError').classList.remove('hidden'); valid = false; }
        else document.getElementById('emailError').classList.add('hidden');
        
        if(!msg) { document.getElementById('messageError').classList.remove('hidden'); valid = false; }
        else document.getElementById('messageError').classList.add('hidden');
        
        if(valid) {
            this.classList.add('hidden');
            document.getElementById('thankYouMessage').classList.remove('hidden');
            let form = this;
            setTimeout(function() {
                form.reset();
                form.classList.remove('hidden');
                document.getElementById('thankYouMessage').classList.add('hidden');
            }, 5000);
        }
    };
    
    // back to top
    window.onscroll = function() {
        let btn = document.getElementById('backToTop');
        if(window.pageYOffset > 300) {
            btn.classList.remove('hidden');
            btn.classList.add('flex');
        } else {
            btn.classList.add('hidden');
        }
    };
    document.getElementById('backToTop').onclick = function() {
        window.scrollTo({top: 0, behavior: 'smooth'});
    };
}

// banner
function startBanner() {
    setInterval(function() { changeBanner(1); }, 5000);
}

function changeBanner(dir) {
    let slides = document.querySelectorAll('.banner-slide');
    let dots = document.querySelectorAll('.banner-indicator');
    slides[bannerIdx].classList.add('opacity-0');
    dots[bannerIdx].classList.remove('bg-white');
    dots[bannerIdx].classList.add('bg-opacity-50');
    bannerIdx = (bannerIdx + dir + slides.length) % slides.length;
    slides[bannerIdx].classList.remove('opacity-0');
    dots[bannerIdx].classList.remove('bg-opacity-50');
    dots[bannerIdx].classList.add('bg-white');
}

// products
function loadProducts() {
    fetch('https://fakestoreapi.com/products')
        .then(function(res) { return res.json(); })
        .then(function(data) {
            products = data;
            document.getElementById('loadingSpinner').classList.add('hidden');
            showProducts(data);
        });
}

function showProducts(prods) {
    let container = document.getElementById('productsContainer');
    container.innerHTML = '';
    
    for(let i = 0; i < prods.length; i++) {
        let p = prods[i];
        let stars = getStars(p.rating.rate);
        let card = document.createElement('div');
        card.className = 'bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition';
        
        // product image
        let imgDiv = '<div class="h-64 p-4 flex items-center justify-center">';
        imgDiv += '<img src="' + p.image + '" class="max-h-full max-w-full object-contain"></div>';
        
        // product info
        let title = p.title;
        if(title.length > 50) title = title.substring(0, 50) + '...';
        
        let infoDiv = '<div class="p-4">';
        infoDiv += '<h3 class="font-semibold mb-2">' + title + '</h3>';
        infoDiv += '<p class="text-gray-600 text-sm capitalize">' + p.category + '</p>';
        infoDiv += '<div class="text-yellow-400">' + stars;
        infoDiv += ' <span class="text-gray-600 text-sm">(' + p.rating.rate + ')</span></div>';
        
        // price and button
        infoDiv += '<div class="flex justify-between items-center mt-4">';
        infoDiv += '<span class="text-xl font-bold text-blue-600">' + p.price + ' BDT</span>';
        infoDiv += '<button onclick="addToCart(' + p.id + ')" class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">Add</button>';
        infoDiv += '</div></div>';
        
        card.innerHTML = imgDiv + infoDiv;
        container.appendChild(card);
    }
}

function getStars(rating) {
    let html = '';
    let full = Math.floor(rating);
    let half = rating % 1 >= 0.5;
    for(let i = 0; i < full; i++) html += '<i class="fas fa-star"></i>';
    if(half) html += '<i class="fas fa-star-half-alt"></i>';
    for(let i = 0; i < 5 - Math.ceil(rating); i++) html += '<i class="far fa-star"></i>';
    return html;
}

function filterProds() {
    let search = document.getElementById('searchInput').value.toLowerCase();
    let cat = document.querySelector('.category-filter.bg-blue-500').dataset.category;
    let filtered = products.filter(function(p) {
        let matchCat = cat === 'all' || p.category === cat;
        let matchSearch = !search || p.title.toLowerCase().includes(search);
        return matchCat && matchSearch;
    });
    showProducts(filtered);
}

// cart
function addToCart(id) {
    let prod = products.find(function(p) { return p.id === id; });
    let item = cart.find(function(c) { return c.id === id; });
    if(item) item.qty++;
    else cart.push({id: prod.id, title: prod.title, price: prod.price, image: prod.image, qty: 1});
    updateCart();
}

function updateCart() {
    // update cart badge count
    let count = 0;
    for(let i = 0; i < cart.length; i++) {
        count += cart[i].qty;
    }
    document.getElementById('cartCount').textContent = count;
    
    let container = document.getElementById('cartItems');
    
    if(cart.length === 0) {
        container.innerHTML = '<p class="text-center text-gray-500 py-8">Your cart is empty</p>';
    } else {
        container.innerHTML = '';
        
        for(let i = 0; i < cart.length; i++) {
            let item = cart[i];
            let div = document.createElement('div');
            div.className = 'flex items-center gap-4 border-b pb-4 mb-4';
            
            let itemHtml = '<img src="' + item.image + '" class="w-20 h-20 object-contain">';
            
            // title and price
            let itemTitle = item.title;
            if(itemTitle.length > 30) itemTitle = itemTitle.substring(0, 30);
            itemHtml += '<div class="flex-1">';
            itemHtml += '<h4 class="font-semibold text-sm">' + itemTitle + '</h4>';
            itemHtml += '<p class="text-blue-600 font-bold">' + item.price + ' BDT</p>';
            itemHtml += '</div>';
            
            // quantity buttons
            itemHtml += '<div class="flex items-center gap-2">';
            itemHtml += '<button onclick="updateQty(' + item.id + ',-1)" class="bg-gray-200 w-8 h-8 rounded">-</button>';
            itemHtml += '<span class="font-semibold">' + item.qty + '</span>';
            itemHtml += '<button onclick="updateQty(' + item.id + ',1)" class="bg-gray-200 w-8 h-8 rounded">+</button>';
            itemHtml += '</div>';
            
            // remove button
            itemHtml += '<button onclick="removeItem(' + item.id + ')" class="text-red-500">';
            itemHtml += '<i class="fas fa-trash"></i></button>';
            
            div.innerHTML = itemHtml;
            container.appendChild(div);
        }
    }
    
    calcTotal();
}

function updateQty(id, change) {
    let item = cart.find(function(c) { return c.id === id; });
    item.qty += change;
    if(item.qty <= 0) removeItem(id);
    else updateCart();
}

function removeItem(id) {
    cart = cart.filter(function(c) { return c.id !== id; });
    updateCart();
}

function calcTotal() {
    let sub = 0;
    for(let i = 0; i < cart.length; i++) sub += cart[i].price * cart[i].qty;
    let delivery = cart.length > 0 ? 50 : 0;
    let shipping = cart.length > 0 ? 100 : 0;
    let disc = couponUsed ? sub * discount : 0;
    let total = sub + delivery + shipping - disc;
    
    document.getElementById('cartSubtotal').textContent = sub.toFixed(2) + ' BDT';
    document.getElementById('cartDelivery').textContent = delivery + ' BDT';
    document.getElementById('cartShipping').textContent = shipping + ' BDT';
    document.getElementById('cartDiscount').textContent = disc.toFixed(2) + ' BDT';
    document.getElementById('cartTotal').textContent = total.toFixed(2) + ' BDT';
}

function applyCoupon() {
    let code = document.getElementById('couponInput').value.trim().toUpperCase();
    let msg = document.getElementById('couponMessage');
    if(cart.length === 0) {
        msg.className = 'mb-4 text-sm text-red-600';
        msg.textContent = 'Cart is empty!';
    } else if(code === 'SMART10') {
        if(couponUsed) {
            msg.className = 'mb-4 text-sm text-yellow-600';
            msg.textContent = 'Already applied!';
        } else {
            discount = 0.10;
            couponUsed = true;
            calcTotal();
            msg.className = 'mb-4 text-sm text-green-600';
            msg.textContent = '10% discount applied!';
            document.getElementById('couponInput').value = '';
        }
    } else {
        msg.className = 'mb-4 text-sm text-red-600';
        msg.textContent = 'Invalid code!';
    }
}

function checkout() {
    if(cart.length === 0) { alert('Cart is empty!'); return; }
    let sub = 0;
    for(let i = 0; i < cart.length; i++) sub += cart[i].price * cart[i].qty;
    let total = sub + 150 - (couponUsed ? sub * discount : 0);
    
    if(total > balance) {
        alert('Insufficient balance! Add money first.');
        return;
    }
    
    balance -= total;
    localStorage.setItem('balance', balance);
    document.getElementById('userBalance').textContent = balance.toFixed(0);
    cart = [];
    couponUsed = false;
    discount = 0;
    document.getElementById('couponInput').value = '';
    document.getElementById('couponMessage').textContent = '';
    updateCart();
    document.getElementById('cartModal').classList.add('hidden');
    alert('Order placed! Thank you.');
}

// reviews
function loadReviews() {
    let reviews = [
        {name: 'Sarah J', comment: 'Great products and fast delivery!', rating: 5, date: '2024-10-15'},
        {name: 'Mike C', comment: 'Good prices and quality items.', rating: 5, date: '2024-10-20'},
        {name: 'Emily R', comment: 'Easy to use website, love it!', rating: 4, date: '2024-10-25'},
        {name: 'David T', comment: 'Good selection, satisfied overall.', rating: 4, date: '2024-10-28'},
        {name: 'Jessica W', comment: 'Excellent store, highly recommend!', rating: 5, date: '2024-11-01'}
    ];
    
    let slider = document.getElementById('reviewsSlider');
    let dots = document.getElementById('reviewIndicators');
    
    for(let i = 0; i < reviews.length; i++) {
        let r = reviews[i];
        
        // create review card
        let card = document.createElement('div');
        card.className = 'min-w-full px-4';
        
        let cardContent = '<div class="bg-white rounded-lg shadow-lg p-8">';
        
        // user avatar and name
        cardContent += '<div class="flex items-center mb-4">';
        let initial = r.name.charAt(0);
        cardContent += '<div class="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">';
        cardContent += initial + '</div>';
        
        cardContent += '<div class="ml-4">';
        cardContent += '<h4 class="font-bold">' + r.name + '</h4>';
        cardContent += '<div class="text-yellow-400">' + getStars(r.rating) + '</div>';
        cardContent += '</div></div>';
        
        // comment and date
        cardContent += '<p class="text-gray-700 italic">"' + r.comment + '"</p>';
        cardContent += '<p class="text-gray-500 text-sm mt-2">' + r.date + '</p>';
        cardContent += '</div>';
        
        card.innerHTML = cardContent;
        slider.appendChild(card);
        
        // indicator dots
        let dot = document.createElement('span');
        if(i === 0) {
            dot.className = 'w-3 h-3 rounded-full cursor-pointer bg-blue-500';
        } else {
            dot.className = 'w-3 h-3 rounded-full cursor-pointer bg-gray-300';
        }
        dots.appendChild(dot);
    }
}

function startReviews() {
    setInterval(function() { changeReview(1); }, 6000);
}

function changeReview(dir) {
    let dots = document.querySelectorAll('#reviewIndicators span');
    dots[reviewIdx].classList.remove('bg-blue-500');
    dots[reviewIdx].classList.add('bg-gray-300');
    reviewIdx = (reviewIdx + dir + dots.length) % dots.length;
    document.getElementById('reviewsSlider').style.transform = 'translateX(-' + (reviewIdx * 100) + '%)';
    dots[reviewIdx].classList.remove('bg-gray-300');
    dots[reviewIdx].classList.add('bg-blue-500');
}
