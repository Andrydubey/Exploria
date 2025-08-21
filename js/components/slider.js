// Carousel/Slider component

/**
 * Initializes all Glide.js carousels on the page
 */
function initCarousels() {
    const sliders = document.querySelectorAll('.glide');
    
    if (sliders.length === 0) return;
    
    // Check if Glide.js is loaded
    if (typeof Glide === 'undefined') {
        console.error('Glide.js is not loaded');
        return;
    }
    
    // Initialize each slider
    sliders.forEach((slider, index) => {
        // Set unique ID if not present
        if (!slider.id) {
            slider.id = `glide-${index}`;
        }
        
        // Get slider configuration from data attributes
        const autoplay = slider.dataset.autoplay === 'true' ? 5000 : false;
        const perView = parseInt(slider.dataset.perView || 1);
        
        // Initialize Glide.js
        new Glide(`#${slider.id}`, {
            type: 'carousel',
            startAt: 0,
            perView: perView,
            gap: 20,
            autoplay: autoplay,
            hoverpause: true,
            animationDuration: 800,
            animationTimingFunc: 'ease-in-out',
            breakpoints: {
                768: {
                    perView: 1
                },
                1024: {
                    perView: perView > 2 ? 2 : perView
                }
            }
        }).mount();
    });
}

// Initialize carousels when DOM is loaded
document.addEventListener('DOMContentLoaded', initCarousels);
