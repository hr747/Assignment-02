const API = "https://www.thecocktaildb.com/api/json/v1/1/search.php?s=";
const MAX_GROUP = 7;
let drinkMap = {};
let group = [];

const container = document.getElementById("drinkContainer");
const statusEl = document.getElementById("status");

loadDrinks("a");

document.getElementById("searchBtn").addEventListener("click", doSearch);
document.getElementById("searchInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") doSearch();
});

function doSearch() {
  const q = document.getElementById("searchInput").value.trim();
  loadDrinks(q || "a");
}

async function loadDrinks(query) {
  container.innerHTML = "";
  statusEl.innerHTML = `<div class="text-center my-4"><div class="spinner-border text-primary"></div></div>`;
  try {
    const res = await fetch(API + encodeURIComponent(query));
    const data = await res.json();
    statusEl.innerHTML = "";
    renderDrinks(data.drinks);
  } catch (err) {
    statusEl.innerHTML = `<div class="alert alert-danger">Something went wrong. Please try again.</div>`;
  }
}

function renderDrinks(drinks) {
  if (!drinks) {
    statusEl.innerHTML = `<div class="alert alert-warning text-center">Not found</div>`;
    return;
  }
  drinks.forEach((d) => (drinkMap[d.idDrink] = d));
  container.innerHTML = drinks
    .map((d) => {
      const instr = d.strInstructions || "";
      const short = instr.slice(0, 15) + (instr.length > 15 ? "..." : "");
      const added = group.some((g) => g.idDrink === d.idDrink);
      return `
      <div class="col">
        <div class="card h-100 drink-card">
          <img src="${d.strDrinkThumb}" class="card-img-top drink-thumb" alt="${d.strDrink}">
          <div class="card-body">
            <h5 class="card-title">${d.strDrink}</h5>
            <p class="mb-1"><strong>Category:</strong> ${d.strCategory || "N/A"}</p>
            <p class="text-muted small mb-0"><strong>Instructions:</strong> ${short}</p>
          </div>
          <div class="card-footer bg-white d-flex gap-2">
            <button class="btn btn-success btn-sm flex-fill" data-action="add" data-id="${d.idDrink}" ${added ? "disabled" : ""}>
              ${added ? "Added" : "Add to group"}
            </button>
            <button class="btn btn-outline-primary btn-sm flex-fill" data-action="details" data-id="${d.idDrink}">Details</button>
          </div>
        </div>
      </div>`;
    })
    .join("");
}

container.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = btn.dataset.id;
  if (btn.dataset.action === "add") addToGroup(id, btn);
  else showDetails(id);
});

function addToGroup(id, btn) {
  if (group.length >= MAX_GROUP) {
    alert("You cannot add more than 7 drinks to a group!");
    return;
  }
  group.push(drinkMap[id]);
  btn.disabled = true;
  btn.textContent = "Added";
  renderGroup();
}

function removeFromGroup(id) {
  group = group.filter((g) => g.idDrink !== id);
  renderGroup();
  const btn = container.querySelector(
    `button[data-action="add"][data-id="${id}"]`,
  );
  if (btn) {
    btn.disabled = false;
    btn.textContent = "Add to group";
  }
}

function renderGroup() {
  document.getElementById("count").textContent = group.length;
  const list = document.getElementById("groupList");
  if (group.length === 0) {
    list.innerHTML = `<li class="list-group-item text-muted">No drinks added yet</li>`;
    return;
  }
  list.innerHTML = group
    .map(
      (g, i) => `
    <li class="list-group-item d-flex justify-content-between align-items-center">
      <span>${i + 1}. ${g.strDrink}</span>
      <button class="btn btn-sm btn-outline-danger" data-remove="${g.idDrink}">&times;</button>
    </li>`,
    )
    .join("");
}

document.getElementById("groupList").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-remove]");
  if (btn) removeFromGroup(btn.dataset.remove);
});

function showDetails(id) {
  const d = drinkMap[id];
  const ingredients = [];
  for (let i = 1; i <= 15; i++) {
    const ing = d["strIngredient" + i];
    if (ing)
      ingredients.push(
        `${ing}${d["strMeasure" + i] ? " (" + d["strMeasure" + i].trim() + ")" : ""}`,
      );
  }
  document.getElementById("modalTitle").textContent = d.strDrink;
  document.getElementById("modalBody").innerHTML = `
    <div class="row g-3">
      <div class="col-md-5"><img src="${d.strDrinkThumb}" class="img-fluid rounded" alt="${d.strDrink}"></div>
      <div class="col-md-7">
        <p><strong>Category:</strong> ${d.strCategory || "N/A"}</p>
        <p><strong>Type:</strong> ${d.strAlcoholic || "N/A"}</p>
        <p><strong>Glass:</strong> ${d.strGlass || "N/A"}</p>
        <p><strong>Ingredients:</strong> ${ingredients.join(", ") || "N/A"}</p>
        <p><strong>Instructions:</strong> ${d.strInstructions || "N/A"}</p>
      </div>
    </div>`;
  bootstrap.Modal.getOrCreateInstance(
    document.getElementById("detailModal"),
  ).show();
}
