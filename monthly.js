
// Get HTML elements
const monthFilter = document.getElementById("monthFilter");

const monthlyIncome = document.getElementById("monthlyIncome");
const monthlyExpense = document.getElementById("monthlyExpense");
const monthlyBalance = document.getElementById("monthlyBalance");

const monthlyTransactionList = document.getElementById("monthlyTransactionList");
const monthlyEmptyMessage = document.getElementById("monthlyEmptyMessage");


// Get transactions from Local Storage
const transactions = JSON.parse(localStorage.getItem("transactions")) || [];


// Format currency
function formatCurrency(amount) {
    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    });
}


// Set current month automatically
const today = new Date();

monthFilter.value =
    today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0");


// Calculate monthly expenses
function updateMonthlyData() {

    const selectedMonth = monthFilter.value;

    let income = 0;
    let expense = 0;

    monthlyTransactionList.innerHTML = "";

    const filteredTransactions = transactions.filter(function(transaction) {

        return transaction.date.startsWith(selectedMonth);

    });


    // Calculate income and expenses
    filteredTransactions.forEach(function(transaction) {

        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expense += transaction.amount;
        }


        // Create transaction row
        const li = document.createElement("li");

        const description = document.createElement("span");
        description.textContent = transaction.description;

        const amount = document.createElement("span");

        const sign = transaction.type === "income" ? "+" : "-";

        amount.textContent = sign + formatCurrency(transaction.amount);

        amount.style.color =
            transaction.type === "income" ? "#22c55e" : "#ef4444";


        const date = document.createElement("small");

        date.textContent = new Date(transaction.date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });


        li.appendChild(description);
        li.appendChild(date);
        li.appendChild(amount);

        monthlyTransactionList.appendChild(li);

    });


    // Calculate balance
    const balance = income - expense;


    // Update dashboard cards
    monthlyIncome.textContent = formatCurrency(income);
    monthlyExpense.textContent = formatCurrency(expense);
    monthlyBalance.textContent = formatCurrency(balance);


    // Show or hide empty message
    monthlyEmptyMessage.style.display =
        filteredTransactions.length === 0 ? "block" : "none";

}


// Update when month changes
monthFilter.addEventListener("change", updateMonthlyData);


// Initial calculation
updateMonthlyData();
