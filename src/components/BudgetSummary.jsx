import { useContext } from "react";
import { CurrencyContext } from "../context/CurrencyContext";

export default function BudgetSummary(props) {
  const symbol = useContext(CurrencyContext);
  const remainder =
    props.incomeTotal - props.expensesTotal - props.savingsTotal;

  const {
    baseBudget,
    carryOverFromLastMonth,
    availableBudget,
    actualExpensesTotal,
    remaining,
  } = props;

  return (
    <section className="summary">
      <h3>Summary</h3>
      <div className="totals">
        <table>
          <tbody>
            <tr>
              <td>Total income</td>
              <td className="right">
                {symbol}
                <span>{props.incomeTotal}</span>
              </td>
            </tr>
            <tr>
              <td>Total expenses (planned)</td>
              <td className="right">
                {symbol}
                <span>{props.expensesTotal}</span>
              </td>
            </tr>
            <tr>
              <td>Total savings</td>
              <td className="right">
                {symbol}
                <span>{props.savingsTotal}</span>
              </td>
            </tr>
          </tbody>
        </table>
        <p className="total-summary">
          {symbol}
          {remainder}
          {remainder !== 0 && (
            <span className={remainder >= 0 ? "positive" : "negative"}>
              {remainder > 0 ? "Positve Net Total" : "Negative Net Total"}
            </span>
          )}
        </p>
      </div>

      <div className="carryover-section">
        <h3>Monthly Carry Over</h3>
        <table>
          <tbody>
            <tr>
              <td>本月基础预算 (Base Budget)</td>
              <td className="right">
                {symbol}
                <span>{baseBudget || 0}</span>
              </td>
            </tr>
            <tr>
              <td>
                上月结转 (Carry Over)
                {carryOverFromLastMonth < 0 ? " (超支)" : " (结余)"}
              </td>
              <td
                className={`right ${
                  carryOverFromLastMonth >= 0 ? "positive-text" : "negative-text"
                }`}
              >
                {carryOverFromLastMonth >= 0 ? "+" : ""}
                {symbol}
                <span>{carryOverFromLastMonth || 0}</span>
              </td>
            </tr>
            <tr className="highlight-row">
              <td>实际可用预算 (Available Budget)</td>
              <td className="right highlight-amount">
                {symbol}
                <span>{availableBudget || 0}</span>
              </td>
            </tr>
            <tr>
              <td>已用金额 (Spent)</td>
              <td className="right">
                {symbol}
                <span>{actualExpensesTotal || 0}</span>
              </td>
            </tr>
            <tr className="highlight-row">
              <td>
                本月剩余 (Remaining)
                {remaining < 0 ? " (已超支)" : ""}
              </td>
              <td
                className={`right highlight-amount ${
                  remaining >= 0 ? "positive-text" : "negative-text"
                }`}
              >
                {symbol}
                <span>{remaining || 0}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
