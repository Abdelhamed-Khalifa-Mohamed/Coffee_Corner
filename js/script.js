/* Coffee Corner - connected to the PHP/MySQL backend (api/products.php and api/order.php) */

// the drinks are loaded from the database (api/products.php) when the page starts
let DRINKS = [];

const SIZES = [
  { value: "Small", extra: 0 },
  { value: "Medium", extra: 0.5 },
  { value: "Large", extra: 1 }
];

const menuGrid = document.getElementById("menuGrid");
const drinkRows = document.getElementById("drinkRows");
const orderBadge = document.getElementById("orderBadge");
const form = document.getElementById("orderForm");
const nameInput = document.getElementById("customerName");
const ratingInput = document.getElementById("rating");
const formError = document.getElementById("formError");
const receiptBody = document.getElementById("receiptBody");

// turns a number into a price like $3.50
function money(n) {
  return "$" + Number(n).toFixed(2);
}

// returns an array of the drinks that the user checked
function getSelectedItems() {
  let items = [];

  for (let i = 0; i < DRINKS.length; i++) {
    const d = DRINKS[i];
    const check = document.getElementById("check-" + d.id);

    // skip drinks that are not checked
    if (check == null || check.checked == false) {
      continue;
    }

    const size = document.getElementById("size-" + d.id).value;

    let qty = parseInt(document.getElementById("qty-" + d.id).value, 10);
    if (isNaN(qty) || qty < 1) {
      qty = 1;
    }
    if (qty > 10) {
      qty = 10;
    }

    // find the extra price of the chosen size
    let extra = 0;
    for (let j = 0; j < SIZES.length; j++) {
      if (SIZES[j].value == size) {
        extra = SIZES[j].extra;
      }
    }

    items.push({
      id: d.id,
      name: d.name,
      size: size,
      qty: qty,
      subtotal: (d.price + extra) * qty
    });
  }

  return items;
}

// shows the drink cards (uses the filter buttons and the search box)
function renderMenu() {
  let filter = "all";
  const activeBtn = document.querySelector(".filter-btn.active");
  if (activeBtn != null) {
    filter = activeBtn.dataset.filter;
  }

  let q = document.getElementById("menuSearch").value.trim().toLowerCase();

  const list = [];
  for (let i = 0; i < DRINKS.length; i++) {
    const d = DRINKS[i];
    const text = (d.name + " " + d.desc + " " + d.tag).toLowerCase();

    const matchFilter = (filter == "all" || d.category == filter);
    const matchSearch = (q == "" || text.includes(q));

    if (matchFilter && matchSearch) {
      list.push(d);
    }
  }

  // show the "no results" message when the list is empty
  document.getElementById("emptyMenu").hidden = list.length > 0;

  let html = "";
  for (let k = 0; k < list.length; k++) {
    const drink = list[k];
    html += '<article class="menu-card reveal-card">';
    html += '  <div class="menu-card-image">';
    html += '    <img src="' + drink.image + '" alt="' + drink.name + '" loading="lazy">';
    html += '    <span>' + drink.tag + '</span>';
    html += '    <button class="heart-btn" data-fav="' + drink.id + '" aria-label="Favourite ' + drink.name + '">♡</button>';
    html += '  </div>';
    html += '  <div class="menu-card-body">';
    html += '    <div class="card-title-row"><h3>' + drink.name + '</h3><strong>' + money(drink.price) + '</strong></div>';
    html += '    <p>' + drink.desc + '</p>';
    html += '    <button class="card-add" data-add="' + drink.id + '">Add to order <span>+</span></button>';
    html += '  </div>';
    html += '</article>';
  }
  menuGrid.innerHTML = html;

  bindMenuButtons();
}

