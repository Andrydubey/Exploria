// Destinations page functionality

// Import destinationsData from the data module
import { destinationsData } from '../data/destinations-data.js';

/**
 * Initializes the destinations page
 */
function initDestinationsPage() {
    setupFilters();
    loadDestinations();
    attachEventListeners();
}

/**
 * Sets up destination filters
 */
function setupFilters() {
    const filterContainer = document.getElementById('destination-filters');
    if (!filterContainer) return;
    
    // Get unique values for filters
    const regions = [...new Set(Object.values(destinationsData).map(dest => dest.region))];
    const experiences = [...new Set(Object.values(destinationsData).flatMap(dest => dest.experiences))];
    const budgets = [...new Set(Object.values(destinationsData).map(dest => dest.budget))];
    
    // Populate region filter
    const regionFilter = document.getElementById('filter-region');
    if (regionFilter) {
        regions.forEach(region => {
            const option = document.createElement('option');
            option.value = region;
            option.textContent = region.charAt(0).toUpperCase() + region.slice(1);
            regionFilter.appendChild(option);
        });
    }
    
    // Populate experience filter
    const experienceFilter = document.getElementById('filter-experience');
    if (experienceFilter) {
        experiences.forEach(exp => {
            const option = document.createElement('option');
            option.value = exp;
            option.textContent = exp.charAt(0).toUpperCase() + exp.slice(1);
            experienceFilter.appendChild(option);
        });
    }
    
    // Populate budget filter
    const budgetFilter = document.getElementById('filter-budget');
    if (budgetFilter) {
        budgets.forEach(budget => {
            const option = document.createElement('option');
            option.value = budget;
            option.textContent = budget.charAt(0).toUpperCase() + budget.slice(1);
            budgetFilter.appendChild(option);
        });
    }
}

/**
 * Loads destinations based on filters
 */
function loadDestinations() {
    const destinationContainer = document.getElementById('destinations-container');
    if (!destinationContainer) return;
    
    // Get filter values
    const region = document.getElementById('filter-region')?.value || '';
    const experience = document.getElementById('filter-experience')?.value || '';
    const budget = document.getElementById('filter-budget')?.value || '';
    
    // Clear container
    destinationContainer.innerHTML = '';
    
    // Filter destinations
    const filteredDestinations = Object.entries(destinationsData)
        .filter(([_, data]) => {
            if (region && data.region !== region) return false;
            if (experience && !data.experiences.includes(experience)) return false;
            if (budget && data.budget !== budget) return false;
            return true;
        });
    
    // Check if we have results
    if (filteredDestinations.length === 0) {
        destinationContainer.innerHTML = `
            <div class="text-center py-12">
                <p class="text-gray-500 text-lg">No destinations match your filters. Try changing your criteria.</p>
            </div>
        `;
        return;
    }
    
    // Render destinations
    filteredDestinations.forEach(([name, data]) => {
        const card = createDestinationCard(name, data);
        destinationContainer.appendChild(card);
    });
}

/**
 * Creates a destination card element
 * @param {string} name - Destination name
 * @param {object} data - Destination data
 * @returns {HTMLElement} - Card element
 */
function createDestinationCard(name, data) {
    const card = document.createElement('div');
    card.className = 'destination-card bg-white rounded-lg overflow-hidden shadow-sm';
    
    // Format destination image URL
    const imageUrl = `https://source.unsplash.com/featured/?${encodeURIComponent(name.split(',')[0])}`;
    
    card.innerHTML = `
        <img src="${imageUrl}" alt="${name}" class="w-full h-48 object-cover">
        <div class="p-6">
            <div class="flex items-center justify-between mb-2">
                <h3 class="text-xl font-semibold">${name}</h3>
                <div class="flex items-center">
                    <span class="text-yellow-500 mr-1"><i class="fas fa-star"></i></span>
                    <span>${data.rating}</span>
                </div>
            </div>
            <div class="flex flex-wrap gap-2 mb-4">
                ${data.experiences.map(exp => 
                    `<span class="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">${exp}</span>`
                ).join('')}
            </div>
            <p class="text-gray-600 mb-4">Best time: ${data.seasons.join(', ')}</p>
            <div class="flex items-center justify-between">
                <span class="text-gray-900 font-medium">${budgetToPrice(data.budget)}</span>
                <a href="destination-detail.html?name=${encodeURIComponent(name)}" class="text-custom font-medium">View Details</a>
            </div>
        </div>
    `;
    
    return card;
}

/**
 * Converts budget category to price range
 * @param {string} budget - Budget category
 * @returns {string} - Price range
 */
function budgetToPrice(budget) {
    switch (budget) {
        case 'budget':
            return '₹10,000 - ₹25,000';
        case 'mid':
            return '₹25,000 - ₹50,000';
        case 'luxury':
            return '₹50,000+';
        default:
            return 'Price varies';
    }
}

/**
 * Attaches event listeners
 */
function attachEventListeners() {
    // Filter change events
    const filters = document.querySelectorAll('#destination-filters select');
    filters.forEach(filter => {
        filter.addEventListener('change', loadDestinations);
    });
    
    // Reset filters button
    const resetButton = document.getElementById('reset-filters');
    if (resetButton) {
        resetButton.addEventListener('click', () => {
            document.querySelectorAll('#destination-filters select').forEach(filter => {
                filter.value = '';
            });
            loadDestinations();
        });
    }
}

// Initialize page when DOM is loaded
document.addEventListener('DOMContentLoaded', initDestinationsPage);
