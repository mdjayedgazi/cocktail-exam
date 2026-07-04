/**
 * Cocktail Explorer - script.js
 * A beginner-friendly Vanilla JavaScript (ES6) project.
 */

// Global State
const selectedGroup = [];
const MAX_GROUP_SIZE = 7;

// DOM Elements
const drinksContainer = document.getElementById('drinks-container');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const loadingSpinner = document.getElementById('loading-spinner');
const messageContainer = document.getElementById('message-container');
const groupList = document.querySelector('#group-list ul');
const groupCount = document.getElementById('group-count');
const modalBody = document.getElementById('modal-body');
const detailsModal = new bootstrap.Modal(document.getElementById('detailsModal'));

// --- Initialization ---

/**
 * Automatically fetch drinks when the website loads (Requirement 1)
 */
document.addEventListener('DOMContentLoaded', () => {
    loadDefaultDrinks();
});

/**
 * Event Listeners for Search (Requirement 2)
 */
searchBtn.addEventListener('click', () => {
    searchDrinks();
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchDrinks();
    }
});

// --- API Functions ---

/**
 * Fetch default drinks on load (Requirement 1)
 */
const loadDefaultDrinks = async () => {
    try {
        showSpinner();
        const response = await fetch('https://www.thecocktaildb.com/api/json/v1/1/search.php?s=a');
        const data = await response.json();
        
        // Handle null response gracefully (Requirement 10)
        if (data && data.drinks) {
            // Display exactly the first 10 drinks (Requirement 1)
            displayDrinks(data.drinks.slice(0, 10));
        } else {
            showMessage();
        }
    } catch (error) {
        console.error("Error loading default drinks:", error);
        handleError();
    } finally {
        hideSpinner();
    }
};

/**
 * Search drinks by keyword (Requirement 2, 11)
 */
const searchDrinks = async () => {
    const keyword = searchInput.value.trim();

    // Search validation (Requirement 11)
    if (!keyword) {
        alert("Please enter a drink name.");
        return;
    }

    try {
        showSpinner();
        // Clear previous results
        drinksContainer.innerHTML = '';
        messageContainer.classList.add('d-none');

        const response = await fetch(`https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${keyword}`);
        const data = await response.json();

        if (data && data.drinks) {
            displayDrinks(data.drinks);
        } else {
            showMessage();
        }
    } catch (error) {
        console.error("Error searching drinks:", error);
        handleError();
    } finally {
        hideSpinner();
    }
};

// --- Display Functions ---

/**
 * Display matching drinks in the container (Requirement 3)
 */
const displayDrinks = (drinks) => {
    drinksContainer.innerHTML = '';
    messageContainer.classList.add('d-none');

    drinks.forEach(drink => {
        const drinkCard = createDrinkCard(drink);
        drinksContainer.appendChild(drinkCard);
    });
};

/**
 * Create a Bootstrap Card for each drink (Requirement 3, 16)
 */
const createDrinkCard = (drink) => {
    const col = document.createElement('div');
    col.className = 'col-md-6 col-lg-6 col-xl-4'; // Responsive grid

    // Slice instructions to 15 characters (Requirement 3)
    const shortInstructions = drink.strInstructions 
        ? drink.strInstructions.slice(0, 15) + "..." 
        : "No instructions available...";

    // Check if already in group to disable button (Requirement 7, 19)
    const isAdded = selectedGroup.includes(drink.strDrink);

    col.innerHTML = `
        <div class="card h-100 shadow-sm border-0">
            <img src="${drink.strDrinkThumb}" class="card-img-top" alt="${drink.strDrink}">
            <div class="card-body d-flex flex-column">
                <h5 class="card-title">${drink.strDrink}</h5>
                <p class="text-muted small mb-1"><strong>Category:</strong> ${drink.strCategory}</p>
                <p class="card-text text-secondary mb-3">${shortInstructions}</p>
                <div class="mt-auto d-flex gap-2">
                    <button class="btn btn-primary btn-sm flex-fill add-btn" 
                            onclick="addToGroup('${drink.strDrink}', this)"
                            ${isAdded ? 'disabled' : ''}>
                        ${isAdded ? 'Added' : 'Add to Group'}
                    </button>
                    <button class="btn btn-outline-info btn-sm flex-fill" 
                            onclick="showDetails('${drink.idDrink}')">
                        Details
                    </button>
                </div>
            </div>
        </div>
    `;
    return col;
};

