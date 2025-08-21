// Exploria - Main JavaScript file
// Handles common functionality across the website

/**
 * Document ready function
 */
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication state
    updateAuthUI();
    
    // Setup mobile menu toggle
    setupMobileMenu();
    
    // Initialize modals
    setupModals();
    
    // Add event listener for sign in form
    const signInForm = document.getElementById('signin-form');
    if (signInForm) {
        signInForm.addEventListener('submit', handleSignIn);
    }
    
    // Initialize carousels if Glide.js is available
    if (typeof Glide !== 'undefined') {
        initCarousels();
    }
    
    // Attach event listeners to booking buttons
    const bookNowButtons = document.querySelectorAll('.book-now-btn');
    bookNowButtons.forEach(button => {
        button.addEventListener('click', function() {
            const destination = this.getAttribute('data-destination');
            const type = this.getAttribute('data-type');
            const price = this.getAttribute('data-price');
            
            bookTrip(destination, type, price);
        });
    });
});

/**
 * Sets up the mobile menu
 */
function setupMobileMenu() {
    const mobileMenuButton = document.getElementById('mobile-menu-button');
    const mobileMenu = document.getElementById('mobile-menu');
    
    if (!mobileMenuButton || !mobileMenu) return;
    
    mobileMenuButton.addEventListener('click', function() {
        const isExpanded = mobileMenuButton.getAttribute('aria-expanded') === 'true';
        mobileMenuButton.setAttribute('aria-expanded', !isExpanded);
        mobileMenu.classList.toggle('hidden');
    });
}

/**
 * Sets up modals
 */
