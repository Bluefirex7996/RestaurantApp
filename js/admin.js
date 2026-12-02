
// @ts-nocheck

// =====================================
// VERIFICAR SESIÓN E INICIAR ADMIN
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    if (sessionStorage.getItem("adminAutenticado") !== "true") {
        window.location.replace("login.html");
        return;
    }

    document.getElementById("btnActualizarPedidos")
        .addEventListener("click", cargarPedidos);

    document.getElementById("btnCerrarSesion")
        .addEventListener("click", cerrarSesion);

    cargarPedidos();

});


// =====================================
// CERRAR SESIÓN
// =====================================

function cerrarSesion() {

    sessionStorage.removeItem("adminAutenticado");

    window.location.replace("login.html");

}


// =====================================
// OBTENER HISTORIAL
// =====================================

function obtenerHistorial() {

    try {

        const historial = JSON.parse(
            localStorage.getItem("historialPedidos") || "[]"
        );

        return Array.isArray(historial) ? historial : [];

    } catch (error) {

        console.error("Error leyendo historial:", error);
        return [];

    }

}


// =====================================
// FECHA Y HORA DE PUERTO RICO
// =====================================

function fechaPuertoRico(fecha) {

    if (!fecha) return "Fecha no disponible";

    const valor = new Date(fecha);

    if (isNaN(valor.getTime())) {
        return "Fecha no disponible";
    }

    return new Intl.DateTimeFormat("es-PR", {
        timeZone: "America/Puerto_Rico",
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true
    }).format(valor);

}


// =====================================
// OBTENER DÍA DE PUERTO RICO
// =====================================

function diaPuertoRico(fecha) {

    if (!fecha) return "";

    const valor = new Date(fecha);

    if (isNaN(valor.getTime())) return "";

    const partes = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Puerto_Rico",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(valor);

    const obtener = tipo => {
        const parte = partes.find(parte => parte.type === tipo);
        return parte ? parte.value : "";
    };

    return `${obtener("year")}-${obtener("month")}-${obtener("day")}`;

}


// =====================================
// NORMALIZAR ESTADOS
// =====================================

function normalizarEstado(estado) {

    return (estado || "Pendiente")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toLowerCase();

}


// =====================================
// CREAR ELEMENTOS DE FORMA SEGURA
// =====================================

function crearElemento(etiqueta, texto, clase = "") {

    const elemento = document.createElement(etiqueta);

    elemento.textContent = texto;

    if (clase) {
        elemento.className = clase;
    }

    return elemento;

}


// =====================================
// CARGAR PEDIDOS
// =====================================

function cargarPedidos() {

    const contenedor = document.getElementById("listaPedidos");

    if (!contenedor) return;

    const historial = obtenerHistorial();

    const hoy = diaPuertoRico(new Date());

    const pedidosHoy = historial
        .filter(pedido => diaPuertoRico(pedido.fecha) === hoy)
        .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

    const pedidosActivos = pedidosHoy.filter(pedido =>
        normalizarEstado(pedido.estado) !== "entregado"
    );

    contenedor.replaceChildren();

    if (pedidosActivos.length === 0) {

        const vacio = document.createElement("div");
        vacio.className = "admin-vacio";

        vacio.appendChild(
            crearElemento("h3", "✓ ¡Todo está al día!")
        );

        vacio.appendChild(
            crearElemento(
                "p",
                "No hay pedidos pendientes por administrar hoy."
            )
        );

        contenedor.appendChild(vacio);

        return;

    }

    pedidosActivos.forEach(pedido => {

        mostrarTarjetaPedido(pedido, pedidosHoy);

    });

}


// =====================================
// MOSTRAR TARJETA DE PEDIDO
// =====================================

