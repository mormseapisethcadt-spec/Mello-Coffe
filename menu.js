// Source: ChatGPT-assisted example for Mello Coffee.
// The Home and Menu pages share the same product cards.
const favorites = document.getElementById("favorites");
const menu = document.getElementById("menu");
const notice = document.getElementById("notice");
let timer;

function showMessage(name) {
  document.getElementById("message").textContent = name + " added.";
  notice.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(function () {
    notice.hidden = true;
  }, 3000);
}

function showProduct(product, container) {
  const card = document.createElement("article");
  card.innerHTML = `
    <img src="images/${product.id}.jpg" alt="${product.name}">
    <h3>${product.name}</h3>
    <p>${product.description}</p>
    <div class="price">
      <strong>${money(product.price)}</strong>
      <button aria-label="Add ${product.name} to order">+ Add</button>
    </div>
  `;

  card.querySelector("button").addEventListener("click", function () {
    changeQuantity(product.id, 1);
    showMessage(product.name);
  });

  container.appendChild(card);
}

if (favorites) {
  // Add the two featured items at their normal menu prices.
  const coffee = products.find(product => product.id === "cappuccino");
  const pastry = products.find(product => product.id === "croissant");
  document.getElementById("pair-price").textContent = money(coffee.price + pastry.price);

  document.getElementById("add-pair").addEventListener("click", function () {
    changeQuantity(coffee.id, 1);
    changeQuantity(pastry.id, 1);
    showMessage("Cappuccino and croissant");
  });

  for (const product of products.slice(0, 3)) {
    showProduct(product, favorites);
  }
}

function displayMenu(category) {
  menu.innerHTML = "";
  for (const product of products) {
    if (category === "All" || product.category === category) {
      showProduct(product, menu);
    }
  }
}

if (menu) {
  displayMenu("All");
  const buttons = document.querySelectorAll(".filters button");

  for (const button of buttons) {
    button.addEventListener("click", function () {
      for (const otherButton of buttons) {
        otherButton.setAttribute("aria-pressed", "false");
      }
      button.setAttribute("aria-pressed", "true");
      displayMenu(button.textContent);
    });
  }
}
