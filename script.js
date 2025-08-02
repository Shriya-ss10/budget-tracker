let transactions = [];

window.addEventListener('DOMContentLoaded', () => {
    const saved = localStorage.getItem('budget_transactions');
    if (saved) {
        transactions = JSON.parse(saved);
    }
    filterMonth();
    updateSummary();
});

function saveTransactions() {
    localStorage.setItem('budget_transactions', JSON.stringify(transactions));
}

document.getElementById('yearSelect').addEventListener('change', function () {
    const monthSelect = document.getElementById('monthSelect');
    monthSelect.value = '';
    const addRowBtn = document.getElementById('addRowBtn');
    addRowBtn.classList.add('disabled');
    document.getElementById('tableBody').innerHTML = '';
    updateSummary();
    saveTransactions();
});

function filterMonth() {
    const monthSelect = document.getElementById('monthSelect');
    const yearSelect = document.getElementById('yearSelect');
    const addRowBtn = document.getElementById('addRowBtn');
    const tableBody = document.getElementById('tableBody');
    tableBody.innerHTML = '';

    if (monthSelect.value) {
        addRowBtn.classList.remove('disabled');
    } else {
        addRowBtn.classList.add('disabled');
    }

    const filteredTransactions = transactions.filter(transaction =>
        transaction.date.slice(0, 4) === yearSelect.value &&
        transaction.date.slice(5, 7) === monthSelect.value
    );

    filteredTransactions.forEach(transaction => {
        addRowFromTransaction(transaction);
    });

    updateSummary();
}

function addRow() {
    const monthSelect = document.getElementById('monthSelect');
    const yearSelect = document.getElementById('yearSelect');
    const selectedMonth = monthSelect.value;
    const selectedYear = yearSelect.value;
    const tableBody = document.getElementById('tableBody');
    const newRow = tableBody.insertRow();

    const rowId = Date.now() + Math.random();

    const dateCell = newRow.insertCell(0);
    const dateInput = document.createElement('input');
    dateInput.type = 'date';
    dateInput.min = `${selectedYear}-${selectedMonth}-01`;
    const lastDay = new Date(selectedYear, parseInt(selectedMonth), 0).getDate();
    dateInput.max = `${selectedYear}-${selectedMonth}-${lastDay}`;
    dateInput.required = true;
    dateInput.addEventListener('change', function () {
        if (this.value.slice(0, 4) !== selectedYear ||
            this.value.slice(5, 7) !== selectedMonth) {
            alert('Date must be within the selected month and year');
            this.value = '';
        }
    });
    dateCell.appendChild(dateInput);

    const descriptionCell = newRow.insertCell(1);
    const descriptionInput = document.createElement('input');
    descriptionInput.type = 'text';
    descriptionInput.placeholder = 'Description';
    descriptionInput.required = true;
    descriptionCell.appendChild(descriptionInput);

    const typeCell = newRow.insertCell(2);
    const typeSelect = document.createElement('select');
    typeSelect.innerHTML = `
        <option value="income">Income</option>
        <option value="expense">Expense</option>
    `;
    typeCell.appendChild(typeSelect);

    const amountCell = newRow.insertCell(3);
    const amountInput = document.createElement('input');
    amountInput.type = 'number';
    amountInput.placeholder = 'Amount';
    amountInput.min = '0';
    amountInput.step = '0.01';
    amountInput.required = true;
    amountCell.appendChild(amountInput);

    const actionCell = newRow.insertCell(4);
    const deleteButton = document.createElement('button');
    deleteButton.innerHTML = '🗑️';
    deleteButton.className = 'delete-btn';
    deleteButton.onclick = function () {
        transactions = transactions.filter(t => t.rowId !== rowId);
        tableBody.deleteRow(newRow.rowIndex - 1);
        updateSummary();
        saveTransactions();
    };
    actionCell.appendChild(deleteButton);

    const saveHandler = () => {
        if (dateInput.value && descriptionInput.value && amountInput.value) {
            const transaction = {
                rowId,
                date: dateInput.value,
                description: descriptionInput.value,
                type: typeSelect.value,
                amount: parseFloat(amountInput.value)
            };
            const idx = transactions.findIndex(t => t.rowId === rowId);
            if (idx !== -1) {
                transactions[idx] = transaction;
            } else {
                transactions.push(transaction);
            }
            updateSummary();
            saveTransactions();
        }
    };

    [dateInput, descriptionInput, typeSelect, amountInput].forEach(input => {
        input.addEventListener('change', saveHandler);
    });
}

function addRowFromTransaction(transaction) {
    const tableBody = document.getElementById('tableBody');
    const newRow = tableBody.insertRow();

    const dateCell = newRow.insertCell(0);
    dateCell.textContent = transaction.date;

    const descriptionCell = newRow.insertCell(1);
    descriptionCell.textContent = transaction.description;

    const typeCell = newRow.insertCell(2);
    typeCell.textContent = transaction.type;
    typeCell.classList.add(transaction.type);

    const amountCell = newRow.insertCell(3);
    amountCell.textContent = `$${transaction.amount.toFixed(2)}`;
    amountCell.classList.add(transaction.type);

    const actionCell = newRow.insertCell(4);
    const deleteButton = document.createElement('button');
    deleteButton.innerHTML = '🗑️';
    deleteButton.className = 'delete-btn';
    deleteButton.onclick = function () {
        transactions = transactions.filter(t => t.rowId !== transaction.rowId);
        tableBody.deleteRow(newRow.rowIndex - 1);
        updateSummary();
        saveTransactions();
    };
    actionCell.appendChild(deleteButton);
}

function updateSummary() {
    const monthSelect = document.getElementById('monthSelect');
    const yearSelect = document.getElementById('yearSelect');
    const selectedMonth = monthSelect.value;
    const selectedYear = yearSelect.value;

    const monthTransactions = transactions.filter(t =>
        t.date.slice(0, 4) === selectedYear &&
        t.date.slice(5, 7) === selectedMonth
    );

    const totalIncome = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    const balance = totalIncome - totalExpense;

    const totalAllYearsIncome = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

    const totalAllYearsExpense = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    const overallBalance = totalAllYearsIncome - totalAllYearsExpense;

    document.getElementById('totalIncome').textContent = `$${totalIncome.toFixed(2)}`;
    document.getElementById('totalExpense').textContent = `$${totalExpense.toFixed(2)}`;
    document.getElementById('balance').textContent = `$${balance.toFixed(2)}`;
    document.getElementById('overallBalance').textContent = `$${overallBalance.toFixed(2)}`;
}