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
                ? `<p>Expires ${escapeHTML(item.expiry)}</p>`
                : ""
            }

            <button class="soft" data-eat="${item.id}">
              Log eaten
            </button>
          </div>

          <button class="danger" data-delete="${item.id}">
            Remove
          </button>
        </div>
      `)).join("") || card("No ingredients yet. Tap Add.")}
    `;

    $("#storageFilter").onchange = event => {
      storageFilter = event.target.value;
      render();
    };

    view.querySelectorAll("[data-eat]").forEach(button => {
      button.onclick = () => {
        const item = state.items.find(
          x => x.id === button.dataset.eat
        );

        if (!item) return;

        const values = {};

        nutrients.forEach(([key]) => {
          values[key] = Number(item[key]) || 0;
        });

        state.eaten.unshift({
          id: newId(),
          name: item.name,
          date: today(),
          n: values
        });

        save();
        alert(item.name + " logged as eaten.");
      };
    });

    view.querySelectorAll("[data-delete]").forEach(button => {
      button.onclick = () => {
        if (!confirm("Remove this ingredient?")) return;

        state.items = state.items.filter(
          item => item.id !== button.dataset.delete
        );

        save();
        render();
      };
    });
  }

  // ADD INGREDIENT
  if (currentTab === "add") {
    view.innerHTML = `
      <h2>Add an ingredient</h2>

      <form id="foodForm">
        ${field(
          "Food name", "name", "text", "",
          'required maxlength="80"'
        )}

        <div class="row">
          <div>
            ${field(
              "Quantity", "qty", "number", "100",
              'min="0.01" step="any" required'
            )}
          </div>

          <div>
            ${field("Unit", "unit", "text", "g", "required")}
          </div>
        </div>

        <label>Category</label>
        <select name="category">
          ${options(categories, "Other")}
        </select>

        <label>Storage</label>
        <select name="location">
          ${options(locations, "Pantry")}
        </select>

        ${field("Expiry date", "expiry", "date")}

        <h2>Nutrition per entered quantity</h2>

        <p class="muted smalltext">
          Leave unknown values empty.
          Verify information from a reliable source.
        </p>

        <div class="grid">
          ${[
            ["calories", "Calories", "kcal"],
            ["protein", "Protein", "g"],
            ["carbs", "Carbohydrates", "g"],
            ["fat", "Fat", "g"],
            ["fiber", "Fiber", "g"],
            ...nutrients
          ].map(([key, label, unit]) => `
            <div>
              ${field(
                label + " (" + unit + ")",
                key,
                "number",
                "",
                'min="0" step="any"'
              )}
            </div>
          `).join("")}
        </div>

        <p>
          <button type="button" class="soft" id="lookup">
            Find nutrients automatically
          </button>
        </p>

        <div id="lookupStatus" class="muted smalltext">
          Searches Open Food Facts for packaged foods.
        </div>

        <label>Attach photo</label>
        <input
          type="file"
          id="photo"
          accept="image/*"
          capture="environment"
        >

        <p>
          <button class="primary" type="submit">
            Save ingredient
          </button>
        </p>
      </form>

      <h2>Import a shopping list</h2>

      <label>Photo of handwritten or printed list</label>

      <input
        id="scanFile"
        type="file"
        accept="image/*"
        capture="environment"
      >

      <p>
        <button class="soft" id="scan">
          Recognize text from image
        </button>
      </p>

      <p id="scanStatus" class="muted smalltext">
        Works best with printed text or neat block letters.
      </p>

      <textarea
        id="notes"
        placeholder="Milk, Eggs, Spinach"
      ></textarea>

      <p>
        <button class="soft" id="import">
          Import list
        </button>
      </p>
    `;

    $("#foodForm").onsubmit = addFood;
    $("#lookup").onclick = lookupNutrition;
    $("#scan").onclick = scanNote;
    $("#import").onclick = importList;
  }

  // RECIPES
  if (currentTab === "recipes") {
    const sorted = recipes.map(recipe => ({
      recipe,
      missing: recipe.ingredients.filter(ingredient =>
        !state.items.some(item =>
          item.name.toLowerCase().includes(ingredient)
        )
      )
    })).sort((a, b) =>
      a.missing.length - b.missing.length
    );

    view.innerHTML = `
      <h2>Cook with what you have</h2>

      ${sorted.map(({ recipe, missing }) => card(`
        <h3>${escapeHTML(recipe.name)}</h3>

        <p class="muted smalltext">
          ${recipe.time} minutes ·
          ${missing.length} essential ingredients missing
        </p>

        <p>
          Needs: ${recipe.ingredients.join(", ")}
        </p>

        ${
          missing.length
            ? `<p>Missing: ${missing.join(", ")}</p>`
            : ""
        }

        <p>${escapeHTML(recipe.steps)}</p>
      `)).join("")}

      <div class="card">
        <h2>AI Recipe Creator</h2>

        <p class="muted smalltext">
          Generate a new recipe using your pantry ingredients.
          Your private PIN is not saved.
        </p>

        <label>Private access PIN</label>

        <input
          id="aiPin"
          type="password"
          autocomplete="off"
          placeholder="Enter your ACCESS_PIN"
        >

        <label>AI Worker URL</label>

        <input
          id="aiEndpoint"
          type="url"
          value="https://health-pantry-ai.bhawnasharma3103.workers.dev"
        >

        <p>
          <button class="primary" id="generate">
            Generate a new recipe
          </button>
        </p>

        <div
          id="aiResult"
          style="white-space:pre-wrap"
          aria-live="polite"
        ></div>
      </div>
    `;

    $("#generate").onclick = generateAI;
  }

  // NUTRITION
  if (currentTab === "nutrition") {
    const logs = state.eaten.filter(
      entry => entry.date === selectedDate
    );

    view.innerHTML = `
      <h2>Daily micronutrients</h2>

      <p class="notice smalltext">
        General US nutrition-label Daily Values.
        These are not personalized medical requirements.
        Missing nutrient data may underestimate intake.
      </p>

      ${field("Date", "date", "date", selectedDate)}

      ${nutrients.map(([key, label, unit, target]) => {
        const total = logs.reduce(
          (sum, entry) =>
            sum + (Number(entry.n[key]) || 0),
          0
        );

        const percentage = Math.round(
          total / target * 100
        );

        return card(`
          <strong>${label}</strong>

          <p class="muted smalltext">
            ${Number(total.toFixed(2))} ${unit}
            / ${target} ${unit}
            · ${percentage}% DV
          </p>

          <div class="bar">
            <div
              class="fill"
              style="width:${Math.min(100, percentage)}%"
            ></div>
          </div>
        `);
      }).join("")}

      <h2>Food logged (${logs.length})</h2>

      ${logs.map(entry => card(`
        ${escapeHTML(entry.name)}

        <button
          class="danger"
          data-undo="${entry.id}"
        >
          Undo
        </button>
      `)).join("") || card("No food logged for this date.")}
    `;

    $("#date").onchange = event => {
      selectedDate = event.target.value;
      render();
    };

    view.querySelectorAll("[data-undo]").forEach(button => {
      button.onclick = () => {
        state.eaten = state.eaten.filter(
          entry => entry.id !== button.dataset.undo
        );

        save();
        render();
      };
    });
  }
}

