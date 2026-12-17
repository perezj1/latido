import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/poppins/latin-300.css';
import '@fontsource/poppins/latin-400.css';
import '@fontsource/poppins/latin-500.css';
import '@fontsource/poppins/latin-600.css';
import '@fontsource/poppins/latin-700.css';
import '@fontsource/poppins/latin-800.css';
import '@fontsource/fraunces/latin-600.css';
import '@fontsource/fraunces/latin-700.css';
import '@fontsource/caveat/latin-700.css';
import './design.css';
import './navigation.css';
import './app.css';
import './notifications.css';
import shell from './shell.html?raw';
import { registerInstallation } from './install.js';
import { trackViewport } from './viewport.js';

registerInstallation();

function Diccio() {
  useEffect(() => {
    const stopTracking = trackViewport();
    import('./runtime.js').catch(() => {
      document.getElementById('vista').innerHTML = '<div class="cuerpo"><img src="/marca/diccio-logo.svg" alt="Diccio"><h1>No hemos podido abrir Diccio</h1><p>Tus palabras siguen guardadas. Vuelve a intentarlo.</p><button class="btn" id="retry-load">Reintentar</button></div>';
      document.getElementById('retry-load').addEventListener('click',()=>location.reload());
    });
    return stopTracking;
  }, []);
  return <div dangerouslySetInnerHTML={{ __html: shell }} />;
}
createRoot(document.getElementById('root')).render(<Diccio />);
