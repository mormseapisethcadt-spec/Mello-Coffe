// Source: ChatGPT-assisted example for Mello Coffee.
// All pages use this file. The first three items also appear on Home.
const products = [
  {
    id: "latte", name: "Iced Latte", price: 2.50, category: "Coffee",
    description: "Espresso and cold milk over ice."
  },
  {
    id: "matcha", name: "Matcha Latte", price: 3.00, category: "Tea",
    description: "Green tea whisked with warm milk."
  },
  {
    id: "croissant", name: "Butter Croissant", price: 1.75, category: "Bakery",
    description: "Flaky layers with a soft, buttery center."
  },
  {
    id: "americano", name: "Iced Americano", price: 2.00, category: "Coffee",
    description: "Espresso, cold water and plenty of ice."
  },
  {
    id: "cappuccino", name: "Cappuccino", price: 2.25, category: "Coffee",
    description: "Hot espresso with a thick layer of milk foam."
  },
  {
    id: "cookie", name: "Chocolate Chip Cookie", price: 1.25, category: "Bakery",
    description: "A soft cookie with chunks of chocolate."
  }
];

// The cart stores quantities by product ID. Example: { latte: 2, cookie: 1 }
function readCart() {
  return JSON.parse(localStorage.getItem("melloCart")) || {};
}

let cart = readCart();

function money(amount) {
  return "$" + amount.toFixed(2);
}

function updateCount() {
  let count = 0;
  for (const product of products) {
    count += cart[product.id] || 0;
  }
  document.getElementById("count").textContent = count;
}

// Use 1 to add an item and -1 to take one away.
function changeQuantity(id, amount) {
  // Another tab may have changed the cart since this page opened.
  cart = readCart();
  const oldQuantity = cart[id] || 0;
  cart[id] = oldQuantity + amount;

  if (cart[id] <= 0) {
    delete cart[id];
  }

  localStorage.setItem("melloCart", JSON.stringify(cart));
  updateCount();
}

updateCount();

function refreshCart() {
  cart = readCart();
  updateCount();
}

// Refresh the count when returning to the page or shopping in two tabs.
window.addEventListener("pageshow", refreshCart);
window.addEventListener("storage", function (event) {
  if (event.key === "melloCart" || event.key === null) {
    refreshCart();
  }
});