// SAVE INGREDIENT
async function addFood(event) {
  event.preventDefault();

  const form = new FormData(event.target);
  const name = String(form.get("name") || "").trim();
  const qty = Number(form.get("qty"));

  if (!name || !Number.isFinite(qty) || qty <= 0) {
    alert("Enter a valid food name and quantity.");
    return;
  }

  const item = {
    id: newId(),
    name,
    qty,
    unit: String(form.get("unit") || "g"),
    category: form.get("category"),
    location: form.get("location"),
    expiry: form.get("expiry") || "",
    photo: ""
  };

  const fields = [
    "calories", "protein", "carbs", "fat", "fiber",
    ...nutrients.map(nutrient => nutrient[0])
  ];

  fields.forEach(key => {
    const value = form.get(key);

    item[key] = value === ""
      ? ""
      : Math.max(0, Number(value) || 0);
  });

  const photo = $("#photo").files[0];

  if (photo) {
    if (photo.size > 2500000) {
      alert("Please use a photo smaller than 2.5 MB.");
      return;
    }

    item.photo = await new Promise(resolve => {
      const reader = new FileReader();

      reader.onload = () => resolve(reader.result);
      reader.onerror = () => resolve("");

      reader.readAsDataURL(photo);
    });
  }

  state.items.unshift(item);

  if (!save()) {
    state.items.shift();
    return;
  }

  navigate("pantry");
}

