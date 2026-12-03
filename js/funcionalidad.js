// Recoge el usuario del formulario de entrada y lo envía a la página principal en la URL.
function acceder() {
    // recuperar el valor de la caja de texto
    let usuario = document.getElementById("usuario").value;
    // acceder a otra página para ello utilizamos el BOM
    window.location.href = "contenido/principal.html?usuario=" + encodeURIComponent(usuario);
}

// Lee el usuario de la URL; si no existe, usa "invitado".
function obtenerUsuario() {
    const parametros = new URLSearchParams(window.location.search);
    return parametros.get("usuario") || "invitado";
}

// Crea la clave de localStorage donde se guarda la lista global del usuario actual.
function claveTareas() {
    return "tareas_" + obtenerUsuario();
}

// Crea la clave de localStorage independiente para las tareas diarias del usuario.
function claveTareasDia() {
    return "tareasDia_" + obtenerUsuario();
}

// Evita inicializar dos veces la página, ya que se llama desde onload y DOMContentLoaded.
let paginaCargada = false;
// Mantiene el día activo del calendario y lo normaliza al comienzo del día.
let diaSeleccionado = new Date();
diaSeleccionado.setHours(0, 0, 0, 0);

// Prepara el saludo, muestra la lista global e inicia el calendario.
function cargarUsuario() {
    if (paginaCargada) return;
    paginaCargada = true;

    const usuario = obtenerUsuario();
    const mensaje = document.getElementById("mensaje");
    mensaje.replaceChildren(
        "Hola ",
        Object.assign(document.createElement("span"), {
            className: "nombre-usuario",
            textContent: usuario
        }),
        ", las tareas son:"
    );
    mostrarTareas();
    iniciarCalendario();
}

// Recupera de localStorage las tareas globales del usuario como un array.
function obtenerTareas() {
    return JSON.parse(localStorage.getItem(claveTareas())) || [];
}

// Convierte el array de tareas globales a JSON y lo guarda en localStorage.
function guardarTareas(tareas) {
    localStorage.setItem(claveTareas(), JSON.stringify(tareas));
}

// Recupera las tareas diarias, agrupadas en un objeto cuyas claves son fechas.
function obtenerTareasDia() {
    return JSON.parse(localStorage.getItem(claveTareasDia())) || {};
}

// Guarda el objeto de tareas diarias en localStorage.
function guardarTareasDia(tareas) {
    localStorage.setItem(claveTareasDia(), JSON.stringify(tareas));
}

// Dibuja la lista global, incluyendo la fecha y los controles de edición y borrado.
function mostrarTareas() {
    const lista = document.getElementById("listaTareas");
    const tareas = obtenerTareas();
    lista.replaceChildren();

    if (tareas.length === 0) {
        const mensaje = document.createElement("p");
        mensaje.textContent = "No hay tareas pendientes";
        lista.appendChild(mensaje);
        return;
    }

    tareas.forEach((tarea, indice) => {
        const li = document.createElement("li");
        const contenido = document.createElement("span");
        contenido.textContent = tarea.texto + " - ";

        const fecha = document.createElement("strong");
        fecha.textContent = tarea.fecha;
        contenido.appendChild(fecha);

        const botones = document.createElement("div");
        botones.classList.add("botones-tarea");

        const botonEditar = document.createElement("button");
        botonEditar.textContent = "Editar";
        botonEditar.type = "button";
        botonEditar.classList.add("boton-tarea");

        const botonEliminar = document.createElement("button");
        botonEliminar.textContent = "Eliminar";
        botonEliminar.type = "button";
        botonEliminar.classList.add("boton-tarea");

        // La tarea se edita en línea mediante un textarea.
        botonEditar.addEventListener("click", () => {
            // Sustituye el contenido de la tarea por un textarea, sin abrir otra ventana.
            const cajaEdicion = document.createElement("textarea");
            cajaEdicion.value = tarea.texto;

            const botonesEdicion = document.createElement("div");
            botonesEdicion.classList.add("botones-tarea");

            const botonGuardar = document.createElement("button");
            botonGuardar.textContent = "Guardar";
            botonGuardar.type = "button";
            botonGuardar.classList.add("boton-tarea");

            const botonCancelar = document.createElement("button");
            botonCancelar.textContent = "Cancelar";
            botonCancelar.type = "button";
            botonCancelar.classList.add("boton-tarea");

            botonesEdicion.append(botonGuardar, botonCancelar);
            li.replaceChildren(cajaEdicion, botonesEdicion);
            cajaEdicion.focus();

            botonGuardar.addEventListener("click", () => {
                // No permite guardar texto vacío; si está vacío, devuelve el foco al editor.
                const textoNuevo = cajaEdicion.value.trim();
                if (textoNuevo === "") {
                    cajaEdicion.focus();
                    return;
                }
                // Actualiza el elemento correspondiente y registra cuándo se editó.
                const tareasActualizadas = obtenerTareas();
                tareasActualizadas[indice].texto = textoNuevo;
                tareasActualizadas[indice].fecha = new Date().toLocaleString();
                guardarTareas(tareasActualizadas);
                mostrarTareas();
            });

            botonCancelar.addEventListener("click", mostrarTareas);
        });

        botonEliminar.addEventListener("click", () => {
            const tareasActualizadas = obtenerTareas();
            tareasActualizadas.splice(indice, 1);
            guardarTareas(tareasActualizadas);
            mostrarTareas();
        });

        botones.append(botonEditar, botonEliminar);
        li.append(contenido, botones);
        lista.appendChild(li);
    });
}

