
const form = document.getElementById("transactionForm");

const categoryInput = document.getElementById("category");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const dateInput = document.getElementById("transactionDate");

const transactionList = document.getElementById("transactionList");

const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");

const emptyMessage = document.getElementById("emptyMessage");
const submitButton = document.getElementById("submitButton");

// Load transactions from Local Storage
let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

// Track which transaction is being edited
let editingId = null;

// Save transactions to Local Storage
function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Set today's date and time automatically
function setTodayDate() {
    const now = new Date();

    const localDate = new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    );

    dateInput.value = localDate.toISOString().slice(0, 16);
}

setTodayDate();

// Format currency into Indian Rupees
function formatCurrency(amount) {
    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    });
}

// Add or Update Transaction
form.addEventListener("submit", function (event) {

    event.preventDefault();

    const category = categoryInput.value;
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const date = dateInput.value;

    // Validate input
    if (
        category === "" ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        date === ""
    ) {
        alert("Please enter valid details");
        return;
    }

    if (editingId !== null) {

        // Update existing transaction
        transactions = transactions.map(function (item) {

            if (item.id === editingId) {
                return {
                    ...item,
                    category,
                    amount,
                    type,
                    date
                };
            }

            return item;
        });

        editingId = null;
        submitButton.textContent = "Add Transaction";

    } else {

        // Create new transaction
        const transaction = {
            id: Date.now(),
            category,
            amount,
            type,
            date
        };

        transactions.push(transaction);
    }

    // Save updated data
    saveTransactions();

    displayTransactions();
    updateDashboard();

    form.reset();
    setTodayDate();
});

// Display transactions
function displayTransactions() {

    transactionList.innerHTML = "";

    emptyMessage.style.display =
        transactions.length === 0 ? "block" : "none";

    transactions.forEach(function (transaction) {

        const li = document.createElement("li");

        // Category
        const categoryElement = document.createElement("span");

        categoryElement.textContent =
            transaction.category || "Other";

        // Transaction date
        const date = document.createElement("small");

        date.textContent = new Date(
            transaction.date
        ).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });

        // Amount
        const amount = document.createElement("span");

        const sign =
            transaction.type === "income" ? "+" : "-";

        amount.textContent =
            sign + formatCurrency(transaction.amount);

        amount.style.color =
            transaction.type === "income" ? "#22c55e" : "#ef4444";

        // Edit button
        const editButton = document.createElement("button");

        editButton.innerHTML = "&#9998;";
        editButton.className = "edit-btn";
        editButton.title = "Edit transaction";

        editButton.addEventListener("click", function () {

            editingId = transaction.id;

            categoryInput.value = transaction.category || "";
            amountInput.value = transaction.amount;
            typeInput.value = transaction.type;
            dateInput.value = transaction.date;

            submitButton.textContent = "Update Transaction";

            form.scrollIntoView({
                behavior: "smooth"
            });
        });

        // Delete button
        const deleteButton = document.createElement("button");

        deleteButton.innerHTML = "&#128465;";
        deleteButton.className = "delete-btn";
        deleteButton.title = "Delete transaction";

        deleteButton.addEventListener("click", function () {

            transactions = transactions.filter(function (item) {
                return item.id !== transaction.id;
            });

            // Cancel edit mode if this transaction was being edited
            if (editingId === transaction.id) {

                editingId = null;

                form.reset();
                setTodayDate();

                submitButton.textContent = "Add Transaction";
            }

            saveTransactions();

            displayTransactions();
            updateDashboard();
        });

        // Add elements to transaction row
        li.appendChild(categoryElement);
        li.appendChild(date);
        li.appendChild(amount);
        li.appendChild(editButton);
        li.appendChild(deleteButton);

        transactionList.appendChild(li);
    });
}

// Update dashboard totals
function updateDashboard() {

    let income = 0;
    let expense = 0;

    transactions.forEach(function (transaction) {

        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expense += transaction.amount;
        }
    });

    const balance = income - expense;

    balanceElement.textContent = formatCurrency(balance);
    incomeElement.textContent = formatCurrency(income);
    expenseElement.textContent = formatCurrency(expense);
}

// Display saved transactions on page load
displayTransactions();
updateDashboard();