// IMPORT WRITTEN LIST
function importList() {
  const names = $("#notes").value
    .split(/[,;\n]/)
    .map(value =>
      value.replace(/^\s*[-*\d.]+\s*/, "").trim()
    )
    .filter(Boolean)
    .slice(0, 100);

  if (!names.length) {
    alert("Enter ingredients first.");
    return;
  }

  names.forEach(name => {
    state.items.unshift({
      id: newId(),
      name,
      qty: 1,
      unit: "item",
      category: "Other",
      location: "Pantry",
      expiry: ""
    });
  });

  save();
  navigate("pantry");
}

// HANDWRITING / IMAGE OCR
async function scanNote() {
  const file = $("#scanFile").files[0];
  const status = $("#scanStatus");

  if (!file) {
    alert("Select a photo first.");
    return;
  }

  status.textContent = "Loading recognition software...";

  try {
    if (!window.Tesseract) {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");

        script.src =
          "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";

        script.onload = resolve;
        script.onerror = reject;

        document.head.append(script);
      });
    }

    status.textContent = "Recognizing text...";

    const worker = await Tesseract.createWorker("eng");
    const result = await worker.recognize(file);

    await worker.terminate();

    $("#notes").value = result.data.text.trim();

    status.textContent =
      "Review and correct the text, then tap Import list.";

  } catch (error) {
    status.textContent =
      "Recognition failed. Check your internet connection.";
  }
}

// AUTOMATIC NUTRIENT LOOKUP
async function lookupNutrition() {
  const name = $("#name").value.trim();
  const status = $("#lookupStatus");

  if (!name) {
    alert("Enter a food name first.");
    return;
  }

  status.textContent = "Searching food database...";

  try {
    const url =
      "https://world.openfoodfacts.org/cgi/search.pl" +
      "?search_terms=" + encodeURIComponent(name) +
      "&search_simple=1" +
      "&action=process" +
      "&json=1" +
      "&page_size=5" +
      "&fields=product_name,brands,nutriments";

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Search unavailable");
    }

    const result = await response.json();

    const products = (result.products || []).filter(
      product => product.product_name && product.nutriments
    );

    if (!products.length) {
      status.textContent = "No matching packaged product found.";
      return;
    }

    status.replaceChildren();

    const select = document.createElement("select");

    products.forEach((product, index) => {
      const option = document.createElement("option");

      option.value = index;
      option.textContent =
        product.product_name +
        (product.brands ? " · " + product.brands : "");

      select.append(option);
    });

    status.append(select);

    const button = document.createElement("button");

    button.type = "button";
    button.className = "soft";
    button.textContent = "Use selected product values";

    button.onclick = () => {
      const values =
        products[Number(select.value)].nutriments;

      const mapping = {
        calories: "energy-kcal",
        protein: "proteins",
        carbs: "carbohydrates",
        fat: "fat",
        fiber: "fiber",
        iron: "iron",
        calcium: "calcium",
        magnesium: "magnesium",
        zinc: "zinc",
        vitaminA: "vitamin-a",
        vitaminC: "vitamin-c",
        vitaminD: "vitamin-d",
        vitaminE: "vitamin-e",
        vitaminK: "vitamin-k",
        b1: "vitamin-b1",
        b2: "vitamin-b2",
        b3: "vitamin-pp",
        b6: "vitamin-b6",
        folate: "vitamin-b9",
        b12: "vitamin-b12",
        potassium: "potassium"
      };

      let count = 0;

      for (const [key, source] of Object.entries(mapping)) {
        let value = values[source + "_100g"];

        if (
          typeof value !== "number" ||
          !Number.isFinite(value)
        ) continue;

        const milligrams = [
          "iron", "calcium", "magnesium", "zinc",
          "potassium", "vitaminC", "vitaminE",
          "b1", "b2", "b3", "b6"
        ];

        const micrograms = [
          "vitaminA", "vitaminD", "vitaminK",
          "folate", "b12"
        ];

        if (milligrams.includes(key)) value *= 1000;
        if (micrograms.includes(key)) value *= 1000000;

        const input = document.getElementById(key);

        if (input) {
          input.value = Number(value.toFixed(4));
          count++;
        }
      }

      $("#qty").value = 100;
      $("#unit").value = "g";

      alert(
        count +
        " nutrient values filled per 100 g. " +
        "Verify product match, units and values before saving."
      );
    };

    status.append(button);

  } catch (error) {
    status.textContent =
      "Online lookup unavailable. Enter nutrition manually.";
  }
}