// builds one row for every drink in the order form
function buildDrinkRows() {
  let html = "";

  for (let i = 0; i < DRINKS.length; i++) {
    const d = DRINKS[i];

    let options = "";
    for (let j = 0; j < SIZES.length; j++) {
      const s = SIZES[j];
      let label = s.value;
      if (s.extra > 0) {
        label += " (+" + money(s.extra) + ")";
      }
      options += '<option value="' + s.value + '">' + label + '</option>';
    }

    html += '<div class="drink-row" id="row-' + d.id + '">';
    html += '  <label class="drink-check">';
    html += '    <input type="checkbox" id="check-' + d.id + '">';
    html += '    <span><strong>' + d.name + '</strong><small>' + money(d.price) + ' · ' + d.tag + '</small></span>';
    html += '  </label>';
    html += '  <div class="drink-opts">';
    html += '    <select id="size-' + d.id + '" aria-label="Size for ' + d.name + '">' + options + '</select>';
    html += '    <div class="qty-wrap">';
    html += '      <button type="button" class="qty-minus" data-qty="' + d.id + '">−</button>';
    html += '      <input type="number" id="qty-' + d.id + '" min="1" max="10" value="1" aria-label="Quantity for ' + d.name + '">';
    html += '      <button type="button" class="qty-plus" data-qty="' + d.id + '">+</button>';
    html += '    </div>';
    html += '    <span class="row-total" id="total-' + d.id + '"></span>';
    html += '  </div>';
    html += '</div>';
  }
  drinkRows.innerHTML = html;

  drinkRows.addEventListener("change", updateOrder);
  drinkRows.addEventListener("input", updateOrder);

  // the + and - buttons for quantity
  drinkRows.addEventListener("click", function (e) {
    let id = e.target.dataset.qty;
    if (!id) {
      return;
    }

    const input = document.getElementById("qty-" + id);
    let v = parseInt(input.value, 10);
    if (isNaN(v)) {
      v = 1;
    }

    if (e.target.classList.contains("qty-plus")) {
      input.value = Math.min(10, v + 1);
    } else {
      input.value = Math.max(1, v - 1);
    }
    updateOrder();
  });
}

// updates the badge, the row totals and the receipt
function updateOrder() {
  let items = getSelectedItems();

  let total = 0;
  let count = 0;
  for (let i = 0; i < items.length; i++) {
    total += items[i].subtotal;
    count += items[i].qty;
  }
  orderBadge.textContent = money(total) + " · " + count;

  for (let j = 0; j < DRINKS.length; j++) {
    const d = DRINKS[j];
    const selected = document.getElementById("check-" + d.id).checked;
    document.getElementById("row-" + d.id).classList.toggle("selected", selected);

    // find this drink inside the selected items
    let item = null;
    for (let k = 0; k < items.length; k++) {
      if (items[k].id == d.id) {
        item = items[k];
      }
    }

    if (item != null) {
      document.getElementById("total-" + d.id).textContent = money(item.subtotal);
    } else {
      document.getElementById("total-" + d.id).textContent = "";
    }
  }

  renderReceipt(items);
}

// shows the receipt on the side
function renderReceipt(items) {
  if (items == undefined) {
    items = getSelectedItems();
  }

  // nothing selected
  if (items.length == 0) {
    receiptBody.innerHTML = '<div class="receipt-empty"><span>＋</span><p>Your selected drinks will appear here.</p><small>Choose something delicious to get started.</small></div>';
    return;
  }

  let total = 0;
  let itemsHtml = "";
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    total += it.subtotal;
    itemsHtml += '<div class="receipt-item"><div><strong>' + it.name + '</strong><small>' + it.size + ' · ×' + it.qty + '</small></div><b>' + money(it.subtotal) + '</b></div>';
  }

  let html = "";
  html += '<div class="receipt-items">' + itemsHtml + '</div>';
  html += '<div class="receipt-line"><span>Subtotal</span><strong>' + money(total) + '</strong></div>';
  html += '<div class="receipt-line muted-line"><span>Pickup</span><span>Free</span></div>';
  html += '<div class="receipt-total"><span>Total</span><strong>' + money(total) + '</strong></div>';
  html += '<div class="pickup-note">✓ Ready for pickup in 10–15 minutes</div>';
  receiptBody.innerHTML = html;
}

// small message that appears for 2.6 seconds
function toast(title, text) {
  document.getElementById("toastTitle").textContent = title;
  document.getElementById("toastText").textContent = text;

  const t = document.getElementById("toast");
  t.classList.add("show");

  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(function () {
    t.classList.remove("show");
  }, 2600);
}

