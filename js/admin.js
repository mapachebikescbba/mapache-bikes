const loginBox =
document.getElementById("loginBox");

const adminPanel =
document.getElementById("adminPanel");

const adminBikesList =
document.getElementById("adminBikesList");

let editingBikeId = null;

async function loginAdmin(){

    const email =
    document.getElementById("adminEmail").value;

    const password =
    document.getElementById("adminPassword").value;

    const { error } =
    await supabaseClient.auth.signInWithPassword({
        email,
        password
    });

    if(error){
        alert("Correo o contraseña incorrectos");
        return;
    }

    loginBox.classList.add("hidden");
    adminPanel.classList.remove("hidden");


    loadAdminBikes();

}

async function logoutAdmin(){

    
    await supabaseClient.auth.signOut();

    loginBox.classList.remove("hidden");
    adminPanel.classList.add("hidden");

}

async function loadAdminBikes(){

    const { data, error } =
    await supabaseClient
    .from("bikes")
    .select("*")
    .order("id", { ascending:true });

    if(error){
        console.error(error);
        return;
    }

    adminBikesList.innerHTML = "";

    updateAdminStats(data);

    data.forEach(bike => {

        adminBikesList.innerHTML += `

<div class="admin-bike-item">

    <div>
        <h3>${bike.name}</h3>
        <p>
            ${bike.category} | $${bike.price} | Stock: ${bike.stock}
        </p>
    </div>

    <div class="admin-bike-actions">

        <button onclick="editBike(${bike.id})">
            Editar
        </button>

        <button onclick="deleteBike(${bike.id})">
            Eliminar
        </button>

      </div>

     </div>

    `;

    });

}

async function saveBike(){

    const bike = {
        name: document.getElementById("bikeName").value,
        brand: document.getElementById("bikeBrand").value,
        category: document.getElementById("bikeCategory").value,
        frame: document.getElementById("bikeFrame").value,
        wheel: document.getElementById("bikeWheel").value,
        transmission: document.getElementById("bikeTransmission").value,
        suspension: document.getElementById("bikeSuspension").value,
        brakes: document.getElementById("bikeBrakes").value,
        price: Number(document.getElementById("bikePrice").value),
        stock: Number(document.getElementById("bikeStock").value),
        image: document.getElementById("bikeImage").value,
        description: document.getElementById("bikeDescription").value
    };

    let result;

    if(editingBikeId){

        result =
        await supabaseClient
        .from("bikes")
        .update(bike)
        .eq("id", editingBikeId)
        .select();

    } else {

        result =
        await supabaseClient
        .from("bikes")
        .insert([bike])
        .select();

    }

    if(result.error){

        console.error(result.error);

        alert(
            "Error al guardar: " + result.error.message
        );

        return;

    }

    alert("Bicicleta guardada correctamente");

    editingBikeId = null;
    document.getElementById("cancelEditBtn").classList.add("hidden");

    clearForm();

    loadAdminBikes();

}

async function editBike(id){

    const { data } =
    await supabaseClient
    .from("bikes")
    .select("*")
    .eq("id", id)
    .single();

    editingBikeId = id;

    document.getElementById("cancelEditBtn").classList.remove("hidden");
    document.getElementById("bikeName").value = data.name;
    document.getElementById("bikeBrand").value = data.brand;
    document.getElementById("bikeCategory").value = data.category;
    document.getElementById("bikeFrame").value = data.frame;
    document.getElementById("bikeWheel").value = data.wheel;
    document.getElementById("bikeTransmission").value = data.transmission;
    document.getElementById("bikeSuspension").value = data.suspension;
    document.getElementById("bikeBrakes").value = data.brakes;
    document.getElementById("bikePrice").value = data.price;
    document.getElementById("bikeStock").value = data.stock;
    document.getElementById("bikeImage").value = data.image;
    document.getElementById("bikeDescription").value = data.description;

}

async function deleteBike(id){
    if(
    !confirm(
        "¿Seguro que deseas eliminar esta bicicleta?"
    )
){
    return;
}

    if(!confirm("¿Eliminar esta bicicleta?")) return;

    await supabaseClient
    .from("bikes")
    .delete()
    .eq("id", id);

    loadAdminBikes();

}

function clearForm(){

    document.getElementById("bikeForm").reset();

}
async function uploadBikeImage(){

    const fileInput =
    document.getElementById("bikeImageFile");

    const message =
    document.getElementById("imageUploadMessage");

    const file =
    fileInput.files[0];

    if(!file){

        alert("Selecciona una imagen");
        return;

    }

    message.textContent =
    "Subiendo imagen...";

    const fileName =
    Date.now() + "-" + file.name;

    const { error } =
    await supabaseClient
    .storage
    .from("bike-images")
    .upload(fileName, file);

    if(error){

        console.error(error);

        message.textContent =
        "Error al subir imagen";

        alert(
            "Error al subir imagen: " + error.message
        );

        return;

    }

    const { data } =
    supabaseClient
    .storage
    .from("bike-images")
    .getPublicUrl(fileName);

    document.getElementById("bikeImage").value =
    data.publicUrl;

    message.textContent =
    "Imagen subida correctamente";

}
function updateAdminStats(bikes){

    const totalBikes =
    bikes.length;

    const urbanBikes =
    bikes.filter(
        bike => bike.category === "Bicicleta Urbana"
    ).length;

    const mountainBikes =
    bikes.filter(
        bike => bike.category === "Bicicleta de Montaña"
    ).length;

    const totalStock =
    bikes.reduce(
        (sum,bike) => sum + Number(bike.stock || 0),
        0
    );

    const outStockBikes =
    bikes.filter(
        bike => Number(bike.stock) === 0
    ).length;

    document.getElementById("totalBikes").textContent =
    totalBikes;

    document.getElementById("urbanBikes").textContent =
    urbanBikes;

    document.getElementById("mountainBikes").textContent =
    mountainBikes;

    document.getElementById("totalStock").textContent =
    totalStock;

    document.getElementById("outStockBikes").textContent =
    outStockBikes;

}
document.addEventListener(
    "DOMContentLoaded",
    () => {

        const email =
        document.getElementById(
            "adminEmail"
        );

        const password =
        document.getElementById(
            "adminPassword"
        );

        if(email){

            email.addEventListener(
                "keypress",
                (e) => {

                    if(e.key === "Enter"){

                        loginAdmin();

                    }

                }
            );

        }

        if(password){

            password.addEventListener(
                "keypress",
                (e) => {

                    if(e.key === "Enter"){

                        loginAdmin();

                    }

                }
            );

        }

    }
);
document.addEventListener(
    "DOMContentLoaded",
    async () => {

        const remembered =
        localStorage.getItem(
            "mapacheAdminLogged"
        );

        if(
            remembered === "true"
        ){

            const {
                data
            } =
            await supabase.auth.getSession();

            if(
                data.session
            ){

                document
                .getElementById("loginBox")
                .classList.add("hidden");

                document
                .getElementById("adminPanel")
                .classList.remove("hidden");

                loadAdminBikes();

            }

        }

    }
);
document.addEventListener(
    "DOMContentLoaded",
    async () => {

        const {
            data
        } =
        await supabaseClient.auth.getSession();

        if(data.session){

            loginBox.classList.add("hidden");
            adminPanel.classList.remove("hidden");

            loadAdminBikes();

        }

    }
);
function cancelEdit(){

    editingBikeId = null;

    clearForm();

    document
    .getElementById("cancelEditBtn")
    .classList.add("hidden");

}