// GEMINI AI RECIPE GENERATION
async function generateAI() {
  const resultBox = $("#aiResult");

  const endpoint = $("#aiEndpoint").value.trim();
  const pin = $("#aiPin").value;

  const ingredients = state.items
    .map(item => item.name)
    .slice(0, 40);

  if (!pin) {
    resultBox.textContent = "Please enter your private PIN.";
    return;
  }

  if (!endpoint.startsWith("https://")) {
    resultBox.textContent =
      "Please enter a valid HTTPS Worker URL.";
    return;
  }

  if (!ingredients.length) {
    resultBox.textContent =
      "Please add ingredients to your pantry first.";
    return;
  }

  resultBox.textContent = "Generating your recipe...";

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Access-Pin": pin
      },
      body: JSON.stringify({ ingredients })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "AI request failed");
    }

    resultBox.textContent =
      result.recipe || "No recipe was returned.";

  } catch (error) {
    resultBox.textContent =
      "Unable to generate recipe: " + error.message;
  }
}

// REGISTER OFFLINE SERVICE WORKER
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .catch(error => console.warn(error));
  });
}

// START APPLICATION
render();
// HEALTH & PANTRY - ITEM MANAGEMENT UPDATE

const previousRender = render;

const pantryUnits = [
  "g", "kg", "mg",
  "ml", "L",
  "pcs", "dozen",
  "cup", "tbsp", "tsp",
  "packet", "bottle", "box"
];

const ingredientCategories = {
  Vegetables: [
    "spinach", "palak", "potato", "aloo",
    "tomato", "tamatar", "onion", "pyaz",
    "carrot", "gajar", "cauliflower", "gobi",
    "cabbage", "patta gobi", "bhindi",
    "okra", "capsicum", "shimla mirch",
    "cucumber", "kheera", "methi"
  ],
  Fruits: [
    "apple", "seb", "banana", "kela",
    "orange", "santra", "mango", "aam",
    "grapes", "angoor", "papaya", "papita",
    "guava", "amrood"
  ],
  Dairy: [
    "milk", "doodh", "paneer", "cheese",
    "curd", "dahi", "yogurt", "butter",
    "makhan", "ghee"
  ],
  Grains: [
    "rice", "chawal", "atta", "flour",
    "bread", "roti", "oats", "pasta",
    "poha", "suji", "rava", "dal",
    "daal", "lentils", "rajma", "chana"
  ],
  Protein: [
    "egg", "anda", "eggs", "chicken",
    "fish", "machli", "meat", "tofu",
    "soy", "soya"
  ],
  Spices: [
    "haldi", "turmeric", "jeera",
    "cumin", "dhania", "coriander",
    "mirch", "chilli", "pepper",
    "namak", "salt", "garam masala"
  ]
};

function detectCategory(name) {
  const text = String(name).toLowerCase().trim();

  for (const [category, names] of
    Object.entries(ingredientCategories)) {

    if (names.some(ingredient =>
      text.includes(ingredient)
    )) {
      return category;
    }
  }

  return "Other";
}

function editPantryItem(id) {
  const item = state.items.find(x => x.id === id);

  if (!item) return;

  const name = prompt("Ingredient name", item.name);

  if (name === null || !name.trim()) return;

  const quantity = prompt(
    "Quantity",
    String(item.qty ?? 1)
  );

  if (quantity === null) return;

  const number = Number(quantity);

  if (!Number.isFinite(number) || number <= 0) {
    alert("Please enter a valid positive quantity.");
    return;
  }

  const unit = prompt(
    "Unit: g, kg, ml, L, pcs, dozen, cup, packet",
    item.unit || "pcs"
  );

  if (unit === null) return;

  if (!unit.trim()) {
    alert("Please enter a unit.");
    return;
  }

  const location = prompt(
    "Storage: Fridge, Freezer or Pantry",
    item.location || "Pantry"
  );

  if (location === null) return;

  const matchedLocation = locations.find(
    x => x.toLowerCase() === location.trim().toLowerCase()
  );

  if (!matchedLocation) {
    alert("Choose Fridge, Freezer or Pantry.");
    return;
  }

  item.name = name.trim();
  item.qty = number;
  item.unit = unit.trim();
  item.location = matchedLocation;
  item.category = detectCategory(item.name);

  save();
  render();

  alert("Ingredient updated successfully.");
}