// Valida el formulario global, añade la tarea con fecha y actualiza la lista.
function agregarTarea() {
    const cajaTarea = document.getElementById("tarea");
    const texto = cajaTarea.value.trim();
    if (texto === "") return;

    const tareas = obtenerTareas();
    tareas.push({ texto: texto, fecha: new Date().toLocaleString() });
    guardarTareas(tareas);
    mostrarTareas();
    cajaTarea.value = "";
    cajaTarea.focus();
}

// Devuelve una fecha como AAAA-MM-DD usando la fecha local del navegador.
function fechaISO(fecha) {
    return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;
}

// Conecta la navegación semanal y el formulario que añade tareas al día activo.
function iniciarCalendario() {
    const anterior = document.getElementById("semanaAnterior");
    const siguiente = document.getElementById("semanaSiguiente");
    const formulario = document.getElementById("formularioDia");

    anterior.addEventListener("click", () => cambiarSemana(-7));
    siguiente.addEventListener("click", () => cambiarSemana(7));
    formulario.addEventListener("submit", evento => {
        evento.preventDefault();
        const caja = document.getElementById("tareaDia");
        const texto = caja.value.trim();
        if (texto === "") return;

        const tareas = obtenerTareasDia();
        // Usa la fecha seleccionada como clave para guardar las tareas de ese día.
        const clave = fechaISO(diaSeleccionado);
        if (!tareas[clave]) tareas[clave] = [];
        tareas[clave].push({ texto: texto });
        guardarTareasDia(tareas);
        caja.value = "";
        mostrarTareasDia();
    });
    mostrarCalendario();
}

// Desplaza el día seleccionado siete días y vuelve a dibujar el calendario.
function cambiarSemana(numeroDias) {
    diaSeleccionado.setDate(diaSeleccionado.getDate() + numeroDias);
    mostrarCalendario();
}

