let bikes = [];
let cart =
JSON.parse(
    localStorage.getItem(
        "mapacheCart"
    )
) || [];

const productsContainer =
document.getElementById(
    "productsContainer"
);
async function loadBikes(){

    const { data, error } =
    await supabaseClient
    .from("bikes")
    .select("*")
    .order("id", {
        ascending:true
    });

    if(error){
        console.error(error);
        productsContainer.innerHTML =
        "<p>Error al cargar bicicletas.</p>";
        return;
    }

    bikes = data;

    renderProducts();

}

function renderProducts(){

    const search =
    document
    .getElementById("searchInput")
    ?.value
    .toLowerCase() || "";

    const category =
    document
    .getElementById("categoryFilter")
    ?.value || "all";

    productsContainer.innerHTML = "";

    let filteredBikes =
    bikes.filter(bike => {

        const matchesSearch =
        bike.name
        .toLowerCase()
        .includes(search);

        const matchesCategory =
        category === "all" ||
        bike.category === category;

        return (
            matchesSearch &&
            matchesCategory
        );

    });

    filteredBikes.forEach(bike => {

        productsContainer.innerHTML += `

        <div class="bike-card">

    <img
        src="${bike.image}"
        alt="${bike.name}"
        class="bike-image"
    >

    <div class="bike-category">
        ${bike.category}
    </div>

    <h3>
        ${bike.name}
    </h3>

            <div class="bike-price">
                $${bike.price}
            </div>
            <div class="${bike.stock > 0 ? 'stock-badge' : 'stock-badge out-stock'}">
    ${
        bike.stock > 0
        ? `Disponible: ${bike.stock}`
        : "❌ Sin stock"
    }
</div>

            <div class="card-buttons">

    <button
        class="view-btn"
        onclick="showBike(${bike.id})"
    >
        Ver Detalles
    </button>

    ${
    bike.stock > 0
    ? `
        <button
            class="cart-btn"
            onclick="addToCart(${bike.id})"
        >
            Agregar
        </button>
    `
    : `
        <button
            class="cart-btn disabled-btn"disabled>
    Sin stock
        </button>
    `
}

</div>

        </div>

        `;

    });

}

function showBike(id){

    const bike =
    bikes.find(
        b => b.id === id
    );

    document.getElementById(
        "modalBikeName"
    ).textContent =
    bike.name;

    document.getElementById(
        "modalBikeCategory"
    ).textContent =
    bike.category;

    document.getElementById(
        "modalBikeDescription"
    ).innerHTML = `

        <div class="modal-specs">

            <p><strong>Marca:</strong> ${bike.brand}</p>
            <p><strong>Cuadro:</strong> ${bike.frame}</p>
            <p><strong>Aro:</strong> ${bike.wheel}</p>
            <p><strong>Transmisión:</strong> ${bike.transmission}</p>
            <p><strong>Suspensión:</strong> ${bike.suspension}</p>
            <p><strong>Frenos:</strong> ${bike.brakes}</p>
            <p><strong>Stock:</strong> ${bike.stock > 0 ? bike.stock + " disponible(s)" : "Sin stock"}</p>

        </div>

        <p class="modal-text">
            ${bike.description}
        </p>

    `;

    document.getElementById(
        "modalBikePrice"
    ).textContent =
    "$" + bike.price;

    document
    .getElementById(
        "productModal"
    )
    .classList.add(
        "active"
    );

}

function closeModal(){

    document
    .getElementById(
        "productModal"
    )
    .classList.remove(
        "active"
    );

}
const searchInput =
document.getElementById(
    "searchInput"
);

const categoryFilter =
document.getElementById(
    "categoryFilter"
);

if(searchInput){

    searchInput.addEventListener(
        "input",
        renderProducts
    );

}

if(categoryFilter){

    categoryFilter.addEventListener(
        "change",
        renderProducts
    );

}

loadBikes();

renderCart();