render = function () {
  previousRender();

  if (currentTab === "pantry") {
    document.querySelectorAll("[data-eat]").forEach(button => {
      const id = button.dataset.eat;

      button.textContent = "Log as eaten";

      const editButton = document.createElement("button");

      editButton.className = "soft";
      editButton.textContent = "Edit item";
      editButton.style.marginLeft = "8px";

      editButton.onclick = () => editPantryItem(id);

      button.parentElement.appendChild(editButton);
    });
  }

  if (currentTab === "add") {
    const unitInput = document.getElementById("unit");

    if (unitInput && unitInput.tagName === "INPUT") {
      const select = document.createElement("select");

      select.id = "unit";
      select.name = "unit";

      pantryUnits.forEach(unit => {
        const option = document.createElement("option");

        option.value = unit;
        option.textContent = unit;

        select.appendChild(option);
      });

      select.value = "g";
      unitInput.replaceWith(select);
    }
  }
};

render();
// HEALTH & PANTRY - SMART INVENTORY UPDATE

const renderBeforeInventoryUpdate = render;

// Initialize purchase batches for existing ingredients.
function getBatches(item) {
  if (!Array.isArray(item.batches)) {
    item.batches = [{
      id: newId(),
      quantity: Number(item.qty) || 0,
      expiry: item.expiry || ""
    }];
  }

  return item.batches;
}

function updateTotalQuantity(item) {
  item.qty = Number(
    getBatches(item)
      .reduce((total, batch) =>
        total + Number(batch.quantity || 0), 0
      )
      .toFixed(3)
  );

  const dated = item.batches
    .filter(batch =>
      Number(batch.quantity) > 0 && batch.expiry
    )
    .sort((a, b) => a.expiry.localeCompare(b.expiry));

  item.expiry = dated.length ? dated[0].expiry : "";
}

// Preserve nutrient information per unit of food.
function getNutrientBasis(item) {
  if (!item.nutrientBasis) {
    item.nutrientBasis = {
      quantity: Number(item.qty) || 1,
      values: {}
    };

    nutrients.forEach(([key]) => {
      item.nutrientBasis.values[key] =
        Number(item[key]) || 0;
    });
  }

  return item.nutrientBasis;
}

// Consume part of an ingredient.
function consumeIngredient(id) {
  const item = state.items.find(x => x.id === id);

  if (!item) return;

  const available = Number(item.qty) || 0;

  if (available <= 0) {
    alert("This ingredient is out of stock.");
    return;
  }

  const answer = prompt(
    `How much ${item.name} did you consume?\n` +
    `Available: ${available} ${item.unit}`,
    "1"
  );

  if (answer === null) return;

  const consumed = Number(answer);

  if (
    !Number.isFinite(consumed) ||
    consumed <= 0 ||
    consumed > available
  ) {
    alert(
      `Enter a quantity between 0 and ${available}.`
    );
    return;
  }

  const basis = getNutrientBasis(item);
  const consumedNutrients = {};

  nutrients.forEach(([key]) => {
    const originalAmount =
      Number(basis.values[key]) || 0;

    consumedNutrients[key] =
      Number((
        originalAmount *
        consumed /
        basis.quantity
      ).toFixed(4));
  });

  // Deduct oldest batches first.
  const batches = getBatches(item);

  batches.sort((a, b) => {
    const dateA = a.expiry || "9999-12-31";
    const dateB = b.expiry || "9999-12-31";

    return dateA.localeCompare(dateB);
  });

  let remaining = consumed;

  for (const batch of batches) {
    if (remaining <= 0) break;

    const deduction = Math.min(
      Number(batch.quantity),
      remaining
    );

    batch.quantity = Number(
      (Number(batch.quantity) - deduction).toFixed(3)
    );

    remaining = Number(
      (remaining - deduction).toFixed(3)
    );
  }

  item.batches = batches.filter(
    batch => Number(batch.quantity) > 0
  );

  updateTotalQuantity(item);

  // Record actual consumption for nutrition tracking.
  state.eaten.unshift({
    id: newId(),
    name: item.name,
    date: today(),
    quantity: consumed,
    unit: item.unit,
    n: consumedNutrients
  });

  save();
  render();

  alert(
    `${consumed} ${item.unit} of ${item.name} consumed.\n` +
    `Remaining: ${item.qty} ${item.unit}`
  );
}