function setupModals() {
    // Close modal when clicking outside content
    window.addEventListener('click', function(event) {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
    
    // Close button functionality
    const closeButtons = document.querySelectorAll('.modal-close');
    closeButtons.forEach(button => {
        button.addEventListener('click', function() {
            const modal = button.closest('.modal');
            if (modal) {
                modal.style.display = 'none';
            }
        });
    });
}

/**
 * Handles user sign in
 * @param {Event} event - The form submit event
 */
function handleSignIn(event) {
    event.preventDefault();
    
    const email = document.getElementById('signin-email')?.value;
    const password = document.getElementById('signin-password')?.value;
    
    if (!email || !password) {
        alert('Please enter both email and password');
        return;
    }
    
    // In a real app, you would send this to a server
    // For demo purposes, we'll just simulate a successful login
    localStorage.setItem('exploriaUser', JSON.stringify({
        name: email.split('@')[0],
        email: email,
        isLoggedIn: true
    }));
    
    updateAuthUI();
    
    // Close modal if it exists
    const modal = document.getElementById('signin-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

/**
 * Handles user sign out
 */
function handleSignOut() {
    localStorage.removeItem('exploriaUser');
    updateAuthUI();
    
    // Redirect to home if on a protected page
    const currentPage = window.location.pathname.split('/').pop();
    if (currentPage === 'buddy.html' || currentPage === 'chat.html') {
        window.location.href = 'index.html';
    }
}

/**
 * Updates UI based on authentication state
 */
function updateAuthUI() {
    const user = JSON.parse(localStorage.getItem('exploriaUser'));
    const authButtons = document.querySelectorAll('.auth-button-container');
    
    authButtons.forEach(container => {
        if (user && user.isLoggedIn) {
            const html = `
                <div class="flex items-center space-x-4">
                    <span class="text-sm text-gray-700">Welcome, ${user.name}</span>
                    <div class="relative group">
                        <button class="text-gray-900 group hover:text-custom px-3 py-2 text-sm font-medium inline-flex items-center !rounded-button">
                            My Account
                            <i class="fas fa-chevron-down ml-2 text-xs transition-transform group-hover:rotate-180"></i>
                        </button>
                        <div class="absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                            <div class="py-1">
                                <a href="account.html" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Profile</a>
                                <a href="#" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">My Bookings</a>
                                <a href="#" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Favorites</a>
                                <button onclick="handleSignOut()" class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Sign Out</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            container.innerHTML = html;
        } else {
            const html = `
                <button onclick="openSignInModal()" class="bg-custom text-white !rounded-button px-4 py-2 text-sm font-medium">Sign In</button>
            `;
            container.innerHTML = html;
        }
    });
}

/**
 * Opens the sign in modal
 */
function openSignInModal() {
    const modal = document.getElementById('signin-modal');
    if (modal) {
        modal.style.display = 'block';
    } else {
        // Create modal if it doesn't exist
        createSignInModal();
    }
}

/**
 * Closes the sign in modal
 */
function closeSignInModal() {
    const modal = document.getElementById('signin-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

/**
 * Creates a sign in modal dynamically
 */
function createSignInModal() {
    const modal = document.createElement('div');
    modal.id = 'signin-modal';
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    
    const modalHtml = `
        <div class="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
            <div class="flex justify-between items-center mb-4">
                <h2 class="text-xl font-bold">Sign In</h2>
                <button onclick="closeSignInModal()" class="text-gray-500 hover:text-gray-700">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            
            <form id="signin-form" class="space-y-4">
                <div>
                    <label for="signin-email" class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input type="email" id="signin-email" class="w-full !rounded-button border-gray-300 focus:border-custom focus:ring-custom" required>
                </div>
                
                <div>
                    <label for="signin-password" class="block text-sm font-medium text-gray-700 mb-1">Password</label>
                    <input type="password" id="signin-password" class="w-full !rounded-button border-gray-300 focus:border-custom focus:ring-custom" required>
                </div>
                
                <button type="submit" class="w-full bg-custom text-white !rounded-button py-2 font-medium">Sign In</button>
                
                <div class="text-center text-sm text-gray-500">
                    Don't have an account? <a href="#" class="text-custom">Sign Up</a>
                </div>
            </form>
        </div>
    `;
    
    modal.innerHTML = modalHtml;
    document.body.appendChild(modal);
    
    // Add event listener to form
    document.getElementById('signin-form').addEventListener('submit', handleSignIn);
}

/**
 * Initializes all Glide.js carousels on the page
 */
function initCarousels() {
    const sliders = document.querySelectorAll('.glide');
    
    if (sliders.length === 0) return;
    
    // Initialize each slider
    sliders.forEach((slider, index) => {
        // Set unique ID if not present
        if (!slider.id) {
            slider.id = `glide-${index}`;
        }
        
        // Initialize Glide.js
        new Glide(`#${slider.id}`, {
            type: 'carousel',
            startAt: 0,
            perView: 1,
            gap: 0,
            autoplay: 5000,
            hoverpause: true
        }).mount();
    });
}

/**
 * Handles trip booking
 * @param {string} destination - Destination name
 * @param {string} type - Trip type (solo, group, etc.)
 * @param {string} price - Trip price
 */
function bookTrip(destination, type, price) {
    const user = JSON.parse(localStorage.getItem('exploriaUser'));
    
    if (!user || !user.isLoggedIn) {
        openSignInModal();
        return;
    }
    
    // Get booking details from the form if it exists
    let bookingDetails = {
        destination: destination || 'Unknown',
        type: type || 'solo',
        price: price || 'Unknown',
        date: document.getElementById('booking-date')?.value || new Date().toISOString().split('T')[0],
        travelers: document.getElementById('booking-travelers')?.value || 1
    };
    
    // Save booking to localStorage
    const bookings = JSON.parse(localStorage.getItem('exploriaBookings')) || [];
    bookings.push({
        ...bookingDetails,
        bookingId: 'BK' + Date.now(),
        bookingDate: new Date().toISOString(),
        status: 'confirmed'
    });
    
    localStorage.setItem('exploriaBookings', JSON.stringify(bookings));
    
    // Show confirmation
    alert("Booking confirmed for " + bookingDetails.destination + "! Check your email for details.");
}
