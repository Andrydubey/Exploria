// Authentication utilities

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
            container.innerHTML = `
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
        } else {
            container.innerHTML = `
                <button onclick="openSignInModal()" class="bg-custom text-white !rounded-button px-4 py-2 text-sm font-medium">Sign In</button>
            `;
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

// Initialize authentication on page load
document.addEventListener('DOMContentLoaded', function() {
    updateAuthUI();
    
    // Add event listener for sign in form
    const signInForm = document.getElementById('signin-form');
    if (signInForm) {
        signInForm.addEventListener('submit', handleSignIn);
    }
});
