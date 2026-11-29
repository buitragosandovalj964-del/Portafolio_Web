import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './estilos/index.css';
import App from './App.jsx';
import { ProveedorSesion } from './contexto/ContextoSesion.jsx';
import { ProveedorNotificaciones } from './componentes/ui/Notificaciones.jsx';

createRoot(document.getElementById('raiz')).render(
  <StrictMode>
    <BrowserRouter>
      <ProveedorNotificaciones>
        <ProveedorSesion>
          <App />
        </ProveedorSesion>
      </ProveedorNotificaciones>
    </BrowserRouter>
  </StrictMode>,
);
