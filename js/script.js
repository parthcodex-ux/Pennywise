
console.log("Pennywise is ready !");

const form = document.getElementById("transaction-form");
const transactionList = document.getElementById("transactions-list");

const balanceElement = document.getElementById("total-balance");
const incomeElement = document.getElementById("total-income");
const expenseElement = document.getElementById("total-expenses");
const categorySummary = document.getElementById("category-summary");
const monthlyExpensesElement=document.getElementById("monthly-expenses");
const budgetForm= document.getElementById("budget-form");
const budgetList=document.getElementById("budget-list");

let totalIncome = Number(localStorage.getItem("totalIncome")) || 35000;
let totalExpenses = Number(localStorage.getItem("totalExpenses")) || 10500;
let totalBalance = totalIncome - totalExpenses;

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let budgets= JSON.parse(localStorage.getItem("budgets")) || {};
function updateDashboard() {
    totalBalance = totalIncome - totalExpenses;

    incomeElement.textContent = `₹${totalIncome}`;
    expenseElement.textContent = `₹${totalExpenses}`;
    balanceElement.textContent = `₹${totalBalance}`;

    localStorage.setItem("totalIncome", totalIncome);
    localStorage.setItem("totalExpenses", totalExpenses);

    renderCategorySummary();
    renderMonthlyExpenses();
    renderBudgets();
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
    function renderMonthlyExpenses(){
        const now=new Date();
const monthlyTotal=transactions.reduce((total,item)=>{
    if(item.type === "expense" && item.createdAt){
        const transactionDate= new Date(item.createdAt);
        if(
            transactionDate.getMonth()=== now.getMonth() &&
            transactionDate.getFullYear()=== now.getFullYear()
        ){
            return total+item.amount;
        }
    }
    return total;  
}, 0);
monthlyExpensesElement.textContent =`₹${monthlyTotal}`;
}
function renderBudgets(){
    budgetList.innerHTML ="";
    for(let category in budgets){
        const budgetItem= document.createElement("div");
            budgetItem.classList.add("budget-item");
            const spent = transactions.reduce((total, item) => {
    if (
        item.type === "expense" &&
        item.category === category &&
        item.createdAt &&
        new Date(item.createdAt).getMonth() === new Date().getMonth() &&
        new Date(item.createdAt).getFullYear() === new Date().getFullYear()
    ) {
        return total + item.amount;
    }

    return total;
}, 0);

    const remaining=budgets[category]-spent;
    const percentage= (spent/budgets[category]) *100;
    let alertMessage = "";

if (percentage >= 100) {
    alertMessage = "⚠️ Budget exceeded!";
} else if (percentage >= 80) {
    alertMessage = "⚠️ You're close to your budget limit!";
}
            budgetItem.innerHTML=`
            <h3>${category}</h3>
            <p>Monthly Budget: ₹${budgets[category]}</p>
            <p>Spent: ₹${spent}</p>
            <p>Remaining: ₹${remaining}</p>
            <p class="budget-alert">${alertMessage}</p>
            <div class="progress-track">
            <div class="progress-fill" style="width: ${Math.min(percentage, 100)}%"></div>
            </div>
        `;
        budgetList.appendChild(budgetItem);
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
    renderBudgets();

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
            date: new Date().toLocaleString(),
            createdAt: new Date().toISOString()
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
    budgetForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const category = document.getElementById("budget-category").value;
    const amount = Number(document.getElementById("budget-amount").value);

    budgets[category] = amount;

    localStorage.setItem("budgets", JSON.stringify(budgets));

    renderBudgets();

    budgetForm.reset();
});
