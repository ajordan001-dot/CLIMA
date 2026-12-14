// ClimaFácil
// Uso la API de Open-Meteo para consultar el clima
 
// Elementos del HTML que voy a usar
var formulario = document.getElementById("searchForm");
var campoCiudad = document.getElementById("cityInput");
var botonBuscar = document.getElementById("searchBtn");
var alerta = document.getElementById("alertBox");
var cargando = document.getElementById("loadingSpinner");
var seccionClima = document.getElementById("currentWeatherSection");
var seccionPronostico = document.getElementById("forecastSection");
var tarjetas = document.getElementById("forecastGrid");
 
// Activar el tooltip y los popovers de Bootstrap
new bootstrap.Tooltip(botonBuscar, { trigger: "hover" });
new bootstrap.Popover(document.getElementById("humidityBtn"));
new bootstrap.Popover(document.getElementById("windBtn"));
 
// Aquí guardo los tooltips de las tarjetas
var tooltipsTarjetas = [];
 
// Cuando el usuario da clic en Buscar
formulario.addEventListener("submit", function (evento) {
  evento.preventDefault(); // para que no se recargue la página
 
  var ciudad = campoCiudad.value.trim();
 
  if (ciudad === "") {
    mostrarAlerta("Escribe el nombre de una ciudad.");
  } else {
    buscarClima(ciudad);
  }
});
 
function mostrarAlerta(mensaje) {
  alerta.textContent = mensaje;
  alerta.classList.remove("d-none");
}
 
// Según el número que manda la API, regreso el ícono
function obtenerIcono(codigo) {
  if (codigo === 0) {
    return "☀️";
  } else if (codigo <= 2) {
    return "⛅";
  } else if (codigo <= 48) {
    return "☁️";
  } else if (codigo >= 71 && codigo <= 77) {
    return "❄️";
  } else if (codigo >= 95) {
    return "⛈️";
  } else {
    return "🌧️";
  }
}
 
// Lo mismo pero con la descripción
function obtenerDescripcion(codigo) {
  if (codigo === 0) {
    return "Despejado";
  } else if (codigo <= 2) {
    return "Parcialmente nublado";
  } else if (codigo <= 48) {
    return "Nublado o con niebla";
  } else if (codigo >= 71 && codigo <= 77) {
    return "Nieve";
  } else if (codigo >= 95) {
    return "Tormenta";
  } else {
    return "Lluvia";
  }
}
 
// Función principal para buscar el clima
async function buscarClima(ciudad) {
  // Oculto lo anterior y muestro que está cargando
  alerta.classList.add("d-none");
  seccionClima.classList.add("d-none");
  seccionPronostico.classList.add("d-none");
  cargando.classList.remove("d-none");
  cargando.classList.add("d-flex");
 
  try {
    // Paso 1: buscar las coordenadas de la ciudad
    var urlCiudad = "https://geocoding-api.open-meteo.com/v1/search?count=1&language=es&name=" + encodeURIComponent(ciudad);
    var respuestaCiudad = await fetch(urlCiudad);
    var datosCiudad = await respuestaCiudad.json();
 
    if (!datosCiudad.results) {
      mostrarAlerta("No encontramos esa ciudad. Revisa cómo está escrita.");
    } else {
      var lugar = datosCiudad.results[0];
 
      // Paso 2: pedir el clima con esas coordenadas
      var urlClima = "https://api.open-meteo.com/v1/forecast?latitude=" + lugar.latitude +
        "&longitude=" + lugar.longitude +
        "&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m" +
        "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
        "&timezone=auto&forecast_days=5";
      var respuestaClima = await fetch(urlClima);
      var datosClima = await respuestaClima.json();
 
      mostrarClimaActual(lugar, datosClima.current);
      mostrarPronostico(datosClima.daily);
    }
  } catch (error) {
    mostrarAlerta("No se pudo consultar el clima. Revisa tu internet.");
  }
 
  // Quito el indicador de carga
  cargando.classList.remove("d-flex");
  cargando.classList.add("d-none");
}
 
function mostrarClimaActual(lugar, actual) {
  document.getElementById("locationName").textContent = lugar.name + ", " + lugar.country_code;
  document.getElementById("currentDate").textContent = new Date().toLocaleDateString("es-MX");
  document.getElementById("currentIcon").textContent = obtenerIcono(actual.weather_code);
  document.getElementById("currentTemp").textContent = Math.round(actual.temperature_2m) + "°C";
  document.getElementById("currentDescription").textContent = obtenerDescripcion(actual.weather_code);
  document.getElementById("humidityValue").textContent = actual.relative_humidity_2m + "%";
  document.getElementById("windValue").textContent = Math.round(actual.wind_speed_10m) + " km/h";
 
  seccionClima.classList.remove("d-none");
}
 
function mostrarPronostico(diario) {
  // Borro las tarjetas de la búsqueda anterior
  for (var j = 0; j < tooltipsTarjetas.length; j++) {
    tooltipsTarjetas[j].dispose();
  }
  tooltipsTarjetas = [];
  tarjetas.innerHTML = "";
 
  // Creo una tarjeta por cada día
  for (var i = 0; i < 5; i++) {
    var fecha = new Date(diario.time[i] + "T12:00:00");
    var dia = fecha.toLocaleDateString("es-MX", { weekday: "long" });
 
    if (i === 0) {
      dia = "Hoy";
    } else if (i === 1) {
      dia = "Mañana";
    }
 
    var columna = document.createElement("div");
    columna.className = "col";
    columna.innerHTML =
      '<div class="card forecast-card text-center h-100" tabindex="0">' +
        '<div class="card-body">' +
          '<h3 class="h6 fw-bold text-capitalize">' + dia + '</h3>' +
          '<div class="forecast-icon">' + obtenerIcono(diario.weather_code[i]) + '</div>' +
          '<p class="mb-0">' + Math.round(diario.temperature_2m_max[i]) + '° / ' +
          Math.round(diario.temperature_2m_min[i]) + '°</p>' +
        '</div>' +
      '</div>';
    tarjetas.appendChild(columna);
 
    var tooltip = new bootstrap.Tooltip(columna.firstChild, {
      title: obtenerDescripcion(diario.weather_code[i])
    });
    tooltipsTarjetas.push(tooltip);
  }
 
  seccionPronostico.classList.remove("d-none");
}
 
