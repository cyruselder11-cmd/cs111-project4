// Store transactions as objects inside an array.
let transactions = [];
const form = document.getElementById('transaction-form');
const historyList = document.getElementById('transactions');
const message = document.getElementById('message');
const clearButton = document.getElementById('clear');

// Restore saved transactions when the page opens.
try {
    const saved = localStorage.getItem('budgetTransactions');
    if (saved) {
        transactions = JSON.parse(saved);
        if (!Array.isArray(transactions)) transactions = [];
    }
} catch (error) {
    transactions = [];
}

// Fruitful function: returns a formatted dollar amount.
function formatMoney(amount) {
    return amount.toLocaleString('en-US', {style: 'currency', currency: 'USD'});
}

// Fruitful function: calculates and returns a total for one type.
function calculateTotal(type) {
    let total = 0;
    for (let i = 0; i < transactions.length; i++) {
        if (transactions[i].type === type) {
            total += Math.round(transactions[i].amount * 100);
        }
    }
    return total / 100;
}

// Save the array as JSON so it survives a page refresh.
function saveTransactions() {
    try {
        localStorage.setItem('budgetTransactions', JSON.stringify(transactions));
    } catch (error) {
        message.textContent = 'Changes could not be saved in this browser.';
    }
}

// Update the totals and rebuild the transaction history in the DOM.
function updateDisplay() {
    const income = calculateTotal('income');
    const expenses = calculateTotal('expense');
    const balance = income - expenses;
    document.getElementById('income').textContent = formatMoney(income);
    document.getElementById('expenses').textContent = formatMoney(expenses);
    document.getElementById('balance').textContent = formatMoney(balance);
    document.getElementById('balance').className = balance < 0 ? 'negative' : 'positive';
    historyList.textContent = '';
    document.getElementById('empty-message').hidden = transactions.length !== 0;
    clearButton.disabled = transactions.length === 0;

    transactions.forEach(function(transaction, index) {
        const item = document.createElement('li');
        const details = document.createElement('div');
        details.className = 'details';
        const name = document.createElement('strong');
        name.textContent = transaction.name;
        const category = document.createElement('small');
        category.textContent = transaction.category + ' · ' + transaction.type;
        details.appendChild(name);
        details.appendChild(category);
        const amount = document.createElement('span');
        amount.className = transaction.type === 'income' ? 'positive' : 'negative';
        amount.textContent = (transaction.type === 'income' ? '+' : '-') + formatMoney(transaction.amount);
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'remove';
        remove.textContent = 'Delete';
        remove.addEventListener('click', function() {
            transactions.splice(index, 1);
            message.textContent = 'Transaction deleted.';
            saveTransactions();
            updateDisplay();
        });
        item.appendChild(details);
        item.appendChild(amount);
        item.appendChild(remove);
        historyList.appendChild(item);
    });
}

// Read the form, validate the input and add a new object to the array.
function addTransaction(event) {
    event.preventDefault();
    const name = document.getElementById('name').value.trim();
    const amount = Number(document.getElementById('amount').value);
    const type = document.getElementById('type').value;
    const category = document.getElementById('category').value;
    if (name === '' || !Number.isFinite(amount) || amount <= 0) {
        message.textContent = 'Please enter a name and a positive amount.';
        return;
    }
    transactions.push({name: name, amount: amount, type: type, category: category});
    message.textContent = 'Transaction added!';
    saveTransactions();
    updateDisplay();
    form.reset();
}

// Connect user actions to the functions.
form.addEventListener('submit', addTransaction);
clearButton.addEventListener('click', function() {
    if (confirm('Clear all transactions?')) {
        transactions = [];
        message.textContent = 'All transactions cleared.';
        saveTransactions();
        updateDisplay();
    }
});
updateDisplay();
