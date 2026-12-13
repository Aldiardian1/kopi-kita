
const products = [
    {
        id: 1,
        name: "Kopi Susu Kita",
        price: 18000,
        desc: "Espresso, susu creamy, dan gula aren.",
        image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 2,
        name: "Americano",
        price: 15000,
        desc: "Kopi hitam dengan rasa yang clean.",
        image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 3,
        name: "Cafe Latte",
        price: 22000,
        desc: "Espresso lembut dengan susu.",
        image: "https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 4,
        name: "Caramel Macchiato",
        price: 25000,
        desc: "Susu, espresso, dan caramel.",
        image: "https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 5,
        name: "Matcha Latte",
        price: 23000,
        desc: "Matcha dengan susu lembut.",
        image: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=700&q=80"
    },
   {
    id: 6,
    name: "Chocolate",
    price: 20000,
    desc: "Cokelat manis untuk teman santai.",
    image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=700&q=80"
}
];

function rupiah(angka) {
    return "Rp" + angka.toLocaleString("id-ID");
}

function getCart() {
    return JSON.parse(localStorage.getItem("kopikita_cart")) || [];
}

function saveCart(cart) {
    localStorage.setItem("kopikita_cart", JSON.stringify(cart));
    updateCount();
}

function updateCount() {
    const jumlah = getCart().reduce((total, item) => total + item.qty, 0);
    document.querySelectorAll("#cartCount").forEach(el => {
        el.textContent = jumlah;
    });
}

function renderProducts(target, data) {
    const area = document.getElementById(target);
    if (!area) return;

    area.innerHTML = data.map(p => `
        <div class="product-card">
            <img src="${p.image}" alt="${p.name}">
            <div class="product-info">
                <h3>${p.name}</h3>
                <p>${p.desc}</p>
                <div class="product-bottom">
                    <span class="price">${rupiah(p.price)}</span>
                    <button class="add-btn" onclick="addToCart(${p.id})">
                        + Tambah
                    </button>
                </div>
            </div>
        </div>
    `).join("");
}

function addToCart(id) {
    let cart = getCart();
    let item = cart.find(p => p.id === id);

    if (item) {
        item.qty++;
    } else {
        cart.push({ id: id, qty: 1 });
    }

    saveCart(cart);
    alert("Menu berhasil ditambahkan!");
}

function renderCart() {
    const area = document.getElementById("cartItems");
    if (!area) return;

    let cart = getCart();

    if (cart.length === 0) {
        area.innerHTML = `
            <p class="empty-state">
                Keranjang masih kosong.
                <a href="menu.html">Pilih menu</a>
            </p>`;
        document.getElementById("grandTotal").textContent = rupiah(0);
        return;
    }

    area.innerHTML = cart.map(item => {
        const p = products.find(product => product.id === item.id);

        return `
            <div class="cart-row">
                <div>
                    <strong>${p.name}</strong><br>
                    ${rupiah(p.price)}<br>
                    <button class="remove-btn" onclick="removeItem(${p.id})">
                        Hapus
                    </button>
                </div>
                <div>
                    <button onclick="changeQty(${p.id},-1)">−</button>
                    ${item.qty}
                    <button onclick="changeQty(${p.id},1)">+</button>
                </div>
            </div>`;
    }).join("");

    document.getElementById("grandTotal").textContent = rupiah(totalCart());
}

function totalCart() {
    return getCart().reduce((total, item) => {
        const p = products.find(product => product.id === item.id);
        return total + p.price * item.qty;
    }, 0);
}

function changeQty(id, jumlah) {
    let cart = getCart();
    let item = cart.find(p => p.id === id);

    item.qty += jumlah;

    if (item.qty <= 0) {
        cart = cart.filter(p => p.id !== id);
    }

    saveCart(cart);
    renderCart();
}

function removeItem(id) {
    let cart = getCart().filter(p => p.id !== id);
    saveCart(cart);
    renderCart();
}

