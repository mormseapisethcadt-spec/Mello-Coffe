// Source: ChatGPT-assisted example for Mello Coffee.
const items = document.getElementById("items");
const form = document.getElementById("pickup-form");
const error = document.getElementById("error");
let total = 0;

// Build one row per selected product.
function showItem(product, quantity) {
  const row = document.createElement("div");
  row.className = "item";
  row.innerHTML = `
    <img src="images/${product.id}.jpg" alt="${product.name}">
    <div>
      <strong>${product.name}</strong>
      <div class="quantity">
        <button class="minus" aria-label="Remove one ${product.name}">−</button>
        <span>${quantity}</span>
        <button class="plus" aria-label="Add one ${product.name}">+</button>
      </div>
    </div>
    <strong>${money(product.price * quantity)}</strong>
  `;

  row.querySelector(".minus").addEventListener("click", function () {
    changeQuantity(product.id, -1);
    displayOrder();
  });

  row.querySelector(".plus").addEventListener("click", function () {
    changeQuantity(product.id, 1);
    displayOrder();
  });

  items.appendChild(row);
}

// Recalculate from zero whenever a quantity changes.
function displayOrder() {
  items.innerHTML = "";
  total = 0;
  for (const product of products) {
    const quantity = cart[product.id];
    if (quantity > 0) {
      showItem(product, quantity);
      total += product.price * quantity;
    }
  }

  if (total === 0) {
    items.textContent = "Your order is empty. Choose something from the menu.";
  }
  document.getElementById("total").textContent = money(total);
  form.querySelector("button").disabled = total === 0;
  error.textContent = "";
}

form.addEventListener("input", function () {
  error.textContent = "";
});

const dayInput = document.getElementById("day");
const dayError = document.getElementById("day-error");

// Date inputs use YYYY-MM-DD. Use the local date, including around midnight.
function dateValue(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

// Round up to a whole minute and allow 15 minutes for preparation.
function firstPickup(now) {
  const next = new Date(now);
  next.setMinutes(now.getMinutes() + 15, 0, 0);
  if (now.getSeconds() > 0 || now.getMilliseconds() > 0) {
    next.setMinutes(next.getMinutes() + 1);
  }

  return next;
}

function checkDate() {
  const now = new Date();
  const today = dateValue(now);
  dayInput.min = dateValue(firstPickup(now));
  const full = dayInput.min > today;
  dayError.textContent = "";

  if (!dayInput.value || dayInput.value.length !== 10) {
    dayError.textContent = "Enter a valid pickup date.";
  } else if (dayInput.value < today) {
    dayError.textContent = "That date is in the past. " +
      (full ? "Choose tomorrow or later." : "Choose today or later.");
  } else if (full && dayInput.value === today) {
    dayError.textContent = "Allow 15 minutes for preparation. Choose tomorrow or later.";
  }
  dayInput.setAttribute("aria-invalid", String(dayError.textContent !== ""));
  return dayError.textContent === "";
}

const hour = document.getElementById("hour");
const minute = document.getElementById("minute");

// Keep the placeholder and add only choices that are still available.
function fillChoices(select, first = 1, last = 0) {
  const previous = select.value;
  select.options.length = 1;
  for (let i = first; i <= last; i++) {
    const digits = String(i).padStart(2, "0");
    select.add(new Option(digits, digits));
  }

  if (previous && Number(previous) >= first && Number(previous) <= last) {
    select.value = previous;
  }
  select.disabled = first > last;
}

function updateTimes() {
  const earliest = firstPickup(new Date());
  dayInput.min = dateValue(earliest);

  if (dayInput.value.length !== 10 || dayInput.value < dayInput.min) {
    fillChoices(hour);
    fillChoices(minute);
    return;
  }

  // On the first available date, hide times that are too soon.
  const firstDay = dayInput.value === dayInput.min;
  const firstHour = firstDay ? earliest.getHours() : 0;
  fillChoices(hour, firstHour, 23);

  if (!hour.value) {
    fillChoices(minute);
    return;
  }

  let firstMinute = 0;
  if (firstDay && Number(hour.value) === firstHour) {
    firstMinute = earliest.getMinutes();
  }
  fillChoices(minute, firstMinute, 59);
}

dayInput.addEventListener("change", function () {
  checkDate();
  updateTimes();
});
dayInput.addEventListener("focus", updateTimes);
hour.addEventListener("change", updateTimes);

// Refresh the lists if the customer leaves this page open for a while.
hour.addEventListener("focus", updateTimes);
minute.addEventListener("focus", updateTimes);

form.addEventListener("submit", function (event) {
  event.preventDefault();
  const name = document.getElementById("customer").value.trim();
  const day = dayInput.value;

  if (total === 0) {
    error.textContent = "Add something from the menu first.";
    return;
  }
  if (!name) {
    error.textContent = "Please enter a pickup name.";
    return;
  }
  if (!checkDate()) {
    updateTimes();
    dayInput.focus();
    return;
  }
  if (!hour.value || !minute.value) {
    error.textContent = "Choose the hour and minute.";
    return;
  }

  const time = hour.value + ":" + minute.value;
  const pickup = new Date(day + "T" + time);
  const earliest = firstPickup(new Date());
  if (pickup < earliest) {
    updateTimes();
    const firstTime = earliest.toTimeString().slice(0, 5);
    error.textContent = "Allow 15 minutes for preparation. Choose " + firstTime + " or later.";
    return;
  }

  const order = createOrder(name, pickup, time);
  showReceipt(order, false);

  // The receipt now has its own copy of the items.
  cart = {};
  localStorage.removeItem("melloCart");
  updateCount();
  form.reset();
});

// Copy prices so a saved receipt stays the same if the menu changes.
function createOrder(name, pickup, time) {
  const number = Number(localStorage.getItem("melloNumber")) + 1;
  localStorage.setItem("melloNumber", number);

  const order = {
    number: "#M" + String(number).padStart(3, "0"),
    name: name,
    date: pickup.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }),
    time: time,
    lines: [],
    total: money(total)
  };

  for (const product of products) {
    const quantity = cart[product.id];
    if (quantity > 0) {
      order.lines.push({
        name: product.name,
        quantity: quantity,
        amount: money(product.price * quantity)
      });
    }
  }
  return order;
}

