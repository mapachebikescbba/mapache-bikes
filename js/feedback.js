function openFeedback(){

    document
    .getElementById("feedbackModal")
    .classList.add("active");

}

function closeFeedback(){

    document
    .getElementById("feedbackModal")
    .classList.remove("active");

}

function sendFeedback(){

    const message =
    document.getElementById("feedbackText").value;

    if(message.trim() === ""){

        alert("Escribe una opinión");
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

        alert("Gracias por tu opinión");

        document.getElementById("feedbackText").value = "";

        closeFeedback();

    })
    .catch((error) => {

        console.error(error);

        alert("Error al enviar la opinión");

    });

}