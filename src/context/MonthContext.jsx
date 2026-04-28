import { createContext, useContext, useState, useEffect } from "react";

const MonthContext = createContext();

function getCurrentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function getPreviousMonth(month) {
  const [year, m] = month.split("-").map(Number);
  const date = new Date(year, m - 2, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function getMonthlyData() {
  const data = localStorage.getItem("monthlyData");
  return data ? JSON.parse(data) : {};
}

function saveMonthlyData(data) {
  localStorage.setItem("monthlyData", JSON.stringify(data));
}

function getEmptyMonthData() {
  return {
    budget: {
      income: [],
      savings: [],
      fixed: [],
      variable: [],
      other: [],
    },
    expenses: [],
    carryOverFromLastMonth: 0,
    isCarryOverCalculated: false,
  };
}

function calculateMonthTotals(monthData) {
  if (!monthData) {
    return {
      incomeTotal: 0,
      savingsTotal: 0,
      budgetExpensesTotal: 0,
      actualExpensesTotal: 0,
    };
  }

  const { budget, expenses } = monthData;

  let incomeTotal = 0;
  if (budget.income && budget.income.length > 0) {
    for (let i = 0; i < budget.income.length; i++) {
      incomeTotal += budget.income[i].amount;
    }
  }

  let savingsTotal = 0;
  if (budget.savings && budget.savings.length > 0) {
    for (let i = 0; i < budget.savings.length; i++) {
      savingsTotal += budget.savings[i].amount;
    }
  }

  let budgetExpensesTotal = 0;
  const expenseCategories = ["fixed", "variable", "other"];
  for (let cat of expenseCategories) {
    if (budget[cat] && budget[cat].length > 0) {
      for (let i = 0; i < budget[cat].length; i++) {
        budgetExpensesTotal += budget[cat][i].amount;
      }
    }
  }

  let actualExpensesTotal = 0;
  if (expenses && expenses.length > 0) {
    for (let i = 0; i < expenses.length; i++) {
      actualExpensesTotal += expenses[i].amount;
    }
  }

  return {
    incomeTotal,
    savingsTotal,
    budgetExpensesTotal,
    actualExpensesTotal,
  };
}

function calculateCarryOver(monthData) {
  const { incomeTotal, savingsTotal, actualExpensesTotal } =
    calculateMonthTotals(monthData);

  const baseBudget = incomeTotal - savingsTotal;
  const carryOverFromLastMonth = monthData.carryOverFromLastMonth || 0;
  const availableBudget = baseBudget + carryOverFromLastMonth;
  const carryOverToNextMonth = availableBudget - actualExpensesTotal;

  return carryOverToNextMonth;
}

export function MonthProvider({ children }) {
  const [currentMonth, setCurrentMonthState] = useState(() => {
    return localStorage.getItem("currentMonth") || getCurrentMonth();
  });

  const [monthlyData, setMonthlyData] = useState(() => {
    return getMonthlyData();
  });

  useEffect(() => {
    localStorage.setItem("currentMonth", currentMonth);
  }, [currentMonth]);

  useEffect(() => {
    saveMonthlyData(monthlyData);
  }, [monthlyData]);

  function ensureMonthDataExists(month) {
    if (!monthlyData[month]) {
      const emptyData = getEmptyMonthData();
      const prevMonth = getPreviousMonth(month);
      const prevMonthData = monthlyData[prevMonth];

      if (prevMonthData) {
        const prevCarryOver = prevMonthData.isCarryOverCalculated
          ? prevMonthData.carryOverCalculated
          : calculateCarryOver(prevMonthData);
        emptyData.carryOverFromLastMonth = prevCarryOver;
      }

      setMonthlyData((prev) => ({
        ...prev,
        [month]: emptyData,
      }));
    }
  }

  useEffect(() => {
    ensureMonthDataExists(currentMonth);
  }, [currentMonth]);

  function setCurrentMonth(month) {
    ensureMonthDataExists(month);
    setCurrentMonthState(month);
  }

  function getMonthData(month = currentMonth) {
    return monthlyData[month] || getEmptyMonthData();
  }

  function updateMonthBudget(month, newBudget) {
    setMonthlyData((prev) => ({
      ...prev,
      [month]: {
        ...getMonthData(month),
        budget: newBudget,
      },
    }));
  }

  function updateMonthExpenses(month, newExpenses) {
    setMonthlyData((prev) => ({
      ...prev,
      [month]: {
        ...getMonthData(month),
        expenses: newExpenses,
      },
    }));
  }

  function calculateCurrentMonthSummary() {
    const currentData = getMonthData(currentMonth);
    const { incomeTotal, savingsTotal, actualExpensesTotal } =
      calculateMonthTotals(currentData);

    const baseBudget = incomeTotal - savingsTotal;
    const carryOverFromLastMonth = currentData.carryOverFromLastMonth || 0;
    const availableBudget = baseBudget + carryOverFromLastMonth;
    const remaining = availableBudget - actualExpensesTotal;

    return {
      baseBudget,
      carryOverFromLastMonth,
      availableBudget,
      actualExpensesTotal,
      remaining,
      incomeTotal,
      savingsTotal,
    };
  }

  function finalizeCurrentMonthAndCarryOver() {
    const currentData = getMonthData(currentMonth);
    const carryOver = calculateCarryOver(currentData);

    setMonthlyData((prev) => ({
      ...prev,
      [currentMonth]: {
        ...currentData,
        isCarryOverCalculated: true,
        carryOverCalculated: carryOver,
      },
    }));

    return carryOver;
  }

  function goToPreviousMonth() {
    const prevMonth = getPreviousMonth(currentMonth);
    setCurrentMonth(prevMonth);
  }

  function goToNextMonth() {
    const [year, m] = currentMonth.split("-").map(Number);
    const date = new Date(year, m, 1);
    const nextMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    setCurrentMonth(nextMonth);
  }

  function formatMonthDisplay(month) {
    const [year, m] = month.split("-").map(Number);
    const date = new Date(year, m - 1, 1);
    return date.toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "long",
    });
  }

  const value = {
    currentMonth,
    setCurrentMonth,
    getMonthData,
    updateMonthBudget,
    updateMonthExpenses,
    calculateCurrentMonthSummary,
    finalizeCurrentMonthAndCarryOver,
    goToPreviousMonth,
    goToNextMonth,
    formatMonthDisplay,
    getPreviousMonth,
    calculateMonthTotals,
  };

  return (
    <MonthContext.Provider value={value}>{children}</MonthContext.Provider>
  );
}

export function useMonth() {
  const context = useContext(MonthContext);
  if (!context) {
    throw new Error("useMonth must be used within a MonthProvider");
  }
  return context;
}
