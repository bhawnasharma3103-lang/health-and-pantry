// HEALTH & PANTRY - COMPLETE APPLICATION

const STORAGE_KEY = "health-pantry-pwa-v1";

const categories = [
  "Vegetables", "Fruits", "Dairy", "Grains",
  "Protein", "Spices", "Other"
];

const locations = ["Fridge", "Freezer", "Pantry"];

const nutrients = [
  ["iron", "Iron", "mg", 18],
  ["calcium", "Calcium", "mg", 1300],
  ["magnesium", "Magnesium", "mg", 420],
  ["zinc", "Zinc", "mg", 11],
  ["vitaminA", "Vitamin A", "mcg RAE", 900],
  ["vitaminC", "Vitamin C", "mg", 90],
  ["vitaminD", "Vitamin D", "mcg", 20],
  ["vitaminE", "Vitamin E", "mg", 15],
  ["vitaminK", "Vitamin K", "mcg", 120],
  ["b1", "Vitamin B1", "mg", 1.2],
  ["b2", "Vitamin B2", "mg", 1.3],
  ["b3", "Vitamin B3", "mg", 16],
  ["b6", "Vitamin B6", "mg", 1.7],
  ["folate", "Folate", "mcg DFE", 400],
  ["b12", "Vitamin B12", "mcg", 2.4],
  ["potassium", "Potassium", "mg", 4700]
];

const recipes = [
  {
    name: "Spinach Omelette",
    ingredients: ["egg", "spinach"],
    time: 12,
    steps: "Cook spinach, add whisked eggs, and cook until set."
  },
  {
    name: "Tomato Egg Sandwich",
    ingredients: ["egg", "tomato", "bread"],
    time: 15,
    steps: "Cook eggs and tomatoes, then assemble on bread."
  },
  {
    name: "Vegetable Fried Rice",
    ingredients: ["rice", "onion"],
    time: 20,
    steps: "Saute vegetables and toss with cooked rice."
  },
  {
    name: "Fruit Yogurt Bowl",
    ingredients: ["yogurt", "banana"],
    time: 5,
    steps: "Slice fruit and serve with yogurt."
  },
  {
    name: "Tomato Pasta",
    ingredients: ["pasta", "tomato"],
    time: 25,
    steps: "Boil pasta and toss with cooked tomatoes."
  }
];

const $ = selector => document.querySelector(selector);

const escapeHTML = value =>
  String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[character]));

const today = () => new Date().toLocaleDateString("en-CA");

const newId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2);

let state = { items: [], eaten: [] };
let currentTab = "home";
let storageFilter = "All";
let selectedDate = today();

try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

  if (
    saved &&
    Array.isArray(saved.items) &&
    Array.isArray(saved.eaten)
  ) {
    state = saved;
  }
} catch (error) {
  console.warn("Could not load saved pantry.");
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    alert("Storage is full. Try using smaller photos.");
    return false;
  }
}

function card(content) {
  return `<div class="card">${content}</div>`;
}

function options(values, selected) {
  return values.map(value =>
    `<option ${value === selected ? "selected" : ""}>
      ${escapeHTML(value)}
    </option>`
  ).join("");
}

function field(label, name, type = "text", value = "", extra = "") {
  return `
    <label for="${name}">${escapeHTML(label)}</label>
    <input
      id="${name}"
      name="${name}"
      type="${type}"
      value="${escapeHTML(value)}"
      ${extra}
    >
  `;
}

function navigate(tab) {
  currentTab = tab;

  document.querySelectorAll("#tabs button").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.tab === tab
    );
  });

  render();
  window.scrollTo(0, 0);
}

document.querySelectorAll("#tabs button").forEach(button => {
  button.addEventListener("click", () => {
    navigate(button.dataset.tab);
  });
});

function render() {
  const view = $("#view");

  // HOME
  if (currentTab === "home") {
    const expiring = state.items.filter(item =>
      item.expiry &&
      new Date(item.expiry + "T12:00:00").getTime() -
        Date.now() < 4 * 86400000
    );

    view.innerHTML = `
      <div class="card hero">
        <h2>Your kitchen at a glance</h2>
        <small>
          ${state.items.length} ingredients tracked ·
          ${expiring.length} expiring soon
        </small>
      </div>

      <h2>Storage overview</h2>

      <div class="grid">
        ${locations.map(location => card(`
          <h2>
            ${state.items.filter(
              item => item.location === location
            ).length}
          </h2>
          ${location}
        `)).join("")}
      </div>

      <h2>Use these soon</h2>

      ${expiring.map(item => card(`
        ${escapeHTML(item.name)} · ${escapeHTML(item.expiry)}
      `)).join("") || card("No upcoming expiry dates recorded.")}

      <button class="primary" id="addNow">
        + Add food
      </button>
    `;

    $("#addNow").onclick = () => navigate("add");
  }

  // PANTRY
  if (currentTab === "pantry") {
    const items = state.items.filter(item =>
      storageFilter === "All" ||
      item.location === storageFilter
    );

    view.innerHTML = `
      <h2>My ingredients</h2>

      <label>Storage location</label>

      <select id="storageFilter">
        ${options(["All", ...locations], storageFilter)}
      </select>

      ${items.map(item => card(`
        <div class="item">
          ${
            item.photo
              ? `<img src="${escapeHTML(item.photo)}"
                   alt="Food photo">`
              : `<span style="font-size:28px">🥗</span>`
          }

          <div class="info">
            <h3>${escapeHTML(item.name)}</h3>

            <p>
              ${escapeHTML(item.qty)}
              ${escapeHTML(item.unit)} ·
              ${escapeHTML(item.category)} ·
              ${escapeHTML(item.location)}
            </p>

            ${
              item.expiry
                ? `
