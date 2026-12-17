
/**
 * Application entry point for rendering equipment and loan data.
 * @module app
 */

import { dataService } from './dataService.js';

window.addEventListener("DOMContentLoaded", start);

/**
 * Render the equipment and loans.
 */

async function start() {
    // GT-102: Generate categories from equipment data
    await populateCategoryFilter();

    renderEquipmentList();
    renderActiveLoans();

    // GT-107: Display initial department statistics
    await renderStats();

    // GT-101: Handle checkout cancellation
    const cancelButton = document.getElementById('cancel-checkout');
    cancelButton.addEventListener('click', closeCheckoutModal);

    // GT-101: Handle checkout form submission
    const checkoutForm = document.getElementById('checkout-form');
    checkoutForm.addEventListener('submit', handleCheckout);

    // GT-102: Listen for category filter changes
    const categoryFilter = document.getElementById('category-filter');
    categoryFilter.addEventListener('change', renderEquipmentList);
}

/**
 * GT-107: Render department usage statistics.
 * Retrieves dynamically calculated metrics from dataService
 * and updates the statistics dashboard using secure DOM rendering.
 */
async function renderStats() {
    const stats = await dataService.getStats();

    // Display the total number of equipment items
    document.getElementById('stat-total-items').textContent =
        stats.totalItems;

    // Display the percentage of currently loaned equipment
    document.getElementById('stat-loaned-percentage').textContent =
        `${stats.loanedPercentage}%`;

    // Display the total number of overdue items
    document.getElementById('stat-overdue-items').textContent =
        stats.overdueItems;
}

/**
 * GT-102: Generate category options dynamically
 * from the equipment data.
 */
async function populateCategoryFilter() {
    const categoryFilter = document.getElementById('category-filter');
    const items = await dataService.getEquipment();

    // Extract unique equipment categories
    const categories = [...new Set(
        items.map(item => item.category)
    )].sort();

    // Create dropdown options using secure DOM rendering
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;

        categoryFilter.appendChild(option);
    });
}

/**
 * Render the equipment list into the page.
 * Loads equipment items through dataService,
 * filters them by the selected category,
 * and creates HTML cards for matching items.
 */

async function renderEquipmentList() {
    const container = document.getElementById('equipment-list');
    const items = await dataService.getEquipment();

    // GT-102: Get the selected equipment category
    const selectedCategory = document.getElementById('category-filter').value;


    // GT-102: Filter equipment by the selected category
    const filteredItems = selectedCategory === 'all'
        ? items
        : items.filter(item => item.category === selectedCategory);

    // GT-102: Display a message when no equipment matches
    if (filteredItems.length === 0) {
        const message = document.createElement('li');
        message.className = 'empty-state';
        message.textContent = 'No equipment found in this category.';

        container.replaceChildren(message);
        return;
    }

    const cards = filteredItems.map(item => {



        // Create the equipment card
        const card = document.createElement('li');
        card.classList.add('equipment-card');

        // Apply the existing status styling
        if (item.status === 'available' || item.status === 'loaned') {
            card.classList.add(`status-${item.status}`);
        }

        // Display equipment name safely
        const name = document.createElement('h3');
        name.textContent = item.name;

        // Display equipment category safely
        const category = document.createElement('span');
        category.className = 'badge';
        category.textContent = item.category;

        // Display equipment status safely
        const status = document.createElement('p');
        status.append('Status: ');

        const statusValue = document.createElement('strong');
        statusValue.textContent = item.status;
        status.appendChild(statusValue);

        // Assemble the card
        card.append(name, category, status);

        // GT-101: Display Checkout button for available equipment
        if (item.status === 'available') {
            const checkoutButton = document.createElement('button');
            checkoutButton.className = 'btn checkout-button';
            checkoutButton.textContent = 'Checkout';
            checkoutButton.type = 'button';

            // Open the checkout modal when clicked
            checkoutButton.addEventListener('click', () => {
                openCheckoutModal(item.id);
            });

            card.appendChild(checkoutButton);
        }

        return card;
    });

    // Replace the old equipment list
    container.replaceChildren(...cards);
}

/**
 * Render the list of active loans into the page.
 * It also looks up the equipment name for each loan.
 */

