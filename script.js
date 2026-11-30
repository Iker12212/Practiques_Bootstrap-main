const formulario = document.getElementById("formulari");
const provincia = document.getElementById("provincia");
const municipio = document.getElementById("municipio");
const municipiosPorProvincia = {
  barcelona: ["Barcelona", "Badalona", "L'Hospitalet", "Sabadell"],
  girona: ["Girona", "Figueres", "Blanes", "Olot"],
  lleida: ["Lleida", "Balaguer", "Tàrrega", "Mollerussa"],
  tarragona: ["Tarragona", "Reus", "Tortosa", "Salou"]
};
const campos = [
  "nom",
  "apellidos",
  "dni",
  "fechaNacimiento",
  "provincia",
  "municipio",
  "email",
  "contrasena",
  "confirmarContrasena",
  "terminos"
].map(id => document.getElementById(id));

function mostrarEstado(campo, mensaje) {
  campo.classList.toggle("is-invalid", mensaje !== "");
  campo.classList.toggle("is-valid", mensaje === "");

  const error = document.getElementById(campo.id + "-error");
  error.textContent = mensaje;
  error.classList.toggle("d-block", mensaje !== "");
}

function validarDni(valor) {
  const letras = "TRWAGMYFPDXBNJZSQVHLCKE";
  let documento = valor.trim().toUpperCase();
  documento = documento.replace(/^X/, "0").replace(/^Y/, "1").replace(/^Z/, "2");
  const coincidencia = /^(\d{8})([A-Z])$/.exec(documento);

  return coincidencia !== null &&
    letras[parseInt(coincidencia[1], 10) % 23] === coincidencia[2];
}

function validarCampo(campo) {
  const valor = campo.value.trim();
  let mensaje = "";

  switch (campo.id) {
    case "nom":
    case "apellidos":
      if (valor === "") mensaje = "Este campo es obligatorio.";
      break;
    case "dni":
      if (!validarDni(valor)) mensaje = "Escribe un DNI o NIE válido.";
      break;
    case "fechaNacimiento":
      if (valor === "") {
        mensaje = "Indica tu fecha de nacimiento.";
      } else {
        const fecha = new Date(valor + "T00:00:00");
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);

        if (fecha > hoy) {
          mensaje = "La fecha no puede ser futura.";
        } else {
          let edad = hoy.getFullYear() - fecha.getFullYear();
          if (
            hoy.getMonth() < fecha.getMonth() ||
            (hoy.getMonth() === fecha.getMonth() && hoy.getDate() < fecha.getDate())
          ) {
            edad--;
          }
          if (edad < 18) mensaje = "Debes tener al menos 18 años.";
        }
      }
      break;
    case "provincia":
      if (valor === "") mensaje = "Elige una provincia.";
      break;
    case "municipio":
      if (valor === "") mensaje = "Elige un municipio.";
      break;
    case "email":
      if (valor === "") {
        mensaje = "Indica tu correo electrónico.";
      } else if (!campo.validity.valid) {
        mensaje = "Escribe un correo electrónico válido.";
      }
      break;
    case "contrasena":
      if (!/^(?=.*[A-Z])(?=.*\d).{8,}$/.test(campo.value)) {
        mensaje = "Usa al menos 8 caracteres, una mayúscula y un número.";
      }
      break;
    case "confirmarContrasena":
      if (campo.value === "") {
        mensaje = "Confirma tu contraseña.";
      } else if (campo.value !== document.getElementById("contrasena").value) {
        mensaje = "Las contraseñas no coinciden.";
      }
      break;
    case "terminos":
      if (!campo.checked) mensaje = "Debes aceptar los términos y condiciones.";
      break;
  }

  mostrarEstado(campo, mensaje);
  return mensaje === "";
}

function validarGenero() {
  const opciones = formulario.querySelectorAll('input[name="genero"]');
  const seleccionado = formulario.querySelector('input[name="genero"]:checked');
  const error = document.getElementById("genero-error");
  const mensaje = seleccionado ? "" : "Elige una opción.";

  opciones.forEach(opcion => {
    opcion.classList.toggle("is-invalid", mensaje !== "");
    opcion.classList.toggle("is-valid", mensaje === "");
  });
  error.textContent = mensaje;
  error.classList.toggle("d-block", mensaje !== "");
  return mensaje === "";
}

function cargarMunicipios() {
  municipio.innerHTML = '<option value="" selected>Elige un municipio</option>';

  const lista = municipiosPorProvincia[provincia.value] || [];
  lista.forEach(nombre => {
    const opcion = document.createElement("option");
    opcion.value = nombre;
    opcion.textContent = nombre;
    municipio.appendChild(opcion);
  });

  municipio.disabled = lista.length === 0;
  validarCampo(municipio);
}

function cridaSubmit1(event) {
  event.preventDefault();

  const camposValidos = campos.map(validarCampo).every(Boolean);
  const generoValido = validarGenero();
  if (!camposValidos || !generoValido) {
    formulario.querySelector(".is-invalid").focus();
    return;
  }

  const nombre = document.getElementById("nom").value.trim();
  alert("Hola " + nombre);
  formulario.hidden = true;

  const resultado = document.getElementById("resultado");
  const tarjeta = document.createElement("div");
  tarjeta.className = "card shadow-sm mx-auto my-5";
  tarjeta.style.maxWidth = "650px";

  const contenido = document.createElement("div");
  contenido.className = "card-body";
  const titulo = document.createElement("h2");
  titulo.className = "card-title";
  titulo.textContent = "Registro completado";
  contenido.appendChild(titulo);

  const datos = [
    ["Nombre", nombre + " " + document.getElementById("apellidos").value.trim()],
    ["DNI / NIE", document.getElementById("dni").value.trim()],
    ["Fecha de nacimiento", document.getElementById("fechaNacimiento").value],
    ["Provincia", provincia.options[provincia.selectedIndex].text],
    ["Municipio", municipio.value],
    ["Correo electrónico", document.getElementById("email").value.trim()]
  ];

  datos.forEach(([etiqueta, valor]) => {
    const parrafo = document.createElement("p");
    const nombreDato = document.createElement("strong");
    nombreDato.textContent = etiqueta + ": ";
    parrafo.append(nombreDato, document.createTextNode(valor));
    contenido.appendChild(parrafo);
  });

  tarjeta.appendChild(contenido);
  resultado.appendChild(tarjeta);
}

campos.forEach(campo => {
  campo.addEventListener("input", () => {
    validarCampo(campo);
    if (campo.id === "contrasena") {
      const confirmacion = document.getElementById("confirmarContrasena");
      if (confirmacion.value !== "") validarCampo(confirmacion);
    }
  });
  campo.addEventListener("change", () => validarCampo(campo));
});

provincia.addEventListener("change", cargarMunicipios);
formulario.querySelectorAll('input[name="genero"]').forEach(opcion => {
  opcion.addEventListener("change", validarGenero);
});
formulario.addEventListener("submit", cridaSubmit1);