// --- Group Management (Requirement 5, 6, 7) ---

/**
 * Add a drink to the selected group (Requirement 5)
 */
const addToGroup = (name, button) => {
    // Check for maximum 7 drinks (Requirement 6)
    if (selectedGroup.length >= MAX_GROUP_SIZE) {
        alert("You cannot add more than 7 drinks.");
        return;
    }

    // Prevent duplicates (Requirement 7)
    if (selectedGroup.includes(name)) {
        alert("This drink is already added.");
        return;
    }

    selectedGroup.push(name);
    updateGroupUI();
    
    // Disable button after adding (Requirement 7, 19)
    button.disabled = true;
    button.innerText = "Added";
};

/**
 * Update the group list and counter in the UI (Requirement 5)
 */
const updateGroupUI = () => {
    groupList.innerHTML = '';
    selectedGroup.forEach((drinkName, index) => {
        const li = document.createElement('li');
        li.className = 'list-group-item d-flex justify-content-between align-items-center shadow-sm';
        li.innerHTML = `
            <span>${drinkName}</span>
            <span class="badge bg-primary rounded-pill">${index + 1}</span>
        `;
        groupList.appendChild(li);
    });
    groupCount.innerText = selectedGroup.length;
};

// --- Modal Functions (Requirement 8) ---

/**
 * Fetch and show drink details in a modal (Requirement 8)
 */
const showDetails = async (id) => {
    try {
        const response = await fetch(`https://www.thecocktaildb.com/api/json/v1/1/lookup.php?i=${id}`);
        const data = await response.json();
        const drink = data.drinks[0];

        openModal(drink);
    } catch (error) {
        console.error("Error fetching drink details:", error);
        alert("Could not load drink details.");
    }
};

/**
 * Populate and open the Bootstrap Modal (Requirement 8)
 */
const openModal = (drink) => {
    modalBody.innerHTML = `
        <div class="container-fluid">
            <div class="row">
                <div class="col-md-5 mb-3">
                    <img src="${drink.strDrinkThumb}" class="img-fluid rounded shadow-sm" alt="${drink.strDrink}">
                </div>
                <div class="col-md-7">
                    <h3 class="fw-bold mb-3 text-primary">${drink.strDrink}</h3>
                    <p><strong>Category:</strong> <span class="badge bg-info text-dark">${drink.strCategory}</span></p>
                    <p><strong>Type:</strong> ${drink.strAlcoholic}</p>
                    <p><strong>Glass:</strong> ${drink.strGlass}</p>
                    <p><strong>Instructions:</strong></p>
                    <p class="text-secondary small">${drink.strInstructions}</p>
                    <hr>
                    <p><strong>Ingredients:</strong></p>
                    <ul class="small mb-0">
                        ${drink.strIngredient1 ? `<li>${drink.strIngredient1}</li>` : ''}
                        ${drink.strIngredient2 ? `<li>${drink.strIngredient2}</li>` : ''}
                        ${drink.strIngredient3 ? `<li>${drink.strIngredient3}</li>` : ''}
                    </ul>
                    <p class="mt-3 text-muted small"><strong>ID:</strong> ${drink.idDrink}</p>
                </div>
            </div>
        </div>
    `;
    detailsModal.show();
};

// --- Utility Functions ---

/**
 * Show/Hide Bootstrap Spinner (Requirement 9)
 */
const showSpinner = () => {
    loadingSpinner.classList.remove('d-none');
};

const hideSpinner = () => {
    loadingSpinner.classList.add('d-none');
};

/**
 * Show "No Drinks Found" message (Requirement 2)
 */
const showMessage = () => {
    drinksContainer.innerHTML = '';
    messageContainer.classList.remove('d-none');
};

/**
 * Graceful error handling (Requirement 10)
 */
const handleError = () => {
    hideSpinner();
    alert("Something went wrong. Please check your internet connection and try again.");
};
