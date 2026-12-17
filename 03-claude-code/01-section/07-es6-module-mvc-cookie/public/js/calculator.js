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

  // we disable this button to not allow user to press this button until we get answer from server
  // because the server might delay to answer us for 5 seconds for example. This is a popular
  // technique with HTML forms like in real life - you serve next customer only when you finish with the current. 
  button.disabled = true;

  console.log("OPERATION:",  a, operation, b );

  // try/catch we need here because maybe server is not available or wrong address to server.
  // we remember that try/catch we can use only with async/await. If you don't have async/await you
  // cannot use try/catch - you use method fetch and .catch callbacks. But modern way is to use async/await. 
  try {
    // /api/calculator/add?a=10&b=5
    // we build query. 
    const query = new URLSearchParams({ a, b });
    //const response = await fetch(`/api/calculator/${operation}?${query}`);
    // manual way.
    const response = await fetch(`/api/calculator/${operation}?a=${a}&b=${b}`);
    // method json on object response should return json object. It means that server should answer also json
    // otherwise this method json will throw exception and code will go to catch block.
    const data = await response.json();

    // 400 / 404 errors: the server sends { error: "..." }
    if (!response.ok) {
      showResult(data.error, true);
      return;
    }

    showResult(`${data.a} ${SIGNS[data.operation]} ${data.b} = ${data.result}`);
  } catch (error) {
    console.log("ERROR:", error);
    // Network error or server down
    showResult("Could not calculate.", true);
  } finally {
    // Runs on success and on error
    // finally means error or no error execute this block after catch.
    // we enable button so user can press again.
    button.disabled = false;
  }
}

function showResult(text, isError = false) {
  const resultBox = document.getElementById("calculator-result");
  resultBox.textContent = text;
  // Add the "error" class (red text) only for errors
  resultBox.classList.toggle("error", isError);
}
