
/**
 * Application entry point for rendering equipment and loan data.
 * @module app
 */

import { dataService } from './dataService.js';

window.addEventListener("DOMContentLoaded", start);

/**
 * Render the equipment and loans.
 */

function start() {
    renderEquipmentList();
    renderActiveLoans();
}

/**
 * Render the equipment list into the page.
 * This loads all equipment items from localStorage via dataService,
 * then creates HTML cards for each item.
 */
async function renderEquipmentList() {
    const container = document.getElementById('equipment-list');
    const items = await dataService.getEquipment();

    const cards = items.map(item => {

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
    const loans = await dataService.getLoans();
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

        // Add information to the card
        card.append(title, borrower, dueDate);

        return card;
    });

    // Refresh the active loans display
    container.replaceChildren(...cards);
}
