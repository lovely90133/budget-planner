import BudgetCategory from "../components/BudgetCategory";
import { useContext, useEffect, useState } from "react";
import { CurrencyContext } from "../context/CurrencyContext";
import { useMonth } from "../context/MonthContext";

export default function ExpenseTracker() {
  let currency = useContext(CurrencyContext);
  const {
    currentMonth,
    getMonthData,
    updateMonthExpenses,
    calculateCurrentMonthSummary,
    goToPreviousMonth,
    goToNextMonth,
    formatMonthDisplay,
  } = useMonth();

  const monthData = getMonthData(currentMonth);
  const summary = calculateCurrentMonthSummary();

  const [expenseValues, setExpenseValues] = useState(monthData.expenses || []);
  const [total, setTotal] = useState(summary.actualExpensesTotal || 0);

  useEffect(() => {
    const currentData = getMonthData(currentMonth);
    setExpenseValues(currentData.expenses || []);
  }, [currentMonth, getMonthData]);

  function updateExpenseValues(x, y, z) {
    let toNum = parseFloat(y);
    setExpenseValues([...expenseValues, { category: x, amount: toNum, id: z }]);
  }

  function resetValues() {
    setExpenseValues([]);
  }

  function getTotals() {
    let tempTotal = 0;
    for (let i = 0; i < expenseValues.length; i++) {
      tempTotal += expenseValues[i].amount;
    }
    setTotal(tempTotal);
  }

  useEffect(() => {
    updateMonthExpenses(currentMonth, expenseValues);
    getTotals();
  }, [expenseValues]);

  return (
    <div>
      <div className="month-navigator">
        <button className="secondary-btn" onClick={goToPreviousMonth}>
          ←
        </button>
        <h2 className="month-display">{formatMonthDisplay(currentMonth)}</h2>
        <button className="secondary-btn" onClick={goToNextMonth}>
          →
        </button>
      </div>

      <div className="two-col expenses-col">
        <div>
          <h1>Expense tracker</h1>
          <p>Track expenses on this digital worksheet.</p>
        </div>
        <button className="secondary-btn" onClick={resetValues}>
          Clear All Expenses
        </button>
      </div>

      <div className="expense-summary">
        <h2>Summary</h2>
        <div>
          <span>Expenses total:</span>
          <span className="total-amount">
            {currency}
            {total}
          </span>
        </div>
      </div>

      <div className="carryover-summary">
        <h3>月度预算情况</h3>
        <div className="carryover-details">
          <div className="detail-row">
            <span>实际可用预算:</span>
            <span className="amount">{currency}{summary.availableBudget || 0}</span>
          </div>
          <div className="detail-row">
            <span>已用金额:</span>
            <span className="amount">{currency}{summary.actualExpensesTotal || 0}</span>
          </div>
          <div className="detail-row highlight">
            <span>剩余预算:</span>
            <span className={`amount ${summary.remaining >= 0 ? 'positive' : 'negative'}`}>
              {currency}{summary.remaining || 0}
            </span>
          </div>
        </div>
      </div>

      <div className="wrapper-md">
        <BudgetCategory setValues={updateExpenseValues} />
        {expenseValues.map((item) => {
          return (
            <div key={item.id} className="row-container">
              <p>{item.category}</p>
              <p>
                {currency}
                {item.amount}
              </p>
              <button
                className="secondary-btn"
                onClick={() => {
                  setExpenseValues(
                    expenseValues.filter((obj) => {
                      return obj.id !== item.id;
                    })
                  );
                }}
              >
                Delete
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