async function renderActiveLoans() {
    const container = document.getElementById('active-loans-list');

    // GT-104: Retrieve all loan records
    const allLoans = await dataService.getLoans();

    // GT-104: Display only active loans
    const loans = allLoans.filter(loan => loan.status === 'active');

    // GT-105: Calculate the total number of overdue loans
    const overdueCount = loans.filter(
        loan => dataService.isOverdue(loan)
    ).length;

    // GT-105: Update the overdue summary counter
    const overdueCounter = document.getElementById('overdue-counter');
    overdueCounter.textContent = `Overdue Loans: ${overdueCount}`;

    const equipment = await dataService.getEquipment();

    if (loans.length === 0) {
        const message = document.createElement('p');
        message.textContent = 'No active loans.';
        container.replaceChildren(message);
        return;
    }

    const cards = loans.map(loan => {
        const item = equipment.find(
            e => e.id === loan.equipmentId
        );

        // Create the loan card
        const card = document.createElement('div');
        card.className = 'loan-card';
        card.dataset.loanId = loan.id;

        // GT-105: Highlight overdue active loans
        if (dataService.isOverdue(loan)) {
            card.classList.add('overdue');
        }

        // Equipment name
        const title = document.createElement('h4');
        title.textContent = item ? item.name : 'Unknown Equipment';

        // Borrower information
        const borrower = document.createElement('p');
        const borrowerLabel = document.createElement('strong');
        borrowerLabel.textContent = 'Borrower:';

        borrower.append(
            borrowerLabel,
            ` ${loan.borrowerName} (${loan.borrowerEmail})`
        );

        // Due date
        const dueDate = document.createElement('p');
        const dueDateLabel = document.createElement('strong');
        dueDateLabel.textContent = 'Due Date:';

        dueDate.append(dueDateLabel, ` ${loan.dueDate}`);

        // GT-105: Display a textual overdue indicator
        if (dataService.isOverdue(loan)) {
            const overdueLabel = document.createElement('strong');
            overdueLabel.className = 'overdue-label';
            overdueLabel.textContent = ' — Overdue';

            dueDate.appendChild(overdueLabel);
        }

        // Add information to the card
        card.append(title, borrower, dueDate);

        // GT-104: Create the Mark Returned button
        const returnButton = document.createElement('button');
        returnButton.className = 'btn return-button';
        returnButton.textContent = 'Mark Returned';
        returnButton.type = 'button';

        // GT-104: Handle equipment return
        returnButton.addEventListener('click', () => {
            handleReturn(loan.id, returnButton);
        });

        // Add the return button to the loan card
        card.appendChild(returnButton);

        return card;
    });

    // Refresh the active loans display
    container.replaceChildren(...cards);
}

/**
 * GT-101: Open the checkout modal for the selected equipment.
 * @param {string} equipmentId - The selected equipment ID.
 */
function openCheckoutModal(equipmentId) {
    const modal = document.getElementById('checkout-modal');
    const form = document.getElementById('checkout-form');

    // Clear any previous borrower information
    form.reset();

    // GT-101: Prevent selection of past return dates
    const today = new Date();

    const localDate = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split('T')[0];

    document.getElementById('return-date').min = localDate;

    // Store the selected equipment ID
    document.getElementById('equipment-id').value = equipmentId;

    // Open the modal
    modal.showModal();
}

/**
 * GT-101: Close the checkout modal.
 */
function closeCheckoutModal() {
    const modal = document.getElementById('checkout-modal');
    modal.close();
}


/**
 * GT-101: Process the checkout form and create a new loan.
 * @param {Event} event - The form submission event.
 */
async function handleCheckout(event) {
    // Prevent the default page reload
    event.preventDefault();

    // Collect borrower and equipment information
    const loanData = {
        equipmentId: document.getElementById('equipment-id').value,
        borrowerName: document.getElementById('borrower-name').value.trim(),
        borrowerEmail: document.getElementById('borrower-email').value.trim(),
        dueDate: document.getElementById('return-date').value
    };

    // Validate borrower name
    if (!loanData.borrowerName) {
        alert('Please enter a borrower name.');
        return;
    }

    // GT-101: Prevent duplicate checkout submissions
    const submitButton = event.currentTarget.querySelector(
        'button[type="submit"]'
    );

    if (submitButton.disabled) {
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = 'Processing...';

    try {
        // Save the new loan through the data service
        await dataService.saveLoan(loanData);

        // Close the checkout modal
        closeCheckoutModal();

        // Refresh both panels without reloading the page
        await renderEquipmentList();
        await renderActiveLoans();

        // GT-107: Refresh department statistics after checkout
        await renderStats();

    } catch (error) {
        console.error('Checkout failed:', error);
        alert('Unable to complete checkout. Please try again.');

    } finally {
        // Restore the button after processing
        submitButton.disabled = false;
        submitButton.textContent = 'Confirm Checkout';
    }


}

/**
 * GT-104: Process an equipment return.
 * @param {string} loanId - The selected loan ID.
 * @param {HTMLButtonElement} returnButton - The return button.
 */
async function handleReturn(loanId, returnButton) {

    // Prevent duplicate return submissions
    if (returnButton.disabled) {
        return;
    }

    returnButton.disabled = true;
    returnButton.textContent = 'Processing...';

    try {
        // Return equipment through the data service
        await dataService.returnLoan(loanId);

        // Refresh both panels without reloading the page
        await renderEquipmentList();
        await renderActiveLoans();

        // GT-107: Refresh department statistics after return
        await renderStats();

    } catch (error) {
        console.error('Return failed:', error);
        alert('Unable to return equipment. Please try again.');

    } finally {
        // Restore the button after processing
        returnButton.disabled = false;
        returnButton.textContent = 'Mark Returned';
    }
}