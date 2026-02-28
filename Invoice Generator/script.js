const invoiceBody = document.getElementById("invoicebody");
const subtotalEl = document.getElementById("subtotal");
const totalDiscountEl = document.getElementById("totalDiscount");
const taxEl = document.getElementById("tax");
const grandTotalEl = document.getElementById("grandTotal");

const itemNameInput = document.getElementById("itemName");
const itemQtyInput = document.getElementById("itemQty");
const itemPriceInput = document.getElementById("itemPrice");
const itemDiscountInput = document.getElementById("itemDiscount");

const addBtn = document.getElementById("addBtn");
const cancelBtn = document.getElementById("cancelBtn");
const resetBtn = document.getElementById("resetBtn");
const downloadBtn = document.getElementById("downloadBtn");

let items = [];
let editIndex = -1;

function loadItems() {
    const stored = localStorage.getItem('invoiceItems');
    if (stored) {
        try {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed)) items = parsed;
        } catch (e) {
            console.warn('Failed to parse stored invoice items', e);
        }
    }
}

function saveItems() {
    localStorage.setItem('invoiceItems', JSON.stringify(items));
}

function formatRupees(num) {
    return Number(num).toLocaleString('en-IN');
}

function calculateTotals() {
    let subtotal = 0;
    let totalDiscount = 0;

    items.forEach(item => {
        const lineAmount = item.qty * item.price;
        const discountAmount = (lineAmount * (item.discount / 100));
        subtotal += lineAmount;
        totalDiscount += discountAmount;
    });

    const taxable = subtotal - totalDiscount;
    const tax = taxable * 0.10;
    const grandTotal = taxable + tax;

    subtotalEl.textContent = formatRupees(subtotal.toFixed(2));
    totalDiscountEl.textContent = formatRupees(totalDiscount.toFixed(2));
    taxEl.textContent = formatRupees(tax.toFixed(2));
    grandTotalEl.textContent = formatRupees(grandTotal.toFixed(2));
}

// Data Table Render Function 
function renderTable() {
    invoiceBody.innerHTML = "";
    items.forEach((item, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
      <td class="border rounded-xl border-slate-400 text-slate-900 bg-white px-4 py-2">${index + 1}</td>
      <td class="border rounded-2xl border-slate-400 text-slate-900 bg-white px-4 py-2">${item.name}</td>
      <td class="border rounded-2xl border-slate-400 text-slate-900 bg-white px-4 py-2">${item.qty}</td>
      <td class="border rounded-2xl border-slate-400 text-slate-900 bg-white px-4 py-2">${formatRupees(item.price)}</td>
      <td class="border rounded-2xl border-slate-400 text-slate-900 bg-white px-4 py-2">${item.discount}%</td>
      <td class="border rounded-2xl border-slate-400 text-slate-900 bg-white px-4 py-2">${formatRupees((item.qty * item.price * (1 - item.discount / 100)).toFixed(2))}</td>
      <td class="border rounded-2xl border-slate-400 text-slate-900 bg-white px-4 py-2 space-x-2">
        <button title="Edit" onclick="editItem(${index})" class="text-blue-500 hover:text-blue-700">
          <img src="./icon/edit-svgrepo-com.svg" alt=""class="h-5 w-5">
        </button>
        <button title="Delete" onclick="deleteItem(${index})" class="text-red-500 hover:text-red-700">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3" />
          </svg>
        </button>
      </td>
    `;
        invoiceBody.appendChild(tr);
    });
}


// Clear form and reset editing state
function resetForm() {
    itemNameInput.value = '';
    itemQtyInput.value = '';
    itemPriceInput.value = '';
    itemDiscountInput.value = '';
    addBtn.textContent = 'Add Item';
    cancelBtn.classList.add('hidden');
    editIndex = -1;
}

// Add Items Function 
function addItem(event) {
    if (event) event.preventDefault();

    const name = itemNameInput.value.trim();
    const qty = Number(itemQtyInput.value);
    const price = Number(itemPriceInput.value);
    const discount = Number(itemDiscountInput.value) || 0;

    if (!name) {
        alert('Please enter item name');
        return;
    }
    if (!qty || qty <= 0) {
        alert('Please enter a valid quantity');
        return;
    }
    if (isNaN(price) || price < 0) {
        alert('Please enter valid price');
        return;
    }
    if (discount < 0 || discount > 100) {
        alert('Discount must be between 0 and 100');
        return;
    }

    if (editIndex >= 0) {
        // update existing item
        items[editIndex] = { name, qty, price, discount };
        resetForm();
    } else {
        items.push({ name, qty, price, discount });
    }

    renderTable();
    calculateTotals();
    saveItems();
}

// Edit and Delete handlers
function editItem(index) {
    const item = items[index];
    itemNameInput.value = item.name;
    itemQtyInput.value = item.qty;
    itemPriceInput.value = item.price;
    itemDiscountInput.value = item.discount;
    editIndex = index;
    addBtn.textContent = 'Update Item';
    cancelBtn.classList.remove('hidden');
}

function deleteItem(index) {
    if (!confirm('Delete this item?')) return;
    items.splice(index, 1);
    if (editIndex === index) resetForm();
    renderTable();
    calculateTotals();
    saveItems();
}

// Reset Invoice Function
function resetInvoice() {
    if (!confirm('Are You Sure to Reset the Invoice?')) return;
    items = [];
    renderTable();
    calculateTotals();
    saveItems();
}

// Download Invoice Function
function downloadInvoice() {
    const element = document.getElementById('invoiceArea');
    const opt = {
        margin: 0.4,
        filename: 'invoice.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
    };
    html2pdf().set(opt).from(element).save();
}

// Handlers
addBtn.addEventListener('click', addItem);
cancelBtn.addEventListener('click', (e) => { e.preventDefault(); resetForm(); });
resetBtn.addEventListener('click', resetInvoice);
downloadBtn.addEventListener('click', downloadInvoice);

// Initials
loadItems();
calculateTotals();
renderTable();