document.getElementById(
    "cartCount"
).textContent =
cart.length;
function addToCart(id){

    const bike =
    bikes.find(
        bike => bike.id === id
    );
    if(bike.stock <= 0){

    alert("Esta bicicleta está agotada");
    return;

}

    cart.push(bike);
    localStorage.setItem(
    "mapacheCart",
    JSON.stringify(cart)
);

    document.getElementById(
        "cartCount"
    ).textContent =
    cart.length;

    renderCart();


}

function toggleCart(){

    document
    .getElementById(
        "cartSidebar"
    )
    .classList.toggle(
        "active"
    );

}

function renderCart(){

    const cartItems =
    document.getElementById(
        "cartItems"
    );

    cartItems.innerHTML = "";

    let total = 0;

    cart.forEach((bike,index) => {

        total += bike.price;

        cartItems.innerHTML += `

        <div class="cart-item">

            <h4>
                ${bike.name}
            </h4>

            <div class="cart-item-price">
                $${bike.price}
            </div>

            <button
                class="remove-btn"
                onclick="removeFromCart(${index})"
            >
                Eliminar
            </button>

        </div>

        `;

    });

    document.getElementById(
        "cartTotal"
    ).textContent =
    "$" + total;

}
function removeFromCart(index){

    cart.splice(index,1);
    localStorage.setItem(
    "mapacheCart",
    JSON.stringify(cart)
);

    document.getElementById(
        "cartCount"
    ).textContent =
    cart.length;

    renderCart();

}
function sendWhatsApp(){

    if(cart.length === 0){

        alert(
            "Tu carrito está vacío"
        );

        return;
    }

    let message =
    "Hola, estoy interesado en las siguientes bicicletas:%0A%0A";

    let total = 0;

    cart.forEach(bike => {

        message +=
        `• ${bike.name} ($${bike.price})%0A`;

        total += bike.price;

    });

    message +=
    `%0A*Total:* $${total}%0A%0A`;

    message +=
    "¿Siguen disponibles?";

    const phone =
    "59162723822";

    window.open(
        `https://wa.me/${phone}?text=${message}`,
        "_blank"
    );

}
function clearCart(){

    cart = [];

    localStorage.removeItem(
        "mapacheCart"
    );

    renderCart();

    document.getElementById(
        "cartCount"
    ).textContent = 0;

}
function goToCategory(category){

    const categoryFilter =
    document.getElementById(
        "categoryFilter"
    );

    categoryFilter.value =
    category;

    renderProducts();

    document
    .getElementById(
        "catalogo"
    )
    .scrollIntoView({
        behavior:"smooth"
    });

}
const params =
new URLSearchParams(
    window.location.search
);

const categoriaURL =
params.get("categoria");

if(categoriaURL){

    const categoryFilter =
    document.getElementById(
        "categoryFilter"
    );

    if(categoryFilter){

        categoryFilter.value =
        categoriaURL;

        renderProducts();

    }

}
function openFeedback(){

    document
    .getElementById(
        "feedbackModal"
    )
    .classList.add(
        "active"
    );

}

function closeFeedback(){

    document
    .getElementById(
        "feedbackModal"
    )
    .classList.remove(
        "active"
    );

}

function sendFeedback(){

    const message =
    document.getElementById(
        "feedbackText"
    ).value;

    if(message.trim() === ""){

        alert(
            "Escribe una opinión"
        );

        return;
    }

    emailjs.send(

        "service_y5lmq7q",

        "template_f4ni2uq",

        {
            name: "Cliente Web",
            email: "pagina@mapachebikes.com",
            message: message
        }

    )

    .then(() => {

        alert(
            "Gracias por tu opinión 🚴"
        );

        document.getElementById(
            "feedbackText"
        ).value = "";

        closeFeedback();

    })

    .catch((error) => {

        console.error(error);

        alert(
            "Error al enviar la opinión"
        );

    });

}