
console.log("Pennywise is ready !");

const form = document.getElementById("transaction-form");
const transactionList = document.getElementById("transactions-list");

const balanceElement = document.getElementById("total-balance");
const incomeElement = document.getElementById("total-income");
const expenseElement = document.getElementById("total-expenses");
const categorySummary = document.getElementById("category-summary");

let totalIncome = Number(localStorage.getItem("totalIncome")) || 35000;
let totalExpenses = Number(localStorage.getItem("totalExpenses")) || 10500;
let totalBalance = totalIncome - totalExpenses;

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

function updateDashboard() {
    totalBalance = totalIncome - totalExpenses;

    incomeElement.textContent = `₹${totalIncome}`;
    expenseElement.textContent = `₹${totalExpenses}`;
    balanceElement.textContent = `₹${totalBalance}`;

    localStorage.setItem("totalIncome", totalIncome);
    localStorage.setItem("totalExpenses", totalExpenses);

    renderCategorySummary();
}
function renderCategorySummary() {
    const categoryTotals = {};
    transactions.forEach(function (item) {
        if (item.type == "expense") {
            const category = item.category || "Other";
            if (categoryTotals[category]) {
                categoryTotals[category] += item.amount;
            } else {
                categoryTotals[category] = item.amount;
            }
        }
    });

    categorySummary.innerHTML = "";

        
const totalCategoryExpenses = Object.values(categoryTotals)
    .reduce((total, amount) => total + amount, 0);

for (let category in categoryTotals) {

    const categoryItem = document.createElement("div");
    categoryItem.classList.add("category-item");

    const amount = categoryTotals[category];

    const percentage = totalCategoryExpenses > 0
        ? (amount / totalCategoryExpenses) * 100
        : 0;

    categoryItem.innerHTML = `
        <div class="category-info">
            <h3>${category}</h3>
            <p>₹${amount}</p>
        </div>

        <div class="progress-track">
            <div class="progress-fill" style="width: ${percentage}%"></div>
        </div>
    `;

    categorySummary.appendChild(categoryItem);
}

    }

    function displayTransaction(item) {
        const transaction = document.createElement("div");
        transaction.classList.add("transaction");

        transaction.innerHTML = `
        <div>
            <h3>${item.description}</h3>
            <p>${item.category || "Other"}</p>
           <p>${item.date || "Previous transaction"}</p>
        </div>

        <span class="${item.type === "income" ? "income-amount" : "expense-amount"}">
            ${item.type === "income" ? "+" : "-"}₹${item.amount}
        </span>

        <button class="delete-btn">🗑️</button>
    `;

        transactionList.appendChild(transaction);

        const deletebutton = transaction.querySelector(".delete-btn");

        deletebutton.addEventListener("click", function () {

            if (item.type === "income") {
                totalIncome -= item.amount;
            } else {
                totalExpenses -= item.amount;
            }

            transactions = transactions.filter(
                savedItem => savedItem !== item
            );

            localStorage.setItem("transactions", JSON.stringify(transactions));

            updateDashboard();

            transaction.remove();
        });
    }

    updateDashboard();

    transactions.forEach(displayTransaction);

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const description = document.getElementById("description").value;
        const amount = Number(document.getElementById("amount").value);
        const type = document.getElementById("type").value;
        const category = document.getElementById("category").value;

        const newTransaction = {
            description: description,
            amount: amount,
            type: type,
            category: category,
            date: new Date().toLocaleString()
        };

        transactions.push(newTransaction);

        localStorage.setItem("transactions", JSON.stringify(transactions));

        if (type === "income") {
            totalIncome += amount;
        } else {
            totalExpenses += amount;
        }

        updateDashboard();

        displayTransaction(newTransaction);

        form.reset();
    });
