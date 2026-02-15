const STORAGE_KEY = "modern-crud-products-v1";
const THEME_KEY = "modern-crud-theme";

const form = document.querySelector("#product-form");
const productId = document.querySelector("#product-id");
const nameInput = document.querySelector("#name");
const categoryInput = document.querySelector("#category");
const priceInput = document.querySelector("#price");
const stockInput = document.querySelector("#stock");
const tableBody = document.querySelector("#product-table-body");
const rowTemplate = document.querySelector("#row-template");
const formTitle = document.querySelector("#form-title");
const cancelEdit = document.querySelector("#cancel-edit");
const searchInput = document.querySelector("#search");
const themeToggle = document.querySelector("#theme-toggle");

let products = loadProducts();
let searchQuery = "";

initTheme();
renderProducts();

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const payload = {
    id: productId.value || crypto.randomUUID(),
    name: nameInput.value.trim(),
    category: categoryInput.value.trim(),
    price: Number(priceInput.value),
    stock: Number(stockInput.value),
  };

  if (!payload.name || !payload.category || Number.isNaN(payload.price) || Number.isNaN(payload.stock)) {
    return;
  }

  if (productId.value) {
    products = products.map((item) => (item.id === payload.id ? payload : item));
  } else {
    products.unshift(payload);
  }

  persistProducts();
  renderProducts();
  resetForm();
});

cancelEdit.addEventListener("click", resetForm);
searchInput.addEventListener("input", () => {
  searchQuery = searchInput.value.trim().toLowerCase();
  renderProducts();
});

themeToggle.addEventListener("click", () => {
  const dark = document.body.classList.toggle("dark");
  localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
  themeToggle.textContent = dark ? "☀️" : "🌙";
});

function renderProducts() {
  tableBody.replaceChildren();

  const filtered = products.filter((product) => {
    if (!searchQuery) return true;
    return (
      product.name.toLowerCase().includes(searchQuery) ||
      product.category.toLowerCase().includes(searchQuery)
    );
  });

  if (filtered.length === 0) {
    const emptyRow = document.createElement("tr");
    emptyRow.className = "empty-row";
    emptyRow.innerHTML = `<td colspan="5">Belum ada data produk.</td>`;
    tableBody.append(emptyRow);
    return;
  }

  for (const product of filtered) {
    const row = rowTemplate.content.cloneNode(true);
    row.querySelector("[data-name]").textContent = product.name;
    row.querySelector("[data-category]").textContent = product.category;
    row.querySelector("[data-price]").textContent = formatPrice(product.price);
    row.querySelector("[data-stock]").textContent = `${product.stock}`;

    row.querySelector(".edit-btn").addEventListener("click", () => {
      productId.value = product.id;
      nameInput.value = product.name;
      categoryInput.value = product.category;
      priceInput.value = product.price;
      stockInput.value = product.stock;
      formTitle.textContent = "Edit Produk";
      cancelEdit.hidden = false;
      nameInput.focus();
    });

    row.querySelector(".delete-btn").addEventListener("click", () => {
      products = products.filter((item) => item.id !== product.id);
      persistProducts();
      renderProducts();
      if (productId.value === product.id) resetForm();
    });

    tableBody.append(row);
  }
}

function resetForm() {
  form.reset();
  productId.value = "";
  formTitle.textContent = "Tambah Produk";
  cancelEdit.hidden = true;
}

function loadProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistProducts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

function formatPrice(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function initTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const dark = savedTheme ? savedTheme === "dark" : prefersDark;
  document.body.classList.toggle("dark", dark);
  themeToggle.textContent = dark ? "☀️" : "🌙";
}
