// Configuración de la app. Este archivo queda público en GitHub, así que acá no va nada secreto.
// El PIN y las claves de TMDB y OMDb van en el Apps Script (apps-script/Code.gs), que queda en tu cuenta de Google.
window.APP_CONFIG = {
  // Pegá acá la URL de tu Apps Script (termina en /exec).
  // Si queda vacía, la app arranca en modo demo con datos de ejemplo guardados solo en ese celular.
  SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbxgCo87BgFYTppJecqUU-PBZVsPDYfHbnpOain0YVfpiiTqFHm2P4YMxwWuUfIi4wtOCA/exec',

  // Nombres que se muestran en los puntajes. El Apps Script puede pisarlos.
  PERSONA_A: 'Gise',
  PERSONA_B: 'Leo',

  // País para «Dónde verla» (código de dos letras: AR Argentina, UY Uruguay).
  PAIS: 'AR',

  // Opciones de «Dónde la vimos». Podés sumar o sacar las que quieras.
  PLATAFORMAS: ['Netflix', 'Prime Video', 'Disney+', 'Max', 'Apple TV+', 'Paramount+', 'Mercado Play', 'YouTube', 'Cine', 'Otra']
};
