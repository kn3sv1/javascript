import { layout } from "./layout.js";

export function calculatorView(user) {
  const content = `
    <style>
      .calculator-form {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        gap: 10px;
      }
      .calculator-form input,
      .calculator-form select,
      .calculator-form button {
        padding: 8px;
      }
      #calculator-result {
        margin-top: 1rem;
        font-size: 20px;
        font-weight: bold;
      }
      #calculator-result.error {
        color: red;
      }
    </style>
    <script src="/js/calculator.js" defer></script>

    <h1>Calculator</h1>

    <form id="calculator-form" class="calculator-form">
      <label>
        First number<br />
        <input type="number" name="a" step="any" required />
      </label>
      <label>
        Operation<br />
        <select name="operation">
          <option value="add">+ add</option>
          <option value="subtract">− subtract</option>
          <option value="multiply">× multiply</option>
          <option value="divide">÷ divide</option>
        </select>
      </label>
      <label>
        Second number<br />
        <input type="number" name="b" step="any" required />
      </label>
      <button type="submit">Calculate</button>
    </form>
    <div id="calculator-result" role="status"></div>
  `;

  return layout({ title: "Calculator", content, user });
}
