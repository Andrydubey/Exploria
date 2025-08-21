// Booking page functionality

/**
 * Initializes the booking system
 */
function initializeBookingSystem() {
    displayBookingForm();
    attachEventListeners();
}

/**
 * Displays the booking form with pre-filled data from URL parameters
 */
function displayBookingForm() {
    const bookingFormContainer = document.getElementById('booking-form-container');
    if (!bookingFormContainer) return;
    
    // Get URL parameters to pre-fill the form
    const urlParams = new URLSearchParams(window.location.search);
    const destination = urlParams.get('destination') || '';
    const tripType = urlParams.get('type') || 'solo';
    const price = urlParams.get('price') || '';
    
    bookingFormContainer.innerHTML = `
        <div class="bg-white shadow-lg rounded-lg p-8">
            <h2 class="text-2xl font-bold text-gray-900 mb-6">Book Your Trip</h2>
            
            <form id="booking-form" class="space-y-6">
                <div>
                    <label for="booking-destination" class="block text-sm font-medium text-gray-700 mb-1">Destination</label>
                    <input type="text" id="booking-destination" value="${destination}" class="w-full !rounded-button border-gray-300 focus:border-custom focus:ring-custom" required>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label for="booking-date" class="block text-sm font-medium text-gray-700 mb-1">Travel Date</label>
                        <input type="date" id="booking-date" min="${new Date().toISOString().split('T')[0]}" class="w-full !rounded-button border-gray-300 focus:border-custom focus:ring-custom" required>
                    </div>
                    
                    <div>
                        <label for="booking-travelers" class="block text-sm font-medium text-gray-700 mb-1">Number of Travelers</label>
                        <input type="number" id="booking-travelers" min="1" value="1" class="w-full !rounded-button border-gray-300 focus:border-custom focus:ring-custom" required>
                    </div>
                </div>
                
                <div>
                    <label for="booking-type" class="block text-sm font-medium text-gray-700 mb-1">Trip Type</label>
                    <select id="booking-type" class="w-full !rounded-button border-gray-300 focus:border-custom focus:ring-custom">
                        <option value="solo" ${tripType === 'solo' ? 'selected' : ''}>Solo Trip</option>
                        <option value="group" ${tripType === 'group' ? 'selected' : ''}>Group Trip</option>
                        <option value="buddy" ${tripType === 'buddy' ? 'selected' : ''}>With Exploria Buddy</option>
                    </select>
                </div>
                
                <div>
                    <label for="booking-accommodation" class="block text-sm font-medium text-gray-700 mb-1">Accommodation Preference</label>
                    <select id="booking-accommodation" class="w-full !rounded-button border-gray-300 focus:border-custom focus:ring-custom">
                        <option value="budget">Budget</option>
                        <option value="mid" selected>Standard</option>
                        <option value="luxury">Luxury</option>
                    </select>
                </div>
                
                <div>
                    <label for="booking-notes" class="block text-sm font-medium text-gray-700 mb-1">Special Requirements</label>
                    <textarea id="booking-notes" rows="3" class="w-full !rounded-button border-gray-300 focus:border-custom focus:ring-custom"></textarea>
                </div>
                
                <div class="border-t border-gray-200 pt-6">
                    <h3 class="text-lg font-medium text-gray-900 mb-4">Price Estimate</h3>
                    
                    <div class="space-y-2 mb-4">
                        <div class="flex justify-between">
                            <span class="text-gray-600">Base Package</span>
                            <span class="text-gray-900" id="base-price">${price || 'To be calculated'}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">Accommodation</span>
                            <span class="text-gray-900" id="accommodation-price">Included</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">Activities</span>
                            <span class="text-gray-900" id="activities-price">From ₹2,000</span>
                        </div>
                    </div>
                    
                    <div class="flex justify-between border-t border-gray-200 pt-4">
                        <span class="text-lg font-medium text-gray-900">Total</span>
                        <span class="text-lg font-medium text-gray-900" id="total-price">${price || 'To be calculated'}</span>
                    </div>
                </div>
                
                <div class="pt-4">
                    <button type="submit" class="w-full bg-custom text-white !rounded-button py-3 font-medium">Proceed to Payment</button>
                </div>
            </form>
        </div>
    `;
}

