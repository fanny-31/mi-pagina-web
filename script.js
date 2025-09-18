// ---------- Configuración API ----------
const API_URL = "/api/productos/"; // ruta relativa (misma origin)

// ---------- Referencias DOM ----------
const addImgBtn = document.getElementById("addImgBtn");
const imgInput = document.getElementById("imgInput");
const imgGallery = document.getElementById("imgGallery");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const alertContainer = document.getElementById("alert-container");
const removeBtn = document.getElementById("removeBtn");
const buyBtn = document.getElementById("buyBtn");

const taskList = document.getElementById("taskList");
const removeFirstBtn = document.getElementById("removeFirstBtn");
const addTaskBtn = document.getElementById("addTaskBtn");
const newTaskInput = document.getElementById("newTaskInput");

let cart = [];

// ---------- Fallback por si la API falla ----------
const initialImages = [
  { url: "https://i.pinimg.com/originals/d0/87/68/d0876832061344030f57faff875586a8.jpg", name: "Computadora Gamer", price: 15000 },
  { url: "https://cdn1.coppel.com/images/catalog/pm/2056653-1.jpg", name: "Celular Pro", price: 8500 },
  { url: "https://tse4.mm.bing.net/th/id/OIP.qY7mmsGJjktrJ1oF-WvKKAAAAA?r=0&rs=1&pid=ImgDetMain&o=7&rm=3", name: "Impresora WiFi", price: 2500 }
];

// ---------- Funciones de UI ----------
function createImageCard(url, title = "Producto Personalizado", price = 500) {
  const col = document.createElement("div");
  col.classList.add("col-md-4");

  col.innerHTML = `
    <div class="card">
      <img src="${url}" class="card-img-top" alt="${title}">
      <div class="card-body text-center">
        <h5 class="card-title">${title}</h5>
        <p class="fw-bold">$${Number(price).toLocaleString()} MXN</p>
        <button class="btn btn-success w-100 add-to-cart">Agregar al carrito</button>
      </div>
    </div>
  `;

  col.querySelector(".add-to-cart").addEventListener("click", () => {
    addToCart(title, price);
  });

  return col;
}

function mostrarAlerta(mensaje, tipo) {
  const alerta = document.createElement("div");
  alerta.className = `alert alert-${tipo} mt-2`;
  alerta.innerText = mensaje;
  alertContainer.appendChild(alerta);
  setTimeout(() => alerta.remove(), 2000);
}

// ---------- Carrito ----------
function addToCart(name, price) {
  cart.push({ name, price });
  renderCart();
  mostrarAlerta(`${name} agregado ✅`, "success");
}

function renderCart() {
  cartItems.innerHTML = "";
  let total = 0;
  cart.forEach((item, index) => {
    total += item.price;
    const li = document.createElement("li");
    li.classList.add("list-group-item", "d-flex", "justify-content-between", "align-items-center", "bg-dark", "text-white");
    li.innerHTML = `
      ${item.name} - $${item.price.toLocaleString()} MXN
      <button class="btn btn-sm btn-danger">X</button>
    `;
    li.querySelector("button").addEventListener("click", () => {
      cart.splice(index, 1);
      renderCart();
      mostrarAlerta(`${item.name} eliminado ❌`, "danger");
    });
    cartItems.appendChild(li);
  });
  cartCount.textContent = cart.length;
  cartTotal.textContent = `$${total.toLocaleString()} MXN`;
}

removeBtn.addEventListener("click", () => {
  if (cart.length > 0) {
    const item = cart.pop();
    renderCart();
    mostrarAlerta(`${item.name} eliminado ❌`, "danger");
  } else {
    mostrarAlerta("El carrito está vacío ⚠️", "warning");
  }
});

buyBtn.addEventListener("click", () => {
  if (cart.length === 0) {
    mostrarAlerta("Tu carrito está vacío 😢", "warning");
    return;
  }
  if (typeof confetti === "function") {
    confetti({ particleCount: 200, spread: 90, origin: { y: 0.6 } });
  }
  mostrarAlerta("🎉 ¡Compra realizada con éxito! 🎉", "success");
  cart = [];
  renderCart();
});

// ---------- Lista de tareas ----------
removeFirstBtn.addEventListener("click", () => {
  if (taskList.firstElementChild) {
    taskList.firstElementChild.remove();
  } else {
    alert("La lista ya está vacía.");
  }
});

addTaskBtn.addEventListener("click", () => {
  const taskText = newTaskInput.value.trim();
  if (taskText) {
    const newTask = document.createElement("li");
    newTask.classList.add("list-group-item");
    newTask.textContent = taskText;
    newTask.id = "task" + (taskList.children.length + 1);
    taskList.appendChild(newTask);
    newTaskInput.value = "";
  } else {
    alert("Por favor escribe una tarea.");
  }
});

// ---------- Agregar imagen local desde formulario (sigue funcionando) ----------
addImgBtn.addEventListener("click", () => {
  const url = imgInput.value.trim();
  const name = document.getElementById("nameInput").value.trim() || "Producto Personalizado";
  const price = parseFloat(document.getElementById("priceInput").value.trim()) || 500;

  if (url) {
    imgGallery.appendChild(createImageCard(url, name, price));
    imgInput.value = "";
    document.getElementById("nameInput").value = "";
    document.getElementById("priceInput").value = "";
  } else {
    alert("Por favor ingresa al menos la URL de la imagen.");
  }
});

// ---------- Cargar productos desde la API ----------
async function cargarProductos() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Error en la respuesta de la API");
    const productos = await response.json();

    imgGallery.innerHTML = ""; // limpiamos
    if (productos && productos.length > 0) {
      productos.forEach(item => {
        // el API puede devolver item.imagen con URL absoluta o relativa (/media/...), o vacía
        let src = item.imagen || item.imagen_url || item.url || "https://via.placeholder.com/300";
        imgGallery.appendChild(createImageCard(src, item.nombre, parseFloat(item.precio || 0)));
      });
    } else {
      // fallback a imágenes iniciales si no hay datos
      initialImages.forEach(item => {
        imgGallery.appendChild(createImageCard(item.url, item.name, item.price));
      });
    }
  } catch (error) {
    console.error("Error cargando productos:", error);
    // fallback
    initialImages.forEach(item => {
      imgGallery.appendChild(createImageCard(item.url, item.name, item.price));
    });
  }
}

// Llamar al cargar la página
cargarProductos();