// when the user clicks "Add to order" on a card
function selectDrink(id) {
  const check = document.getElementById("check-" + id);
  if (check == null) {
    return;
  }

  check.checked = true;
  updateOrder();
  document.getElementById("order").scrollIntoView({ behavior: "smooth" });

  // find the drink name for the message
  let drinkName = "";
  for (let i = 0; i < DRINKS.length; i++) {
    if (DRINKS[i].id == id) {
      drinkName = DRINKS[i].name;
    }
  }
  toast("Added to order", drinkName + " is ready to customize.");

  // make the row flash for a moment
  setTimeout(function () {
    const row = document.getElementById("row-" + id);
    if (row != null) {
      row.classList.add("flash");
    }
    setTimeout(function () {
      const row2 = document.getElementById("row-" + id);
      if (row2 != null) {
        row2.classList.remove("flash");
      }
    }, 900);
  }, 450);
}

// connects the buttons inside the menu cards
function bindMenuButtons() {
  const addButtons = document.querySelectorAll("[data-add]");
  for (let i = 0; i < addButtons.length; i++) {
    addButtons[i].addEventListener("click", function () {
      selectDrink(this.dataset.add);
    });
  }

  const favButtons = document.querySelectorAll("[data-fav]");
  for (let j = 0; j < favButtons.length; j++) {
    favButtons[j].addEventListener("click", function () {
      this.classList.toggle("liked");

      if (this.classList.contains("liked")) {
        this.textContent = "♥";
        toast("Saved to favourites", "Your preference is remembered for this visit.");
      } else {
        this.textContent = "♡";
        toast("Removed", "Your preference is remembered for this visit.");
      }
    });
  }
}

// filter buttons (All / Coffee / Milk / Non-coffee)
const filterButtons = document.querySelectorAll(".filter-btn");
for (let i = 0; i < filterButtons.length; i++) {
  filterButtons[i].addEventListener("click", function () {
    for (let j = 0; j < filterButtons.length; j++) {
      filterButtons[j].classList.remove("active");
    }
    this.classList.add("active");
    renderMenu();
  });
}

document.getElementById("menuSearch").addEventListener("input", renderMenu);

document.querySelector("[data-quick-add]").addEventListener("click", function () {
  selectDrink("latte");
});

// when the user submits the order
form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const name = nameInput.value.trim();
  let items = getSelectedItems();

  formError.hidden = true;
  nameInput.classList.remove("invalid");

  if (name == "") {
    nameInput.classList.add("invalid");
    formError.textContent = "Please enter your name.";
    formError.hidden = false;
    nameInput.focus();
    return;
  }

  if (items.length == 0) {
    formError.textContent = "Please choose at least one drink.";
    formError.hidden = false;
    return;
  }

  let total = 0;
  let itemsHtml = "";
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    total += it.subtotal;
    itemsHtml += '<div class="receipt-item"><div><strong>' + it.name + '</strong><small>' + it.size + ' · ×' + it.qty + '</small></div><b>' + money(it.subtotal) + '</b></div>';
  }

  // send the order to the server (the server calculates the real prices)
  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.disabled = true;

  let result;
  try {
    const res = await fetch("api/order.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name,
        pickup_time: document.getElementById("pickupTime").value,
        note: document.getElementById("customerNote").value.trim(),
        payment: document.getElementById("payment").value,
        rating: parseInt(ratingInput.value, 10),
        items: items.map(function (i) {
          return { id: i.id, size: i.size, qty: i.qty };
        })
      })
    });
    result = await res.json();
  } catch (err) {
    console.error(err);
    result = { status: "error", message: "Connection problem, please try again." };
  }

  submitBtn.disabled = false;

  if (result.status !== "success") {
    formError.textContent = result.message || "Something went wrong, please try again.";
    formError.hidden = false;
    return;
  }

  const orderNo = result.order_no;

  const rating = parseInt(ratingInput.value, 10);
  const stars = "★".repeat(rating) + "☆".repeat(5 - rating);

  let html = "";
  html += '<div class="success-receipt">';
  html += '  <div class="success-icon">✓</div>';
  html += '  <span class="receipt-label">Order confirmed</span>';
  html += '  <h3>' + orderNo + '</h3>';
  html += '  <p>Thanks, <strong id="receiptName"></strong>! We\'re preparing your order.</p>';
  html += '  <div class="confirmed-time"><span>Pickup</span><strong>' + document.getElementById("pickupTime").value + '</strong></div>';
  html += '  <div class="receipt-items">' + itemsHtml + '</div>';
  html += '  <div class="receipt-total"><span>Total</span><strong>' + money(result.total) + '</strong></div>';
  html += '  <p class="receipt-rating">' + stars + ' <small>Your rating</small></p>';
  html += '  <button type="button" class="receipt-new" id="newOrderBtn">Start a new order</button>';
  html += '</div>';
  receiptBody.innerHTML = html;

  // textContent is safer than innerHTML for the user's name
  document.getElementById("receiptName").textContent = name;
  document.getElementById("newOrderBtn").addEventListener("click", clearOrder);

  // restart the "printed" animation
  document.getElementById("receipt").classList.remove("printed");
  void document.getElementById("receipt").offsetWidth;
  document.getElementById("receipt").classList.add("printed");

  toast("Order confirmed", orderNo + " is being prepared.");
  document.getElementById("receipt").scrollIntoView({ behavior: "smooth", block: "nearest" });
});