/**
 * Attaches event listeners to form elements
 */
function attachEventListeners() {
    const form = document.getElementById('booking-form');
    if (!form) return;
    
    // Handle form submission
    form.addEventListener('submit', handleBookingSubmit);
    
    // Update price on form change
    const formElements = form.querySelectorAll('input, select');
    formElements.forEach(element => {
        element.addEventListener('change', updatePriceEstimate);
    });
    
    // Initial price calculation
    updatePriceEstimate();
}

/**
 * Handles booking form submission
 * @param {Event} event - Form submit event
 */
function handleBookingSubmit(event) {
    event.preventDefault();
    
    // In a real app, we would send this data to a server
    // For demo purposes, we'll just show a success message
    
    // Check if user is logged in
    const user = JSON.parse(localStorage.getItem('exploriaUser'));
    if (!user || !user.isLoggedIn) {
        // Redirect to login
        openSignInModal();
        return;
    }
    
    // Simulate successful booking
    const bookingId = generateBookingId();
    
    // Store booking in local storage
    const bookings = JSON.parse(localStorage.getItem('exploriaBookings')) || [];
    
    bookings.push({
        id: bookingId,
        destination: document.getElementById('booking-destination').value,
        date: document.getElementById('booking-date').value,
        travelers: document.getElementById('booking-travelers').value,
        type: document.getElementById('booking-type').value,
        accommodation: document.getElementById('booking-accommodation').value,
        notes: document.getElementById('booking-notes').value,
        totalPrice: document.getElementById('total-price').textContent,
        status: 'confirmed',
        createdAt: new Date().toISOString()
    });
    
    localStorage.setItem('exploriaBookings', JSON.stringify(bookings));
    
    // Show success message
    showBookingConfirmation(bookingId);
}

/**
 * Updates the price estimate based on form values
 */
function updatePriceEstimate() {
    const travelers = parseInt(document.getElementById('booking-travelers').value) || 1;
    const accommodation = document.getElementById('booking-accommodation').value;
    
    // Base prices by accommodation type
    const basePrices = {
        budget: 15000,
        mid: 25000,
        luxury: 40000
    };
    
    // Calculate prices
    const basePrice = basePrices[accommodation] * travelers;
    const activitiesPrice = 2000 * travelers;
    const totalPrice = basePrice + activitiesPrice;
    
    // Update UI
    document.getElementById('base-price').textContent = `₹${basePrice.toLocaleString()}`;
    document.getElementById('accommodation-price').textContent = 'Included';
    document.getElementById('activities-price').textContent = `₹${activitiesPrice.toLocaleString()}`;
    document.getElementById('total-price').textContent = `₹${totalPrice.toLocaleString()}`;
}

/**
 * Shows booking confirmation
 * @param {string} bookingId - Generated booking ID
 */
function showBookingConfirmation(bookingId) {
    const bookingFormContainer = document.getElementById('booking-form-container');
    if (!bookingFormContainer) return;
    
    bookingFormContainer.innerHTML = `
        <div class="bg-white shadow-lg rounded-lg p-8 text-center">
            <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <i class="fas fa-check text-green-500 text-2xl"></i>
            </div>
            
            <h2 class="text-2xl font-bold text-gray-900 mb-4">Booking Confirmed!</h2>
            <p class="text-gray-600 mb-6">Your booking has been confirmed. Your booking ID is <strong>${bookingId}</strong>.</p>
            
            <p class="text-gray-600 mb-8">We've sent a confirmation email with all the details. You can also view your booking in your account.</p>
            
            <div class="flex justify-center space-x-4">
                <a href="account.html" class="bg-custom text-white !rounded-button px-6 py-2 font-medium">View Booking</a>
                <a href="index.html" class="text-custom border border-custom !rounded-button px-6 py-2 font-medium">Back to Home</a>
            </div>
        </div>
    `;
}

/**
 * Generates a random booking ID
 * @returns {string} - Booking ID
 */
function generateBookingId() {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let id = 'EXP-';
    
    for (let i = 0; i < 8; i++) {
        id += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    
    return id;
}

// Initialize booking system when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeBookingSystem);
