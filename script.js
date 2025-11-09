let habitaciones = [];

function inicializarHabitaciones() {
    const guardadas = JSON.parse(localStorage.getItem("habitaciones"));
    if (guardadas && guardadas.length) {
        habitaciones = guardadas;
    } else {
        habitaciones = Array.from(document.querySelectorAll('.room')).map(div => ({
            id: parseInt(div.dataset.id),
            nombre: div.querySelector('h3').textContent,
            estado: "libre",
            horaFin: null,
            precio: parseInt(div.dataset.precio)
        }));
        guardarDatos();
    }
}

function guardarDatos() {
    localStorage.setItem("habitaciones", JSON.stringify(habitaciones));
}

function actualizarUI() {
    const contenedor = document.getElementById("listaHabitaciones");
    if (!contenedor) return;

    contenedor.innerHTML = ""; 

    habitaciones.forEach(h => {
        const div = document.createElement("div");
        div.classList.add("room");
        if (h.estado === "ocupado") div.classList.add("ocupada");
        div.dataset.id = h.id;
        div.dataset.precio = h.precio;

        div.innerHTML = `
            <h3>${h.nombre}</h3>
            <p>${h.estado === "ocupado" ? "Ocupada" : "Libre"}</p>
            <button class="btn-ocupar">Ocupar</button>
            <button class="btn-desocupar">Desocupar</button><br>
            <input type="time" id="hora-${h.id}" value="${h.horaFin || ""}">
        `;

        const btnOcupar = div.querySelector(".btn-ocupar");
        const btnDesocupar = div.querySelector(".btn-desocupar");

        btnOcupar.addEventListener("click", function (e) {
            ocupar(h.id);
        });

        btnDesocupar.addEventListener("click", function (e) {
            desocupar(h.id);
        });

        contenedor.appendChild(div);
    });
}


function ocupar(id) {
    const h = habitaciones.find(x => x.id === id);
    if (h.estado === "ocupado") return alert("Esta ocupada");

    const horaInput = document.getElementById(`hora-${id}`);
    if (!horaInput.value) return alert("Selecciona una hora para desocupar");

    h.estado = "ocupado";
    h.horaFin = horaInput.value;
    guardarDatos();
    actualizarUI();
}

function desocupar(id) {
    const h = habitaciones.find(x => x.id === id);
    h.estado = "libre";
    h.horaFin = null;
    guardarDatos();
    actualizarUI();
}

function actualizarReservas() {
    const tbody = document.getElementById("tablaReservas");
    if (!tbody) return;

    tbody.innerHTML = "";
    habitaciones.filter(h => h.estado === "ocupado").forEach(h => {
        const tr = document.createElement("tr");
        tr.innerHTML = `<td>${h.nombre}</td><td>${h.horaFin}</td><td>$${h.precio}</td>`;
        tbody.appendChild(tr);
    });
}

function actualizarEstadisticas() {
    const total = habitaciones.length;
    const ocupadas = habitaciones.filter(h => h.estado === "ocupado").length;
    const libres = total - ocupadas;
    const ingresos = habitaciones.filter(h => h.estado === "ocupado").reduce((sum, h) => sum + h.precio, 0);

    document.getElementById("totalHabitaciones").textContent = `Total de habitaciones: ${total}`;
    document.getElementById("ocupadas").textContent = `Ocupadas: ${ocupadas}`;
    document.getElementById("libres").textContent = `Libres: ${libres}`;
    document.getElementById("totalIngresos").textContent = `Ingresos estimados: $${ingresos}`;
}

setInterval(() => {
    const hora = new Date();
    const horaActual = hora.toTimeString().slice(0, 5);
    let huboCambios = false;

    habitaciones.forEach(h => {
        if (h.estado === "ocupado" && h.horaFin === horaActual) {
            h.estado = "libre";
            h.horaFin = null;
            huboCambios = true;
        }
    });

    if (huboCambios) {
        guardarDatos();

        if (document.getElementById("listaHabitaciones")) actualizarUI();
        if (document.getElementById("tablaReservas")) actualizarReservas();
        if (document.getElementById("totalHabitaciones")) actualizarEstadisticas();
    }
}, 5000);