// Add newly purchased stock.
function addIngredientStock(id) {
  const item = state.items.find(x => x.id === id);

  if (!item) return;

  const answer = prompt(
    `How much ${item.name} did you buy?\n` +
    `Unit: ${item.unit}`,
    "1"
  );

  if (answer === null) return;

  const added = Number(answer);

  if (!Number.isFinite(added) || added <= 0) {
    alert("Enter a positive quantity.");
    return;
  }

  const expiry = prompt(
    "Expiry date for the new stock (YYYY-MM-DD).\n" +
    "Leave empty if unknown.",
    ""
  );

  if (expiry === null) return;

  if (
    expiry.trim() &&
    (
      !/^\d{4}-\d{2}-\d{2}$/.test(expiry.trim()) ||
      Number.isNaN(
        new Date(expiry.trim() + "T12:00:00").getTime()
      )
    )
  ) {
    alert("Please enter a valid date in YYYY-MM-DD format.");
    return;
  }

  // Preserve the original nutrient basis before stock changes.
  getNutrientBasis(item);

  const batches = getBatches(item);

  batches.push({
    id: newId(),
    quantity: added,
    expiry: expiry.trim()
  });

  updateTotalQuantity(item);

  save();
  render();

  alert(
    `${added} ${item.unit} added.\n` +
    `Total available: ${item.qty} ${item.unit}`
  );
}

// Add inventory controls to the existing pantry screen.
render = function () {
  renderBeforeInventoryUpdate();

  if (currentTab !== "pantry") return;

  document.querySelectorAll("[data-eat]").forEach(button => {
    const id = button.dataset.eat;

    // Replace the old full-portion logging button.
    button.style.display = "none";

    const container = button.parentElement;

    const controls = document.createElement("div");
    controls.style.marginTop = "10px";
    controls.style.display = "flex";
    controls.style.gap = "8px";
    controls.style.flexWrap = "wrap";

    const consumeButton = document.createElement("button");
    consumeButton.className = "soft";
    consumeButton.textContent = "🍽️ Consume";
    consumeButton.onclick = () => consumeIngredient(id);

    const addButton = document.createElement("button");
    addButton.className = "soft";
    addButton.textContent = "🛒 Add Stock";
    addButton.onclick = () => addIngredientStock(id);

    controls.appendChild(consumeButton);
    controls.appendChild(addButton);

    container.appendChild(controls);
  });
};

render();
// HEALTH & PANTRY - USDA NUTRITION INTEGRATION

