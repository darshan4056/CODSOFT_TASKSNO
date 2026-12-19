
const form = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");
const transactionList = document.getElementById("transactionList");

const searchInput = document.getElementById("search");
const filterType = document.getElementById("filterType");
const filterCategory = document.getElementById("filterCategory");

const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEdit");
const clearAllBtn = document.getElementById("clearAll");

const STORAGE_KEY = "expenseTrackerTransactions";

let transactions = [];
let editingId = null;

try {
    const savedData = localStorage.getItem(STORAGE_KEY);
    transactions = savedData ? JSON.parse(savedData) : [];

    if (!Array.isArray(transactions)) {
        transactions = [];
    }
} catch (error) {
    console.error("Could not load saved transactions:", error);
    transactions = [];
}

const today = new Date();
const todayString =
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

dateInput.max = todayString;
dateInput.value = todayString;

document.getElementById("year").textContent =
    new Date().getFullYear();

function saveTransactions() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(transactions)
        );
    } catch (error) {
        alert("Unable to save data in this browser.");
        console.error(error);
    }
}

function formatMoney(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
}

function updateSummary() {
    const income = transactions
        .filter(item => item.type === "income")
        .reduce((total, item) => total + item.amount, 0);

    const expense = transactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + item.amount, 0);

    balanceElement.textContent = formatMoney(income - expense);
    incomeElement.textContent = formatMoney(income);
    expenseElement.textContent = formatMoney(expense);
}

function displayTransactions() {
    transactionList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase();

    const filteredTransactions = transactions.filter(item => {
        const matchesSearch =
            item.description.toLowerCase().includes(searchText);

        const matchesType =
            filterType.value === "all" ||
            item.type === filterType.value;

        const matchesCategory =
            filterCategory.value === "all" ||
            item.category === filterCategory.value;

        return matchesSearch && matchesType && matchesCategory;
    });

    if (filteredTransactions.length === 0) {
        const emptyMessage = document.createElement("li");
        emptyMessage.className = "empty";
        emptyMessage.textContent =
            transactions.length === 0
                ? "No transactions yet. Add your first transaction!"
                : "No matching transactions found.";

        transactionList.appendChild(emptyMessage);
        return;
    }

    filteredTransactions.forEach(item => {
        const li = document.createElement("li");
        li.className = "transaction";

        const info = document.createElement("div");
        info.className = "transaction-info";

        const title = document.createElement("strong");
        title.textContent = item.description;

        const details = document.createElement("p");
        details.textContent =
            `${item.category} • ${item.date}`;

        info.appendChild(title);
        info.appendChild(details);

        const amount = document.createElement("strong");
        amount.className =
            item.type === "income" ? "positive" : "negative";

        amount.textContent =
            `${item.type === "income" ? "+" : "-"}${formatMoney(item.amount)}`;

        const actions = document.createElement("div");
        actions.className = "transaction-actions";

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.type = "button";
        editButton.addEventListener("click", () => editTransaction(item.id));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.type = "button";
        deleteButton.addEventListener("click", () => deleteTransaction(item.id));

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        li.appendChild(info);
        li.appendChild(amount);
        li.appendChild(actions);

        transactionList.appendChild(li);
    });
}

function resetForm() {
    form.reset();
    editingId = null;

    dateInput.value = todayString;
    submitBtn.textContent = "Add Transaction";
    cancelEditBtn.hidden = true;
}

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const date = dateInput.value;

    if (!description || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid description and amount.");
        return;
    }

    if (!date || date > todayString) {
        alert("Please select a valid date (not in the future).");
        return;
    }

    const transactionData = {
        id: editingId || Date.now().toString(),
        description: description,
        amount: amount,
        type: typeInput.value,
        category: categoryInput.value,
        date: date
    };

    const wasEditing = editingId !== null;

    if (wasEditing) {
        transactions = transactions.map(item =>
            item.id === editingId ? transactionData : item
        );
    } else {
        transactions.push(transactionData);
    }

    saveTransactions();
    updateSummary();
    displayTransactions();
    resetForm();

    alert(wasEditing
        ? "Transaction updated successfully!"
        : "Transaction added successfully!");
});

function editTransaction(id) {
    const item = transactions.find(transaction => transaction.id === id);

    if (!item) return;

    editingId = id;

    descriptionInput.value = item.description;
    amountInput.value = item.amount;
    typeInput.value = item.type;
    categoryInput.value = item.category;
    dateInput.value = item.date;

    submitBtn.textContent = "Update Transaction";
    cancelEditBtn.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

function deleteTransaction(id) {
    if (!confirm("Are you sure you want to delete this transaction?")) {
        return;
    }

    transactions = transactions.filter(item => item.id !== id);

    saveTransactions();
    updateSummary();
    displayTransactions();

    if (editingId === id) {
        resetForm();
    }
}

cancelEditBtn.addEventListener("click", resetForm);

searchInput.addEventListener("input", displayTransactions);
filterType.addEventListener("change", displayTransactions);
filterCategory.addEventListener("change", displayTransactions);

clearAllBtn.addEventListener("click", function() {
    if (transactions.length === 0) {
        alert("There are no transactions to clear.");
        return;
    }

    if (!confirm("Delete all transactions? This cannot be undone.")) {
        return;
    }

    transactions = [];
    saveTransactions();
    updateSummary();
    displayTransactions();
    resetForm();
});

updateSummary();
displayTransactions();

