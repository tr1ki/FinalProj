// External API Integration - Food/Recipe API for pizza-related content

const API_CACHE_KEY = 'bobo_api_cache';
const API_CACHE_DURATION = 3600000; // 1 hour in milliseconds

// Fetch pizza recipes from TheMealDB API (free, no API key required)
async function fetchPizzaRecipes() {
    try {
        // Check cache first
        const cached = getCachedData('pizza_recipes');
        if (cached) {
            return cached;
        }
        
        // TheMealDB doesn't have pizza category, so we'll use a food API that's relevant
        // Using Edamam Recipe API alternative - Spoonacular (free tier available)
        // For demo purposes, we'll use a simpler approach with TheMealDB Italian category
        
        const response = await fetch('https://www.themealdb.com/api/json/v1/1/filter.php?c=Italian');
        
        if (!response.ok) {
            throw new Error('API request failed');
        }
        
        const data = await response.json();
        
        // Filter for pizza-like dishes or use all Italian dishes
        const recipes = data.meals ? data.meals.slice(0, 5) : [];
        
        // Cache the results
        cacheData('pizza_recipes', recipes);
        
        return recipes;
    } catch (error) {
        console.error('Failed to fetch pizza recipes:', error);
        // Return fallback data
        return getFallbackRecipes();
    }
}

// Get cached data
function getCachedData(key) {
    try {
        const cache = localStorage.getItem(API_CACHE_KEY);
        if (!cache) return null;
        
        const cacheData = JSON.parse(cache);
        const item = cacheData[key];
        
        if (!item) return null;
        
        // Check if cache is expired
        if (Date.now() - item.timestamp > API_CACHE_DURATION) {
            return null;
        }
        
        return item.data;
    } catch {
        return null;
    }
}

// Cache data
function cacheData(key, data) {
    try {
        const cache = localStorage.getItem(API_CACHE_KEY);
        const cacheData = cache ? JSON.parse(cache) : {};
        
        cacheData[key] = {
            data: data,
            timestamp: Date.now()
        };
        
        localStorage.setItem(API_CACHE_KEY, JSON.stringify(cacheData));
    } catch (e) {
        console.error('Failed to cache data:', e);
    }
}

// Fallback recipes if API fails
function getFallbackRecipes() {
    return [
        { idMeal: '1', strMeal: 'Margherita Pizza', strMealThumb: 'assets/picture/pizza-margherita.jpg' },
        { idMeal: '2', strMeal: 'Pepperoni Pizza', strMealThumb: 'assets/picture/pizza-pepperoni.jpg' },
        { idMeal: '3', strMeal: 'BBQ Chicken Pizza', strMealThumb: 'assets/picture/pizza-bbq.jpg' },
        { idMeal: '4', strMeal: 'Supreme Pizza', strMealThumb: 'assets/picture/menu-supreme.jpg' }
    ];
}

// Display API recipes on the page
function displayApiRecipes(recipes) {
    const apiSection = document.getElementById('api-recipes-section');
    if (!apiSection) return;
    
    if (recipes.length === 0) {
        apiSection.innerHTML = '<p>No recipes available at the moment.</p>';
        return;
    }
    
    let html = '<div class="cards-container" style="margin-top: 1rem;">';
    recipes.forEach(recipe => {
        html += `
            <div class="card">
                <img src="${recipe.strMealThumb || 'assets/picture/pizza-margherita.jpg'}" 
                     alt="${recipe.strMeal}" 
                     style="width: 100%; height: 150px; object-fit: cover; border-radius: 10px; margin-bottom: 1rem;">
                <h4>${recipe.strMeal}</h4>
                <p style="color: #666; font-size: 0.9rem;">Inspired by Italian cuisine</p>
            </div>
        `;
    });
    html += '</div>';
    
    apiSection.innerHTML = html;
}

// Initialize API integration
async function initializeApiIntegration() {
    // Add API section to index page
    const mainContent = document.querySelector('.main-content');
    if (mainContent && window.location.pathname.includes('index.html')) {
        // Check if section already exists
        if (!document.getElementById('api-recipes-section')) {
            const apiSection = document.createElement('section');
            apiSection.id = 'api-recipes-section';
            apiSection.className = 'api-section';
            apiSection.innerHTML = `
                <h2>Featured Recipes</h2>
                <p style="text-align: center; color: #666; margin-bottom: 1rem;">
                    Discover delicious Italian-inspired recipes from our partner API
                </p>
                <div style="text-align: center; padding: 1rem;">
                    <div class="spinner"></div>
                    <p>Loading recipes...</p>
                </div>
            `;
            
            // Insert after gallery section
            const gallery = document.querySelector('.gallery');
            if (gallery) {
                gallery.insertAdjacentElement('afterend', apiSection);
            } else {
                mainContent.appendChild(apiSection);
            }
            
            // Fetch and display recipes
            const recipes = await fetchPizzaRecipes();
            displayApiRecipes(recipes);
        }
    }
}

