
const USUARIO_ADMIN = "admin";
const CONTRASENA_ADMIN = "Restaurante2026!";

document.addEventListener("DOMContentLoaded", function () {

    const formulario = document.getElementById("formLogin");
    const mensajeError = document.getElementById("mensajeError");

    if (sessionStorage.getItem("adminAutenticado") === "true") {
        window.location.replace("admin.html");
        return;
    }

    formulario.addEventListener("submit", function (event) {
        event.preventDefault();

        const usuario = document.getElementById("usuario").value.trim();
        const contrasena = document.getElementById("contrasena").value;

        if (
            usuario === USUARIO_ADMIN &&
            contrasena === CONTRASENA_ADMIN
        ) {
            sessionStorage.setItem("adminAutenticado", "true");
            window.location.href = "admin.html";
        } else {
            mensajeError.textContent =
                "Usuario o contraseña incorrectos.";

            document.getElementById("contrasena").value = "";
        }
    });

});