// Calcula y representa la semana de lunes a domingo, el mes y el día seleccionado.
function mostrarCalendario() {
    const tira = document.getElementById("diasSemana");
    const inicioSemana = new Date(diaSeleccionado);
    const desplazamiento = (inicioSemana.getDay() + 6) % 7;
    inicioSemana.setDate(inicioSemana.getDate() - desplazamiento);

    const finSemana = new Date(inicioSemana);
    finSemana.setDate(finSemana.getDate() + 6);
    const titulo = document.getElementById("tituloCalendario");
    if (inicioSemana.getMonth() === finSemana.getMonth()) {
        titulo.textContent = inicioSemana.toLocaleDateString("es-ES", { month: "long", year: "numeric" });
    } else {
        titulo.textContent = `${inicioSemana.toLocaleDateString("es-ES", { month: "long" })} – ${finSemana.toLocaleDateString("es-ES", { month: "long", year: "numeric" })}`;
    }

    tira.replaceChildren();
    const hoy = fechaISO(new Date());
    const seleccionada = fechaISO(diaSeleccionado);

    for (let i = 0; i < 7; i++) {
        const fecha = new Date(inicioSemana);
        fecha.setDate(inicioSemana.getDate() + i);
        const boton = document.createElement("button");
        boton.type = "button";
        boton.classList.add("dia-semana");
        if (fechaISO(fecha) === seleccionada) boton.classList.add("seleccionado");
        if (fechaISO(fecha) === hoy) boton.classList.add("hoy");

        const letra = document.createElement("span");
        letra.classList.add("letra");
        letra.textContent = fecha.toLocaleDateString("es-ES", { weekday: "short" }).replace(".", "").slice(0, 1);
        const numero = document.createElement("span");
        numero.classList.add("numero");
        numero.textContent = fecha.getDate();
        boton.append(letra, numero);
        boton.setAttribute("aria-label", fecha.toLocaleDateString("es-ES", { dateStyle: "full" }));
        boton.addEventListener("click", () => {
            diaSeleccionado = fecha;
            mostrarCalendario();
        });
        tira.appendChild(boton);
    }

    document.getElementById("tituloDia").textContent = diaSeleccionado.toLocaleDateString("es-ES", {
        weekday: "long", day: "numeric", month: "long", year: "numeric"
    });
    mostrarTareasDia();
}

// Dibuja las tareas del día activo y sus controles para editar o eliminar.
function mostrarTareasDia() {
    const lista = document.getElementById("listaTareasDia");
    const clave = fechaISO(diaSeleccionado);
    const tareas = obtenerTareasDia()[clave] || [];
    lista.replaceChildren();

    if (tareas.length === 0) {
        const mensaje = document.createElement("li");
        mensaje.textContent = "No hay tareas para este día";
        lista.appendChild(mensaje);
        return;
    }

    tareas.forEach((tarea, indice) => {
        const li = document.createElement("li");
        const contenido = document.createElement("span");
        contenido.textContent = tarea.texto;
        li.appendChild(contenido);

        const botones = document.createElement("div");
        botones.classList.add("botones-tarea");
        const botonEditar = document.createElement("button");
        botonEditar.type = "button";
        botonEditar.textContent = "Editar";
        botonEditar.classList.add("boton-tarea");
        const botonEliminar = document.createElement("button");
        botonEliminar.type = "button";
        botonEliminar.textContent = "Eliminar";
        botonEliminar.classList.add("boton-tarea");

        // La tarea se edita en línea mediante un textarea.
        botonEditar.addEventListener("click", () => {
            // Sustituye el contenido de la tarea por un textarea, sin abrir otra ventana.
            const cajaEdicion = document.createElement("textarea");
            cajaEdicion.value = tarea.texto;
            const botonesEdicion = document.createElement("div");
            botonesEdicion.classList.add("botones-tarea");
            const botonGuardar = document.createElement("button");
            botonGuardar.type = "button";
            botonGuardar.textContent = "Guardar";
            botonGuardar.classList.add("boton-tarea");
            const botonCancelar = document.createElement("button");
            botonCancelar.type = "button";
            botonCancelar.textContent = "Cancelar";
            botonCancelar.classList.add("boton-tarea");
            botonesEdicion.append(botonGuardar, botonCancelar);
            li.replaceChildren(cajaEdicion, botonesEdicion);
            cajaEdicion.focus();

            botonGuardar.addEventListener("click", () => {
                const nuevoTexto = cajaEdicion.value.trim();
                if (nuevoTexto === "") {
                    cajaEdicion.focus();
                    return;
                }
                const todas = obtenerTareasDia();
                todas[clave][indice].texto = nuevoTexto;
                guardarTareasDia(todas);
                mostrarTareasDia();
            });
            botonCancelar.addEventListener("click", mostrarTareasDia);
        });

        botonEliminar.addEventListener("click", () => {
            const todas = obtenerTareasDia();
            todas[clave].splice(indice, 1);
            if (todas[clave].length === 0) delete todas[clave];
            guardarTareasDia(todas);
            mostrarTareasDia();
        });

        botones.append(botonEditar, botonEliminar);
        li.appendChild(botones);
        lista.appendChild(li);
    });
}

// Inicia la aplicación cuando el documento HTML ya está preparado.
window.addEventListener("DOMContentLoaded", cargarUsuario);


