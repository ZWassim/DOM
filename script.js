console.log("✅ script.js is loaded");

// Store removed products for restoration
const deletedProducts = [];
let undoTimeout = null;

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded successfully');
    // Initialize the shopping cart functionality
    initShoppingCart();
});

function initShoppingCart() {
    console.log('Initializing shopping cart...');
    
    // Create undo button if it doesn't exist
    createUndoButton();
    
    // Add event listeners to all plus buttons
    const plusButtons = document.querySelectorAll('.plus-btn');
    console.log('Found plus buttons:', plusButtons.length);
    
    plusButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            console.log('Plus button clicked');
            const quantityElement = this.parentElement.querySelector('.quantity');
            if (quantityElement) {
                let quantity = parseInt(quantityElement.textContent) || 0;
                quantityElement.textContent = quantity + 1;
                updateTotal();
            }
        });
    });

    // Add event listeners to all minus buttons
    const minusButtons = document.querySelectorAll('.minus-btn');
    console.log('Found minus buttons:', minusButtons.length);
    
    minusButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            console.log('Minus button clicked');
            const quantityElement = this.parentElement.querySelector('.quantity');
            if (quantityElement) {
                let quantity = parseInt(quantityElement.textContent) || 0;
                if (quantity > 0) {
                    quantityElement.textContent = quantity - 1;
                    updateTotal();
                }
            }
        });
    });

    // Add event listeners to all delete buttons
    const deleteButtons = document.querySelectorAll('.delete-btn');
    console.log('Found delete buttons:', deleteButtons.length);
    
    deleteButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            console.log('Delete button clicked');
            const productItem = this.closest('.product-item');
            if (productItem) {
                // Store the product for potential restoration
                const productName = productItem.querySelector('.product-name')?.textContent || 'Product';
                deletedProducts.push({
                    element: productItem,
                    quantity: productItem.querySelector('.quantity').textContent,
                    name: productName
                });
                
                // Reset the counter to zero before hiding
                const quantityElement = productItem.querySelector('.quantity');
                if (quantityElement) {
                    quantityElement.textContent = '0';
                }
                
                // Hide the product instead of removing it
                productItem.classList.add('hidden-product');
                
                // Show undo button
                showUndoButton();
                
                updateTotal();
            }
        });
    });

    // Add event listeners to all like buttons
    const likeButtons = document.querySelectorAll('.like-btn');
    console.log('Found like buttons:', likeButtons.length);
    
    likeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            console.log('Like button clicked');
            const heartIcon = this.querySelector('i');
            if (heartIcon) {
                if (heartIcon.classList.contains('far')) {
                    heartIcon.classList.remove('far');
                    heartIcon.classList.add('fas', 'text-danger');
                } else {
                    heartIcon.classList.remove('fas', 'text-danger');
                    heartIcon.classList.add('far');
                }
            }
        });
    });

    // Initialize total
    updateTotal();
}

function createUndoButton() {
    // Check if undo button already exists
    if (document.getElementById('undo-btn')) return;
    
    const undoBtn = document.createElement('button');
    undoBtn.id = 'undo-btn';
    undoBtn.className = 'undo-btn hidden';
    undoBtn.innerHTML = '↶ Undo';
    undoBtn.title = 'Undo last removal';
    
    undoBtn.addEventListener('click', function() {
        undoLastDelete();
    });
    
    // Add it near the total or in a convenient location
    const totalElement = document.getElementById('total');
    if (totalElement && totalElement.parentElement) {
        totalElement.parentElement.appendChild(undoBtn);
    } else {
        document.body.appendChild(undoBtn);
    }
}

function showUndoButton() {
    const undoBtn = document.getElementById('undo-btn');
    if (undoBtn) {
        undoBtn.classList.remove('hidden');
        
        // Clear any existing timeout
        if (undoTimeout) {
            clearTimeout(undoTimeout);
        }
        
        // Auto-hide after 5 seconds
        undoTimeout = setTimeout(() => {
            hideUndoButton();
            // Remove the last deleted product from the array after timeout
            if (deletedProducts.length > 0) {
                deletedProducts.pop();
            }
        }, 5000);
    }
}

function hideUndoButton() {
    const undoBtn = document.getElementById('undo-btn');
    if (undoBtn) {
        undoBtn.classList.add('hidden');
    }
}

function undoLastDelete() {
    if (deletedProducts.length > 0) {
        const lastDeleted = deletedProducts.pop();
        
        // Restore the product
        lastDeleted.element.classList.remove('hidden-product');
        lastDeleted.element.querySelector('.quantity').textContent = lastDeleted.quantity;
        
        // Hide undo button
        hideUndoButton();
        
        // Clear the timeout
        if (undoTimeout) {
            clearTimeout(undoTimeout);
            undoTimeout = null;
        }
        
        updateTotal();
    }
}

function updateTotal() {
    console.log('Updating total...');
    let total = 0;
    
    // Calculate total for each product (excluding hidden ones)
    const productItems = document.querySelectorAll('.product-item:not(.hidden-product)');
    console.log('Found visible product items:', productItems.length);
    
    productItems.forEach(product => {
        const priceElement = product.querySelector('.unit-price');
        const quantityElement = product.querySelector('.quantity');
        
        if (priceElement && quantityElement) {
            const priceText = priceElement.textContent;
            const price = parseFloat(priceText.replace('$', '').trim()) || 0;
            const quantity = parseInt(quantityElement.textContent) || 0;
            
            console.log('Product price:', price, 'Quantity:', quantity);
            total += price * quantity;
        }
    });
    
    // Update total display
    const totalElement = document.getElementById('total');
    console.log('Total element:', totalElement);
    
    if (totalElement) {
        totalElement.textContent = total.toFixed(2) + ' $';
        
        // Add some visual feedback when total changes
        if (total > 0) {
            totalElement.classList.add('fw-bold');
            totalElement.style.color = '#198754'; // Bootstrap success color
        } else {
            totalElement.classList.remove('fw-bold');
            totalElement.style.color = '#0d6efd'; // Bootstrap primary color
        }
    } else {
        console.error('Total element not found!');
    }
    
    console.log('Total calculated:', total);
}