const saveButton = document.getElementById("save");
const statusText = document.getElementById("save-status");
let currentOrder;

function showReceipt(order, saved) {
  currentOrder = order;
  document.getElementById("checkout").hidden = true;
  document.getElementById("receipt").hidden = false;
  document.getElementById("confirmed").textContent = saved ? "Saved order" : "Order confirmed";
  document.getElementById("order-number").textContent = order.number;
  document.getElementById("receipt-name").textContent = order.name;
  document.getElementById("receipt-date").textContent = order.date;
  document.getElementById("receipt-time").textContent = order.time;
  document.getElementById("receipt-total").textContent = order.total;

  const summary = document.getElementById("summary");
  summary.innerHTML = "";
  for (const line of order.lines) {
    const row = summary.insertRow();
    row.insertCell().textContent = line.name;
    row.insertCell().textContent = line.quantity;
    row.insertCell().textContent = line.amount;
  }
  saveButton.hidden = saved;
  saveButton.disabled = false;
  saveButton.textContent = "Save order";
  statusText.textContent = saved ? "" : "Save this receipt and pickup name in this browser.";
  document.getElementById("confirmed").focus();
  window.scrollTo(0, 0);
}

// An order is saved only when the customer clicks Save order.
function readOrders() {
  const orders = JSON.parse(localStorage.getItem("melloOrders")) || [];

  // Older receipts used a 12-hour clock. Keep those receipts readable.
  for (const order of orders) {
    const [clock, period] = order.time.split(" ");
    if (period) {
      const [h, m] = clock.split(":");
      let hour24 = Number(h) % 12;
      if (period === "PM") hour24 += 12;
      order.time = String(hour24).padStart(2, "0") + ":" + m;
    }
  }
  return orders;
}

saveButton.addEventListener("click", function () {
  const orders = readOrders();
  orders.unshift(currentOrder);

  try {
    localStorage.setItem("melloOrders", JSON.stringify(orders));
    saveButton.disabled = true;
    saveButton.textContent = "Saved ✓";
    statusText.textContent = "Saved in My order under Saved orders.";
  } catch {
    statusText.textContent = "Could not save this order. Check your browser storage.";
  }
});

function displaySavedOrders() {
  const orders = readOrders();
  const list = document.getElementById("saved-list");
  list.innerHTML = "";
  document.getElementById("saved-orders").hidden = orders.length === 0;

  for (const order of orders) {
    const row = document.createElement("div");
    row.className = "saved-row";
    const info = document.createElement("span");
    info.textContent = [order.number, order.date, order.time, order.total].join(" · ");

    const view = document.createElement("button");
    view.textContent = "View";
    view.setAttribute("aria-label", "View order " + order.number);
    view.addEventListener("click", function () {
      showReceipt(order, true);
    });

    row.append(info, view);
    list.appendChild(row);
  }
}

window.addEventListener("pageshow", function () {
  document.getElementById("checkout").hidden = false;
  document.getElementById("receipt").hidden = true;
  if (!dayInput.value) {
    dayInput.value = dateValue(firstPickup(new Date()));
  }
  updateTimes();
  displayOrder();
  displaySavedOrders();
});

// cart.js refreshes the cart first. Update the visible items and total too.
window.addEventListener("storage", function (event) {
  if (event.key === "melloCart" || event.key === null) {
    displayOrder();
  }
  if (event.key === "melloOrders" || event.key === null) {
    displaySavedOrders();
  }
});