function setupCheckout() {
    const method = document.getElementById("paymentMethod");
    if (!method) return;

    const transfer = document.getElementById("transferInfo");
    const cash = document.getElementById("cashInfo");
    const cashInput = document.getElementById("cashAmount");

    method.addEventListener("change", function() {
        transfer.classList.toggle("hidden", this.value !== "Transfer Bank");
        cash.classList.toggle("hidden", this.value !== "Tunai");
    });

    cashInput.addEventListener("input", function() {
        const dibayar = Number(this.value);
        const total = totalCart();
        const text = document.getElementById("changeText");

        if (dibayar < total) {
            text.textContent = "Uang kurang " + rupiah(total - dibayar);
        } else {
            text.textContent = "Kembalian " + rupiah(dibayar - total);
        }
    });

    document.getElementById("orderForm").addEventListener("submit", function(e) {
        e.preventDefault();

        const cart = getCart();
        const total = totalCart();
        const payment = method.value;
        const paid = Number(cashInput.value);
        const message = document.getElementById("formMessage");

        if (cart.length === 0) {
            message.textContent = "Keranjang masih kosong!";
            return;
        }

        if (payment === "Tunai" && paid < total) {
            message.textContent = "Uang pembayaran belum cukup.";
            return;
        }

        const order = {
            id: Date.now(),
            date: new Date().toLocaleString("id-ID"),
            name: document.getElementById("customerName").value,
            phone: document.getElementById("customerPhone").value,
            note: document.getElementById("orderNote").value,
            payment: payment,
            items: cart,
            total: total,
            change: payment === "Tunai" ? paid - total : 0
        };

        let history = JSON.parse(localStorage.getItem("kopikita_history")) || [];
        history.unshift(order);

        localStorage.setItem("kopikita_history", JSON.stringify(history));
        localStorage.removeItem("kopikita_cart");

        updateCount();
        renderCart();

        message.textContent = "Pesanan berhasil disimpan. Terima kasih!";
        this.reset();

        transfer.classList.add("hidden");
        cash.classList.add("hidden");
        document.getElementById("changeText").textContent = "";
    });
}

function renderHistory() {
    const area = document.getElementById("historyList");
    if (!area) return;

    const history = JSON.parse(localStorage.getItem("kopikita_history")) || [];

    if (history.length === 0) {
        area.innerHTML = '<p class="empty-state">Belum ada transaksi.</p>';
        return;
    }

    area.innerHTML = history.map(order => {
        const namaMenu = order.items.map(item => {
            const p = products.find(product => product.id === item.id);
            return `${p.name} (${item.qty}x)`;
        }).join(", ");

        return `
            <div class="history-item">
                <strong>${order.name}</strong>
                <p>${order.date}</p>
                <p>${namaMenu}</p>
                <p>Pembayaran: ${order.payment}</p>
                <p>Total: <strong>${rupiah(order.total)}</strong></p>
                ${order.payment === "Tunai"
                    ? `<p>Kembalian: ${rupiah(order.change)}</p>`
                    : ""}
            </div>`;
    }).join("");
}

document.addEventListener("DOMContentLoaded", function() {
    updateCount();

    renderProducts("popularProducts", products.slice(0, 3));
    renderProducts("allProducts", products);

    renderCart();
    setupCheckout();
    renderHistory();

    const search = document.getElementById("searchMenu");

    if (search) {
        search.addEventListener("input", function() {
            const kata = this.value.toLowerCase();

            const hasil = products.filter(p =>
                p.name.toLowerCase().includes(kata)
            );

            renderProducts("allProducts", hasil);
        });
    }

    const toggle = document.getElementById("menuToggle");
    const nav = document.getElementById("navLinks");

    if (toggle) {
        toggle.addEventListener("click", () => {
            nav.classList.toggle("show");
        });
    }

    const clear = document.getElementById("clearHistory");

    if (clear) {
        clear.addEventListener("click", function() {
            if (confirm("Hapus semua riwayat transaksi?")) {
                localStorage.removeItem("kopikita_history");
                renderHistory();
            }
        });
    }

    // Contoh penggunaan jQuery
    if (window.jQuery) {
        $(".eyebrow").hide().fadeIn(500);
    }
});
