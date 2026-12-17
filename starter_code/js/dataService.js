
/**
 * Storage keys used in localStorage for this application.
 * @readonly
 * @enum {string}
 */
const STORAGE_KEYS = {
    EQUIPMENT: 'geartrack_equipment',
    LOANS: 'geartrack_loans'
};

/**
 * @typedef {Object} Equipment
 * @property {string} id - Unique equipment identifier.
 * @property {string} name - Human-readable equipment name.
 * @property {string} category - The equipment category, such as Cameras or Laptops.
 * @property {'available'|'loaned'} status - Current availability of the equipment.
 */

/**
 * @typedef {Object} Loan
 * @property {string} id - Unique loan identifier.
 * @property {string} equipmentId - The ID of the equipment being loaned.
 * @property {string} borrowerName - Name of the person borrowing the equipment.
 * @property {string} borrowerEmail - Email address of the borrower.
 * @property {string} dueDate - Due date for returning the equipment.
 * @property {'active'|'returned'} status - Current status of the loan.
 */

/**
 * @typedef {Object} NewLoanData
 * @property {string} equipmentId - The ID of the equipment being loaned.
 * @property {string} borrowerName - Name of the person borrowing the equipment.
 * @property {string} borrowerEmail - Email address of the borrower.
 * @property {string} dueDate - Due date for returning the equipment.
 */

/**
 * The initial equipment list used when localStorage is empty.
 * @type {Equipment[]}
 */
const initialEquipment = [
    { id: 'EQ-101', name: 'Canon EOS R6', category: 'Cameras', status: 'available' },
    { id: 'EQ-102', name: 'Sony FX3', category: 'Cameras', status: 'loaned' },
    { id: 'EQ-103', name: 'Manfrotto Tripod', category: 'Accessories', status: 'available' },
    { id: 'EQ-104', name: 'MacBook Pro 16"', category: 'Laptops', status: 'available' }
];

/**
 * The initial loan list used when localStorage is empty.
 * @type {Loan[]}
 */
const initialLoans = [
    {
        id: 'LN-501',
        equipmentId: 'EQ-102',
        borrowerName: 'Alex Root',
        borrowerEmail: 'alexroot@college.ac.uk',
        dueDate: '2026-08-15',
        status: 'active'
    }
];

/**
 * Seed localStorage with default equipment and loans if none exist yet.
 * This ensures the app has initial data to display on first load.
 */
function seedInitialData() {
    if (!localStorage.getItem(STORAGE_KEYS.EQUIPMENT)) {
        localStorage.setItem(STORAGE_KEYS.EQUIPMENT, JSON.stringify(initialEquipment));
    }
    if (!localStorage.getItem(STORAGE_KEYS.LOANS)) {
        localStorage.setItem(STORAGE_KEYS.LOANS, JSON.stringify(initialLoans));
    }
}

seedInitialData();

export const dataService = {
    /**
     * Load equipment data from localStorage.
     * @returns {Promise<Equipment[]>} Array of equipment items.
     */
    async getEquipment() {
        const data = localStorage.getItem(STORAGE_KEYS.EQUIPMENT);
        return JSON.parse(data) || [];
    },

    /**
     * Load loan data from localStorage.
     * @returns {Promise<Loan[]>} Array of loan records.
     */
    async getLoans() {
        const data = localStorage.getItem(STORAGE_KEYS.LOANS);
        return JSON.parse(data) || [];
    },

    /**
     * Save a new loan record and update the equipment status.
     * @param {NewLoanData} loanData - Information about the new loan.
     * @returns {Promise<Loan>} The newly created loan record.
     */
    async saveLoan(loanData) {
        const equipment = await this.getEquipment();
        const loans = await this.getLoans();

        // GT-101: Find the selected equipment
        const item = equipment.find(e => e.id === loanData.equipmentId);

        // Validate that the equipment exists
        if (!item) {
            throw new Error('Equipment not found.');
        }

        // Validate equipment availability
        if (item.status !== 'available') {
            throw new Error('Equipment is not available.');
        }

        // Create the new loan record
        const newLoan = {
            id: `LN-${Date.now().toString().slice(-4)}`,
            status: 'active',
            ...loanData
        };

        // Add the loan and update equipment status
        loans.push(newLoan);
        item.status = 'loaned';

        // Save updated records
        localStorage.setItem(STORAGE_KEYS.LOANS, JSON.stringify(loans));
        localStorage.setItem(STORAGE_KEYS.EQUIPMENT, JSON.stringify(equipment));

        return newLoan;
    },

    /**
    * GT-104: Return equipment and update the associated loan.
    * @param {string} loanId - The selected loan ID.
    * @returns {Promise<Loan>} The updated loan record.
    */
    async returnLoan(loanId) {
        const equipment = await this.getEquipment();
        const loans = await this.getLoans();

        // Find the selected loan
        const loan = loans.find(l => l.id === loanId);

        // Validate that the loan exists
        if (!loan) {
            throw new Error('Loan not found.');
        }

        // Prevent duplicate returns
        if (loan.status !== 'active') {
            throw new Error('Loan is not active.');
        }

        // Find the corresponding equipment
        const item = equipment.find(
            e => e.id === loan.equipmentId
        );

        // Validate that the equipment exists
        if (!item) {
            throw new Error('Equipment not found.');
        }

        // Validate the equipment status
        if (item.status !== 'loaned') {
            throw new Error('Equipment is not currently loaned.');
        }

        // Update the loan and equipment statuses
        loan.status = 'returned';
        item.status = 'available';

        // Persist the updated records
        localStorage.setItem(
            STORAGE_KEYS.LOANS,
            JSON.stringify(loans)
        );

        localStorage.setItem(
            STORAGE_KEYS.EQUIPMENT,
            JSON.stringify(equipment)
        );

        return loan;
    },

    /**
     * GT-105: Determine whether an active loan is overdue.
     * @param {Loan} loan - The loan to evaluate.
     * @returns {boolean} Whether the loan is overdue.
     */
    isOverdue(loan) {
        // Exclude returned loans
        if (loan.status !== 'active') {
            return false;
        }

        // Get today's local calendar date
        const today = new Date();

        const localDate = new Date(
            today.getTime() - today.getTimezoneOffset() * 60000
        ).toISOString().split('T')[0];

        // A loan is overdue only if its due date is before today
        return loan.dueDate < localDate;
    },

    /**
     * GT-107: Calculate department usage statistics.
     * @returns {Promise<Object>} Department equipment statistics.
     */
    async getStats() {
        const equipment = await this.getEquipment();
        const loans = await this.getLoans();

        // Calculate the total number of equipment items
        const totalItems = equipment.length;

        // Calculate the number of loaned equipment items
        const loanedItems = equipment.filter(
            item => item.status === 'loaned'
        ).length;

        // Calculate utilisation percentage and prevent division by zero
        const loanedPercentage = totalItems === 0
            ? 0
            : Math.round((loanedItems / totalItems) * 100);

        // Reuse GT-105 overdue detection logic
        const overdueItems = loans.filter(
            loan => this.isOverdue(loan)
        ).length;

        // Return the calculated statistics
        return {
            totalItems,
            loanedPercentage,
            overdueItems
        };
    }
};