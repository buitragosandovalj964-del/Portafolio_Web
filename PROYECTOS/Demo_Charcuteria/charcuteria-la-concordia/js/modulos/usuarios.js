/**
 * Módulo 10: Usuarios y Permisos (Demostrativo).
 * NOTA: Esta interfaz es demostrativa; la autenticación y autorización real
 * se implementarán en el backend con Spring Security.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Modulos = App.Modulos || {};

  const PERMISOS_POR_ROL = {
    Administrador: ['Acceso total a todos los módulos', 'Cierre y apertura de caja', 'Descuentos y ajustes de inventario', 'Gestión de usuarios y reportes'],
    Vendedor: ['Crear y consultar pedidos', 'Registrar ventas', 'Consultar catálogo de productos y clientes'],
    Cajero: ['Abrir y cerrar caja', 'Registrar ingresos, egresos y gastos', 'Registrar ventas y abonos'],
    Bodega: ['Consultar pedidos en preparación', 'Registrar entradas, salidas y ajustes de inventario', 'Control de lotes y vencimientos'],
    Contador: ['Consultar ventas, compras y caja', 'Gestionar cuentas por cobrar y pagar', 'Exportar reportes financieros']
  };

  function renderizar(contenedor) {
    const { icono, escaparHtml, etiquetaEstado, refrescarIconos } = App.Utilidades.DOM;
    const estado = App.Datos.Almacen.cargarEstado();
    const usuarios = estado.usuarios;

    contenedor.innerHTML = `
      <div class="cabecera-modulo">
        <div class="cabecera-modulo-info">
          <h2>Usuarios y Permisos</h2>
          <p>Administra los perfiles operativos del negocio y revisa los permisos asignados a cada rol.</p>
        </div>
        <div class="acciones-modulo">
          <button type="button" class="btn btn-primario" id="btn-nuevo-usuario">
            ${icono('user-plus')} Nuevo usuario
          </button>
        </div>
      </div>

      <div class="aviso-banner info">
        ${icono('shield-alert')}
        <div>
          <strong>Modo Demostración:</strong> Esta pantalla muestra la estructura visual de roles y usuarios.
          No implementa autenticación ni seguridad real; el control de acceso definitivo se implementará en el servidor con <strong>Spring Security</strong>.
        </div>
      </div>

      <div class="tarjeta" style="margin-bottom:22px;">
        <div class="tarjeta-cabecera">
          <h3 class="tarjeta-titulo">${icono('users')} Equipo registrado</h3>
        </div>
        <div class="tabla-contenedor">
          <table class="tabla-datos">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              ${usuarios
                .map(
                  (u) => `
                <tr>
                  <td class="negrita">
                    ${escaparHtml(u.nombre)}
                    ${u.id === estado.usuarioActivoId ? '<span class="etiqueta etiqueta-rosado" style="margin-left:6px;">Activo en vista</span>' : ''}
                  </td>
                  <td>${escaparHtml(u.correo)}</td>
                  <td><span class="etiqueta etiqueta-info">${escaparHtml(u.rol)}</span></td>
                  <td>${etiquetaEstado(u.estado)}</td>
                  <td>
                    <button type="button" class="btn btn-sm btn-contorno btn-usar-perfil" data-id="${u.id}">
                      Simular vista como usuario
                    </button>
                  </td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="tarjeta">
        <div class="tarjeta-cabecera">
          <h3 class="tarjeta-titulo">${icono('key-round')} Matriz de permisos por rol</h3>
        </div>
        <div class="tarjeta-cuerpo">
          <div class="grid-kpis" style="margin-bottom:0;">
            ${Object.entries(PERMISOS_POR_ROL)
              .map(
                ([rol, perms]) => `
              <div class="tarjeta-kpi">
                <div class="negrita" style="color:var(--color-primario); font-size:1rem;">${escaparHtml(rol)}</div>
                <ul style="padding-left:18px; font-size:0.83rem; color:var(--color-texto-secundario); display:flex; flex-direction:column; gap:4px;">
                  ${perms.map((p) => `<li>${escaparHtml(p)}</li>`).join('')}
                </ul>
              </div>`
              )
              .join('')}
          </div>
        </div>
      </div>
    `;

    contenedor.querySelector('#btn-nuevo-usuario').addEventListener('click', abrirModalUsuario);
    contenedor.querySelectorAll('.btn-usar-perfil').forEach((btn) =>
      btn.addEventListener('click', () => {
        estado.usuarioActivoId = btn.dataset.id;
        App.Datos.Almacen.guardarEstado(estado);
        App.Navegacion.actualizarUsuarioTopbar();
        App.Utilidades.Notificaciones.info('Perfil activo en pantalla actualizado.');
        renderizar(contenedor);
      })
    );

    refrescarIconos();
  }

  function abrirModalUsuario() {
    const div = document.createElement('div');
    div.innerHTML = `
      <div class="formulario-grid">
        <div class="campo-formulario ancho-completo">
          <label>Nombre completo <span class="obligatorio">*</span></label>
          <input type="text" id="usr-nombre" placeholder="Ej: María Fernanda López">
        </div>
        <div class="campo-formulario">
          <label>Correo electrónico <span class="obligatorio">*</span></label>
          <input type="email" id="usr-correo" placeholder="correo@laconcordia.co">
        </div>
        <div class="campo-formulario">
          <label>Rol</label>
          <select id="usr-rol">
            ${Object.keys(PERMISOS_POR_ROL).map((r) => `<option value="${r}">${r}</option>`).join('')}
          </select>
        </div>
      </div>
    `;

    App.Utilidades.Modales.abrirModal({
      titulo: 'Agregar Usuario (Demo)',
      contenido: div,
      botones: [
        { texto: 'Cancelar', clase: 'btn btn-contorno', alHacerClic: App.Utilidades.Modales.cerrarModal },
        {
          texto: 'Guardar usuario',
          clase: 'btn btn-primario',
          alHacerClic: () => {
            const nombre = div.querySelector('#usr-nombre').value.trim();
            const correo = div.querySelector('#usr-correo').value.trim();
            const rol = div.querySelector('#usr-rol').value;

            if (!App.Utilidades.Validaciones.esTextoValido(nombre) || !App.Utilidades.Validaciones.esCorreoValido(correo)) {
              App.Utilidades.Notificaciones.error('Ingrese un nombre y un correo válidos.');
              return;
            }
            const estado = App.Datos.Almacen.cargarEstado();
            estado.usuarios.push({
              id: App.Datos.Almacen.generarId('usr'),
              nombre,
              correo,
              rol,
              estado: 'Activo'
            });
            App.Datos.Almacen.guardarEstado(estado);
            App.Utilidades.Modales.cerrarModal();
            App.Utilidades.Notificaciones.exito('Usuario agregado a la demostración.');
            App.Navegacion.recargarVistaActual();
          }
        }
      ]
    });
  }

  App.Modulos.Usuarios = { renderizar };
})(window);