function mostrarTarjetaPedido(pedido, pedidosHoy) {

    const tarjeta = document.createElement("div");
    tarjeta.className = "admin-card";

    // Número diario
    const numero = pedido.numeroDiario ||
        (pedidosHoy.findIndex(item =>
            String(item.id ?? item.pedidoId) ===
            String(pedido.id ?? pedido.pedidoId)
        ) + 1);

    tarjeta.appendChild(
        crearElemento("h3", "Pedido #" + numero)
    );

    // Fecha
    tarjeta.appendChild(
        crearElemento(
            "p",
            "Fecha: " + fechaPuertoRico(pedido.fecha)
        )
    );

    // Estado
    const estadoTexto = pedido.estado || "Pendiente";

    const estadoClase = normalizarEstado(estadoTexto)
        .replace(/\s+/g, "-");

    tarjeta.appendChild(
        crearElemento(
            "p",
            "Estado actual: " + estadoTexto,
            "admin-estado estado-" + estadoClase
        )
    );

    tarjeta.appendChild(
        crearElemento("h4", "Productos:")
    );

    // Productos o detalles
    const detalles = Array.isArray(pedido.productos)
        ? pedido.productos
        : Array.isArray(pedido.detalles)
            ? pedido.detalles
            : [];

    detalles.forEach(detalle => {

        const producto = document.createElement("div");
        producto.className = "admin-producto";

        const nombreProducto =
            detalle.nombreProducto ||
            detalle.nombre ||
            "Producto";

        producto.appendChild(
            crearElemento(
                "div",
                nombreProducto,
                "admin-producto-nombre"
            )
        );

        const cantidad = Number(detalle.cantidad || 1);

        const precioUnitario = Number(
            detalle.precioUnitario ?? detalle.precio ?? 0
        );

        producto.appendChild(
            crearElemento(
                "p",
                "Cantidad: " + cantidad +
                " | Precio por unidad: " +
                dineroAdmin(precioUnitario)
            )
        );

        // Ingredientes
        const ingredientes = Array.isArray(detalle.ingredientes)
            ? detalle.ingredientes
            : [];

        if (ingredientes.length > 0) {

            const bloque = document.createElement("div");
            bloque.className = "admin-ingredientes";

            bloque.appendChild(
                crearElemento(
                    "h5",
                    "🧀 Ingredientes seleccionados"
                )
            );

            const lista = document.createElement("ul");

            ingredientes.forEach(ingrediente => {

                lista.appendChild(
                    crearElemento("li", String(ingrediente))
                );

            });

            bloque.appendChild(lista);
            producto.appendChild(bloque);

        } else {

            producto.appendChild(
                crearElemento(
                    "p",
                    "Sin ingredientes adicionales."
                )
            );

        }

        tarjeta.appendChild(producto);

    });


    // =====================================
    // TOTALES
    // =====================================

    const subtotal = Number(pedido.subtotal || 0);
    const propina = Number(pedido.propina || 0);
    const total = Number(pedido.total || 0);

    tarjeta.appendChild(
        crearElemento(
            "p",
            "Subtotal: " + dineroAdmin(subtotal)
        )
    );

    tarjeta.appendChild(
        crearElemento(
            "p",
            "Propina: " + dineroAdmin(propina)
        )
    );

    tarjeta.appendChild(
        crearElemento(
            "p",
            "Total: " + dineroAdmin(total),
            "admin-total"
        )
    );


    // =====================================
    // CONTROLES DE ESTADO
    // =====================================

    const controles = document.createElement("div");
    controles.className = "admin-controles";

    const selector = document.createElement("select");

    const estados = [
        "Pendiente",
        "Preparando",
        "Listo",
        "Entregado"
    ];

    estados.forEach(nombreEstado => {

        const opcion = document.createElement("option");

        opcion.value = nombreEstado;
        opcion.textContent = nombreEstado;

        if (
            normalizarEstado(nombreEstado) ===
            normalizarEstado(estadoTexto)
        ) {
            opcion.selected = true;
        }

        selector.appendChild(opcion);

    });

    const boton = crearElemento(
        "button",
        "Guardar estado",
        "admin-boton"
    );

    boton.type = "button";

    const mensaje = crearElemento(
        "p",
        "",
        "admin-mensaje"
    );

    boton.addEventListener("click", function () {

        guardarEstado(
            pedido,
            selector.value,
            mensaje
        );

    });

    controles.append(selector, boton);

    tarjeta.append(controles, mensaje);

    document.getElementById("listaPedidos")
        .appendChild(tarjeta);

}


// =====================================
// FORMATO DE DINERO
// =====================================

function dineroAdmin(cantidad) {

    return "$" + Number(cantidad || 0).toFixed(2);

}


// =====================================
// GUARDAR CAMBIO DE ESTADO
// =====================================

function guardarEstado(pedido, nuevoEstado, mensaje) {

    const historial = obtenerHistorial();

    const identificador = pedido.id ?? pedido.pedidoId;

    const indice = historial.findIndex(item => {

        return String(item.id ?? item.pedidoId) ===
            String(identificador);

    });

    if (indice === -1) {

        mensaje.textContent = "No se encontró el pedido.";
        mensaje.style.color = "red";

        return;

    }

    historial[indice].estado = nuevoEstado;

    try {

        localStorage.setItem(
            "historialPedidos",
            JSON.stringify(historial)
        );

    } catch (error) {

        mensaje.textContent = "No se pudo guardar el cambio.";
        mensaje.style.color = "red";

        console.error(error);

        return;

    }

    cargarPedidos();

}


// =====================================
// ACTUALIZAR CUANDO CAMBIE OTRA PESTAÑA
// =====================================

window.addEventListener("storage", function (evento) {

    if (evento.key === "historialPedidos") {
        cargarPedidos();
    }

});
