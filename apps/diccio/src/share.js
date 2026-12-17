export const invite = {
  title: 'Diccio de latido.ch',
  text: 'Estoy aprendiendo alemán con Diccio de latido.ch: palabras de la vida en Suiza, juegos y una ruta para cada día. Es gratis.',
  url: 'https://diccio.latido.ch',
};

export const shareMessage = invite.text + ' ' + invite.url;
const encoded = encodeURIComponent(shareMessage);
export const whatsappUrl = 'https://wa.me/?text=' + encoded;
export const emailUrl = 'mailto:?subject=' + encodeURIComponent('Aprende alemán con Diccio') + '&body=' + encoded;