(function () {
  const previousNutritionRender = render;

  const USDA_WORKER =
    "https://health-pantry-ai.bhawnasharma3103.workers.dev";

  const nutrientIds = {
    1008: "calories",
    1003: "protein",
    1004: "fat",
    1005: "carbs",
    1079: "fiber",
    1087: "calcium",
    1089: "iron",
    1090: "magnesium",
    1092: "potassium",
    1095: "zinc",
    1106: "vitaminA",
    1162: "vitaminC",
    1114: "vitaminD",
    1109: "vitaminE",
    1185: "vitaminK",
    1165: "b1",
    1166: "b2",
    1167: "b3",
    1175: "b6",
    1177: "folate",
    1178: "b12"
  };

  function convertUnit(value, sourceUnit, targetUnit) {
    const source = String(sourceUnit || "").toLowerCase();
    const target = String(targetUnit || "").toLowerCase();

    if (!Number.isFinite(value)) return null;

    if (source === target) return value;

    if (source === "g" && target === "mg") return value * 1000;
    if (source === "g" && target === "mcg") return value * 1000000;

    if (source === "mg" && target === "mcg") return value * 1000;
    if (source === "mcg" && target === "mg") return value / 1000;

    if (source === "mg" && target === "g") return value / 1000;
    if (source === "mcg" && target === "g") return value / 1000000;

    return null;
  }

  function quantityRepresenting100g(item) {
    const unit = String(item.unit || "").toLowerCase();

    if (unit === "g") return 100;
    if (unit === "kg") return 0.1;

    // Household units require a weight estimate.
    const answer = prompt(
      `How many grams does ONE ${item.unit} of ${item.name} weigh?\n` +
      "Example: one medium tomato might weigh approximately 120 g.\n" +
      "Enter the actual weight if known."
    );

    if (answer === null) return null;

    const gramsPerUnit = Number(answer);

    if (!Number.isFinite(gramsPerUnit) || gramsPerUnit <= 0) {
      alert("Please enter a valid weight.");
      return null;
    }

    return 100 / gramsPerUnit;
  }

  async function findUSDANutrition(itemId) {
    const item = state.items.find(x => x.id === itemId);

    if (!item) return;

    const pin = prompt("Enter your private AI access PIN");

    if (pin === null || !pin.trim()) return;

    const query = prompt(
      "Search USDA for which food?",
      item.name
    );

    if (query === null || !query.trim()) return;

    try {
      const url =
        USDA_WORKER +
        "/nutrition?q=" +
        encodeURIComponent(query.trim());

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "X-Access-Pin": pin
        }
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "USDA lookup failed"
        );
      }

      const foods = result.foods || [];

      if (!foods.length) {
        alert(
          "No matching USDA food records found.\n" +
          "Try a simpler English food name."
        );
        return;
      }

      const choices = foods.slice(0, 5);

      const list = choices.map((food, index) =>
        `${index + 1}. ${food.name} (${food.source})`
      ).join("\n");

      const selection = prompt(
        "Select the correct food:\n\n" + list,
        "1"
      );

      if (selection === null) return;

      const index = Number(selection) - 1;

      if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= choices.length
      ) {
        alert("Invalid selection.");
        return;
      }

      const selected = choices[index];

      const basisQuantity = quantityRepresenting100g(item);

      if (basisQuantity === null) return;

      const values = {};
      const savedNutrients = {};

      const nutrientUnits = {
        calories: "kcal",
        protein: "g",
        fat: "g",
        carbs: "g",
        fiber: "g",
        calcium: "mg",
        iron: "mg",
        magnesium: "mg",
        potassium: "mg",
        zinc: "mg",
        vitaminA: "mcg",
        vitaminC: "mg",
        vitaminD: "mcg",
        vitaminE: "mg",
        vitaminK: "mcg",
        b1: "mg",
        b2: "mg",
        b3: "mg",
        b6: "mg",
        folate: "mcg",
        b12: "mcg"
      };

      selected.nutrients.forEach(nutrient => {
        const key = nutrientIds[nutrient.id];

        if (!key) return;

        const amount = Number(nutrient.amount);

        const converted = convertUnit(
          amount,
          nutrient.unit,
          nutrientUnits[key]
        );

        if (converted === null) return;

        values[key] = converted;
        savedNutrients[key] = converted;
      });

      if (!Object.keys(values).length) {
        alert(
          "This food record does not contain usable nutrient data."
        );
        return;
      }

      // Store nutrition per equivalent of 100 g.
      item.nutrientBasis = {
        quantity: basisQuantity,
        values
      };

      // Preserve the source for traceability.
      item.nutritionSource = {
        database: "USDA FoodData Central",
        foodId: selected.id,
        description: selected.name,
        basis: "100 g"
      };

      Object.assign(item, savedNutrients);

      save();
      render();

      alert(
        "Nutrition saved successfully!\n\n" +
        selected.name + "\n" +
        Object.keys(values).length +
        " nutrients available.\n\n" +
        "Consume this ingredient to update your nutrition tracker."
      );

    } catch (error) {
      alert(
        "Unable to retrieve nutrition:\n" +
        error.message
      );
    }
  }

  render = function () {
    previousNutritionRender();

    if (currentTab !== "pantry") return;

    document.querySelectorAll("[data-eat]").forEach(button => {
      const itemId = button.dataset.eat;
      const container = button.parentElement;

      if (container.querySelector(".usda-lookup-button")) {
        return;
      }

      const lookupButton = document.createElement("button");

      lookupButton.className = "soft usda-lookup-button";
      lookupButton.textContent = "🥦 Find Nutrition";
      lookupButton.style.marginTop = "8px";
      lookupButton.style.marginLeft = "8px";

      lookupButton.onclick = () =>
        findUSDANutrition(itemId);

      container.appendChild(lookupButton);
    });
  };

  render();
})();
