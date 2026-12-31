// The frontend: it runs in the customer's browser.

const form = document.querySelector("form");
const answer = document.querySelector("#answer");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const customer = document.querySelector("#customer").value.trim();
  const response = await fetch(`/api/delivery?customer=${encodeURIComponent(customer)}`);
  const data = await response.json();
  answer.textContent = data.message;
});
