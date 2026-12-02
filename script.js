// BozorRo‘yxat — asosiy JavaScript mantiqi

const STORAGE_KEY = "demo-02_Nodir_BozorRoyxat";

// Sahifadagi kerakli elementlarni tanlab olamiz
const productForm = document.getElementById("product-form");
const nameInput = document.getElementById("product-name");
const qtyInput = document.getElementById("product-qty");
const priceInput = document.getElementById("product-price");
const formError = document.getElementById("form-error");

const shoppingList = document.getElementById("shopping-list");
const emptyState = document.getElementById("empty-state");
const totalCostEl = document.getElementById("total-cost");
const itemCountEl = document.getElementById("item-count");

// Dastur yuklanganda saqlangan ro‘yxatni o‘qiymiz
let items = loadItems();

// Saqlangan yozuv to‘g‘ri tuzilganligini tekshiradi
function isValidItem(item) {
  return (
    item !== null &&
    typeof item === "object" &&
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    item.name.trim() !== "" &&
    typeof item.quantity === "number" &&
    Number.isFinite(item.quantity) &&
    item.quantity > 0 &&
    typeof item.unitPrice === "number" &&
    Number.isFinite(item.unitPrice) &&
    item.unitPrice >= 0 &&
    typeof item.bought === "boolean"
  );
}

// localStorage’dan ma’lumotlarni xavfsiz o‘qiydi
function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isValidItem);
  } catch (error) {
    console.warn("Saqlangan ma’lumotlarni o‘qishda xatolik:", error);
    return [];
  }
}

// Ro‘yxatni localStorage’ga saqlaydi
function saveItems(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (error) {
    console.warn("Ma’lumotlarni saqlashda xatolik:", error);
  }
}

// Summani o‘zbekcha qulay ko‘rinishga keltiradi (masalan: 24 000 so‘m)
function formatSom(amount) {
  const rounded = Math.round(amount * 100) / 100;
  return rounded.toLocaleString("uz-UZ") + " so‘m";
}

// Bitta qator summasini hisoblaydi: miqdor × bir dona narxi
function calculateRowTotal(item) {
  return item.quantity * item.unitPrice;
}

// Umumiy xarajatni hisoblaydi ("Olindi" belgisi bu summani o‘zgartirmaydi)
function calculateTotalCost(list) {
  let total = 0;
  for (const item of list) {
    total += calculateRowTotal(item);
  }
  return total;
}

// Kiritilgan maydonlarni tekshiradi; xato bo‘lsa xabar matnini qaytaradi
function validateInputs(name, qtyText, priceText) {
  if (name === "") {
    return "Iltimos, mahsulot nomini kiriting.";
  }

  const quantity = Number(qtyText);
  if (qtyText.trim() === "" || !Number.isFinite(quantity) || quantity <= 0) {
    return "Miqdor 0 dan katta son bo‘lishi kerak.";
  }

  const unitPrice = Number(priceText);
  if (priceText.trim() === "" || !Number.isFinite(unitPrice) || unitPrice < 0) {
    return "Bir dona narxini 0 yoki undan katta son qilib kiriting.";
  }

  return null;
}

function showFormError(message) {
  formError.textContent = message;
  formError.classList.remove("hidden");
}

function clearFormError() {
  formError.textContent = "";
  formError.classList.add("hidden");
}

// Bitta mahsulot uchun <li> qatorini xavfsiz (textContent bilan) yaratadi
function createProductRow(item) {
  const li = document.createElement("li");
  li.className =
    "product-row flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-slate-200 p-3.5";
  if (item.bought) {
    li.classList.add("is-bought");
  }

  // Chap tomon: belgilash katakchasi va mahsulot ma’lumotlari
  const leftBox = document.createElement("div");
  leftBox.className = "flex items-center gap-3 min-w-0";

  const checkboxId = "item-" + item.id;
  const checkbox = document.createElement("input");
  checkbox.id = checkboxId;
  checkbox.type = "checkbox";
  checkbox.checked = item.bought;
  checkbox.className = "h-5 w-5 shrink-0 rounded border-slate-300 text-emerald-600 cursor-pointer";
  checkbox.addEventListener("change", function () {
    toggleProduct(item.id);
  });

  const label = document.createElement("label");
  label.htmlFor = checkboxId;
  label.className = "cursor-pointer min-w-0 flex-1";

  const titleSpan = document.createElement("span");
  titleSpan.className = "product-title block font-medium text-slate-800 break-words";
  titleSpan.textContent = item.name;

  const detailSpan = document.createElement("span");
  detailSpan.className = "block text-xs text-slate-500";
  detailSpan.textContent = item.quantity + " × " + formatSom(item.unitPrice);

  label.append(titleSpan, detailSpan);
  leftBox.append(checkbox, label);

  // O‘ng tomon: hisoblangan qator narxi va o‘chirish tugmasi
  const rightBox = document.createElement("div");
  rightBox.className = "flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-8 sm:pl-0";

  const rowTotalSpan = document.createElement("span");
  rowTotalSpan.className = "font-semibold text-slate-900 text-sm sm:text-base";
  rowTotalSpan.textContent = formatSom(calculateRowTotal(item));

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className =
    "text-xs font-medium text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-lg transition cursor-pointer";
  deleteBtn.textContent = "O‘chirish";
  deleteBtn.addEventListener("click", function () {
    deleteProduct(item.id);
  });

  rightBox.append(rowTotalSpan, deleteBtn);
  li.append(leftBox, rightBox);

  return li;
}

// Butun interfeysni joriy ro‘yxat asosida yangilaydi
function renderApp() {
  shoppingList.replaceChildren();

  if (items.length === 0) {
    emptyState.classList.remove("hidden");
  } else {
    emptyState.classList.add("hidden");
    for (const item of items) {
      shoppingList.appendChild(createProductRow(item));
    }
  }

  itemCountEl.textContent = items.length + " ta mahsulot";
  totalCostEl.textContent = formatSom(calculateTotalCost(items));
}

// Formadan yangi mahsulot qo‘shish
function handleAddProduct(event) {
  event.preventDefault();

  const name = nameInput.value.trim();
  const errorMessage = validateInputs(name, qtyInput.value, priceInput.value);
  if (errorMessage) {
    showFormError(errorMessage);
    return;
  }

  clearFormError();

  const newItem = {
    id: Date.now() + "-" + Math.random().toString(36).slice(2, 7),
    name: name,
    quantity: Number(qtyInput.value),
    unitPrice: Number(priceInput.value),
    bought: false,
  };

  items.push(newItem);
  saveItems(items);
  renderApp();

  productForm.reset();
  qtyInput.value = "1";
  nameInput.focus();
}

// Mahsulotni "Olindi" deb belgilash yoki belgini yechish
function toggleProduct(id) {
  for (const item of items) {
    if (item.id === id) {
      item.bought = !item.bought;
      break;
    }
  }

  saveItems(items);
  renderApp();
}

// Mahsulotni ro‘yxatdan o‘chirish
function deleteProduct(id) {
  items = items.filter(function (item) {
    return item.id !== id;
  });

  saveItems(items);
  renderApp();
}

// Hodisalarni ulash
productForm.addEventListener("submit", handleAddProduct);
productForm.addEventListener("input", clearFormError);

// Sahifa ochilganda ro‘yxatni chizish
renderApp();
