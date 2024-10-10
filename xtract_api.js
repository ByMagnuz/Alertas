const api = "https://earthquake.usgs.gov/fdsnws/event/1/query";

// Datos que extraemos
const params = {
  format: "geojson",
  starttime: new Date().toISOString().split('T'), 
  minmagnitude: 5.5,
  latitude: 19.295388, 
  longitude: -99.640192,
  maxradiuskm: 400,
  orderby: "time"
};

// Consulta de datos
const queryString = Object.keys(params)
  .map(key => key + "=" + encodeURIComponent(params[key]))
  .join("&");

// Peticiones
fetch(api + "?" + queryString)
  .then(response => response.json())
  .then(data => {
    console.log(data);
  })
  .catch(error => {
    console.error("Error:", error);
  });