// resets the form and the receipt
function clearOrder() {
  form.reset();

  const rows = document.querySelectorAll(".drink-row");
  for (let i = 0; i < rows.length; i++) {
    rows[i].classList.remove("selected");
  }

  formError.hidden = true;
  nameInput.classList.remove("invalid");
  updateOrder();
}
document.getElementById("clearBtn").addEventListener("click", clearOrder);

// dark mode / light mode
function applyTheme(dark) {
  document.body.classList.toggle("dark-mode", dark);

  if (dark) {
    document.getElementById("themeToggle").textContent = "☀ Light";
  } else {
    document.getElementById("themeToggle").textContent = "☾ Dark";
  }

  try {
    if (dark) {
      localStorage.setItem("coffee-theme", "dark");
    } else {
      localStorage.setItem("coffee-theme", "light");
    }
  } catch (e) {
    // localStorage is not available, do nothing
  }
}

document.getElementById("themeToggle").addEventListener("click", function () {
  const isDark = document.body.classList.contains("dark-mode");
  applyTheme(!isDark);
});

// mobile menu button
document.getElementById("menuBtn").addEventListener("click", function () {
  const open = document.getElementById("navLinks").classList.toggle("open");
  document.getElementById("menuBtn").setAttribute("aria-expanded", open);
});
document.getElementById("navLinks").addEventListener("click", function () {
  document.getElementById("navLinks").classList.remove("open");
});

// show elements with the "reveal" class when they appear on the screen
const observer = new IntersectionObserver(function (entries) {
  for (let i = 0; i < entries.length; i++) {
    if (entries[i].isIntersecting) {
      entries[i].target.classList.add("visible");
      observer.unobserve(entries[i].target);
    }
  }
}, { threshold: 0.12 });

const revealElements = document.querySelectorAll(".reveal");
for (let r = 0; r < revealElements.length; r++) {
  observer.observe(revealElements[r]);
}

// header style + back to top button when scrolling
window.addEventListener("scroll", function () {
  document.querySelector(".site-header").classList.toggle("scrolled", window.scrollY > 12);
  document.getElementById("backTop").classList.toggle("show", window.scrollY > 600);
});
document.getElementById("backTop").addEventListener("click", function () {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// loads the drinks from the database, then starts the page
async function init() {
  menuGrid.innerHTML = "<p>Loading menu...</p>";

  try {
    const res = await fetch("api/products.php");
    if (!res.ok) {
      throw new Error("Server error " + res.status);
    }
    DRINKS = await res.json();
  } catch (err) {
    console.error(err);
    menuGrid.innerHTML = "<p>Sorry, we could not load the menu. Please refresh the page.</p>";
    return;
  }

  renderMenu();
  buildDrinkRows();
  updateOrder();
}
init();

try {
  const saved = localStorage.getItem("coffee-theme");
  applyTheme(saved == "dark");
} catch (e) {
  applyTheme(false);
}