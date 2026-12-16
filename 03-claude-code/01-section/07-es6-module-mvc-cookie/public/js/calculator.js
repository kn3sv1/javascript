// ===== Calculator page: calculate with AJAX =====

// Operation name in the API -> sign we show to the user
const SIGNS = { add: "+", subtract: "−", multiply: "×", divide: "÷" };

// Run when the HTML is fully parsed
window.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("calculator-form");
  form.addEventListener("submit", calculate);
});

async function calculate(event) {
  // Stop the browser from submitting the form the normal way (page reload)
  event.preventDefault();

  const form = event.target;
  const button = form.querySelector("button");

  // { a: "10", operation: "add", b: "5" }
  const { a, operation, b } = Object.fromEntries(new FormData(form));

  button.disabled = true;

  console.log("OPERATION:",  a, operation, b );

  try {
    // /api/calculator/add?a=10&b=5
    const query = new URLSearchParams({ a, b });
    const response = await fetch(`/api/calculator/${operation}?${query}`);
    const data = await response.json();

    // 400 / 404 errors: the server sends { error: "..." }
    if (!response.ok) {
      showResult(data.error, true);
      return;
    }

    showResult(`${data.a} ${SIGNS[data.operation]} ${data.b} = ${data.result}`);
  } catch (error) {
    // Network error or server down
    showResult("Could not calculate.", true);
  } finally {
    // Runs on success and on error
    button.disabled = false;
  }
}

function showResult(text, isError = false) {
  const resultBox = document.getElementById("calculator-result");
  resultBox.textContent = text;
  // Add the "error" class (red text) only for errors
  resultBox.classList.toggle("error", isError);
}
