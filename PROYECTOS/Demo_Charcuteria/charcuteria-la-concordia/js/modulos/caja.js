/**
 * Módulo 8: Caja y Cuadre Diario.
 * Fórmula: Dinero esperado = saldo inicial + ingresos en efectivo - egresos en efectivo.
 * No mezcla transferencias con dinero físico de caja.
 */
(function (global) {
  'use strict';

  const App = (global.App = global.App || {});
  App.Modulos = App.Modulos || {};

  function renderizar(contenedor) {
    const { icono, escaparHtml, etiquetaEstado, refrescarIconos } = App.Utilidades.DOM;
    const { formatearMoneda } = App.Utilidades.Formato;

    const resumen = App.Servicios.Caja.obtenerResumenCaja();
    const cierres = App.Servicios.Caja.listarCierres();

    contenedor.innerHTML = `
      <div class="cabecera-modulo">
        <div class="cabecera-modulo-info">
          <h2>Caja y Cuadre Diario</h2>
          <p>Control de dinero físico en caja, ingresos, gastos operativos y arqueo diario.</p>
        </div>
        <div class="acciones-modulo">
          ${
            resumen.abierta
              ? `
              <button type="button" class="btn btn-secundario" id="btn-mov-caja">${icono('plus-circle')} Registrar movimiento / gasto</button>
              <button type="button" class="btn btn-primario" id="btn-cerrar-caja">${icono('lock')} Cerrar caja</button>
              `
              : `<button type="button" class="btn btn-exito" id="btn-abrir-caja">${icono('unlock')} Abrir caja</button>`
          }
        </div>
      </div>

      <div class="panel-estado-caja ${resumen.abierta ? 'abierta' : 'cerrada'}">
        <div>
          <div class="negrita" style="font-size:1.05rem;">
            ${resumen.abierta ? 'Caja Abierta — Turno Activo' : 'Caja Cerrada'}
          </div>
          <div class="texto-tenue" style="font-size:0.84rem;">
            ${
              resumen.abierta
                ? `Apertura: ${escaparHtml(resumen.fechaApertura)} · Responsable: ${escaparHtml(resumen.responsableApertura)}`
                : 'Abre la caja registrando el dinero base inicial para comenzar a recibir movimientos.'
            }
          </div>
        </div>
        <span class="etiqueta ${resumen.abierta ? 'etiqueta-exito' : 'etiqueta-peligro'}">
          ${resumen.abierta ? 'OPERANDO' : 'CERRADA'}
        </span>
      </div>

      <div class="grid-kpis">
        <div class="tarjeta-kpi acento-azul">
          <div class="kpi-superior"><span class="kpi-etiqueta">Saldo inicial (Efectivo)</span><div class="kpi-icono azul">${icono('coins')}</div></div>
          <div class="kpi-valor">${formatearMoneda(resumen.saldoInicial)}</div>
          <div class="kpi-pie">Base física de apertura</div>
        </div>
        <div class="tarjeta-kpi acento-verde">
          <div class="kpi-superior"><span class="kpi-etiqueta">Ingresos en efectivo</span><div class="kpi-icono verde">${icono('arrow-down-left')}</div></div>
          <div class="kpi-valor">${formatearMoneda(resumen.ingresosEfectivo)}</div>
          <div class="kpi-pie">Solo efectivo recibido</div>
        </div>
        <div class="tarjeta-kpi acento-ambar">
          <div class="kpi-superior"><span class="kpi-etiqueta">Egresos / Gastos efectivo</span><div class="kpi-icono ambar">${icono('arrow-up-right')}</div></div>
          <div class="kpi-valor">${formatearMoneda(resumen.egresosEfectivo)}</div>
          <div class="kpi-pie">Salidas físicas de caja</div>
        </div>
        <div class="tarjeta-kpi acento-rojo">
          <div class="kpi-superior"><span class="kpi-etiqueta">Dinero esperado en caja</span><div class="kpi-icono rojo">${icono('banknote')}</div></div>
          <div class="kpi-valor">${formatearMoneda(resumen.dineroEsperado)}</div>
          <div class="kpi-pie">Inicial + Ingresos Ef. - Egresos Ef.</div>
        </div>
        <div class="tarjeta-kpi acento-rosado">
          <div class="kpi-superior"><span class="kpi-etiqueta">Transferencias (No físico)</span><div class="kpi-icono rosado">${icono('smartphone')}</div></div>
          <div class="kpi-valor">${formatearMoneda(resumen.ingresosTransferencia)}</div>
          <div class="kpi-pie">Separado del efectivo físico</div>
        </div>
      </div>

      <div class="tarjeta" style="margin-bottom:22px;">
        <div class="tarjeta-cabecera">
          <h3 class="tarjeta-titulo">${icono('list-ordered')} Movimientos del turno actual</h3>
        </div>
        <div class="tabla-contenedor">
          <table class="tabla-datos">
            <thead>
              <tr>
                <th>Fecha / Hora</th>
                <th>Tipo</th>
                <th>Categoría / Descripción</th>
                <th>Método</th>
                <th>Responsable</th>
                <th class="texto-derecha">Monto</th>
              </tr>
            </thead>
            <tbody>
              ${
                resumen.movimientos.length === 0
                  ? `<tr><td colspan="6"><div class="estado-vacio"><p>No hay movimientos registrados en el turno actual.</p></div></td></tr>`
                  : resumen.movimientos
                      .map(
                        (m) => `
                    <tr>
                      <td class="fuente-mono" style="font-size:0.78rem;">${escaparHtml(m.fecha)}</td>
                      <td>${etiquetaEstado(m.tipo)}</td>
                      <td>
                        <div class="negrita">${escaparHtml(m.categoria)}</div>
                        <div class="texto-tenue" style="font-size:0.76rem;">${escaparHtml(m.descripcion)}</div>
                      </td>
                      <td>${etiquetaEstado(m.metodoPago)}</td>
                      <td>${escaparHtml(m.responsable)}</td>
                      <td class="texto-derecha negrita ${m.tipo === 'Ingreso' ? 'texto-exito' : 'texto-peligro'}">
                        ${m.tipo === 'Ingreso' ? '+' : '-'} ${formatearMoneda(m.monto)}
                      </td>
                    </tr>`
                      )
                      .join('')
              }
            </tbody>
          </table>
        </div>
      </div>

      <div class="tarjeta">
        <div class="tarjeta-cabecera">
          <h3 class="tarjeta-titulo">${icono('archive')} Historial de aperturas y cierres de caja</h3>
        </div>
        <div class="tabla-contenedor">
          <table class="tabla-datos">
            <thead>
              <tr>
                <th>Cierre</th>
                <th class="texto-derecha">Inicial</th>
                <th class="texto-derecha">Ing. Efectivo</th>
                <th class="texto-derecha">Egr. Efectivo</th>
                <th class="texto-derecha">Esperado</th>
                <th class="texto-derecha">Contado</th>
                <th class="texto-derecha">Diferencia</th>
                <th>Responsable</th>
              </tr>
            </thead>
            <tbody>
              ${cierres
                .map(
                  (c) => `
                <tr>
                  <td class="fuente-mono" style="font-size:0.78rem;">${escaparHtml(c.fechaCierre)}</td>
                  <td class="texto-derecha">${formatearMoneda(c.saldoInicial)}</td>
                  <td class="texto-derecha text-exito">${formatearMoneda(c.ingresosEfectivo)}</td>
                  <td class="texto-derecha">${formatearMoneda(c.egresosEfectivo)}</td>
                  <td class="texto-derecha negrita">${formatearMoneda(c.dineroEsperado)}</td>
                  <td class="texto-derecha negrita">${formatearMoneda(c.dineroContado)}</td>
                  <td class="texto-derecha negrita ${c.diferencia === 0 ? 'texto-exito' : c.diferencia > 0 ? 'texto-primario' : 'texto-peligro'}">${formatearMoneda(c.diferencia)}</td>
                  <td>${escaparHtml(c.responsable)}</td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const btnAbrir = contenedor.querySelector('#btn-abrir-caja');
    if (btnAbrir) btnAbrir.addEventListener('click', abrirModalApertura);

    const btnMov = contenedor.querySelector('#btn-mov-caja');
    if (btnMov) btnMov.addEventListener('click', abrirModalMovimientoCaja);

    const btnCerrar = contenedor.querySelector('#btn-cerrar-caja');
    if (btnCerrar) btnCerrar.addEventListener('click', abrirModalCierre);

    refrescarIconos();
  }

  function abrirModalApertura() {
    const div = document.createElement('div');
    div.innerHTML = `
      <div class="campo-formulario">
        <label>Dinero inicial en efectivo (Base de caja) <span class="obligatorio">*</span></label>
        <input type="number" id="caj-inicial" min="0" step="1000" value="200000">
      </div>
    `;

    App.Utilidades.Modales.abrirModal({
      titulo: 'Abrir Caja',
      contenido: div,
      tamano: 'chico',
      botones: [
        { texto: 'Cancelar', clase: 'btn btn-contorno', alHacerClic: App.Utilidades.Modales.cerrarModal },
        {
          texto: 'Abrir caja',
          clase: 'btn btn-exito',
          alHacerClic: () => {
            try {
              const saldo = Number(div.querySelector('#caj-inicial').value);
              App.Servicios.Caja.abrirCaja(saldo);
              App.Utilidades.Modales.cerrarModal();
              App.Utilidades.Notificaciones.exito('Caja abierta correctamente.');
              App.Navegacion.actualizarIndicadorCajaSidebar();
              App.Navegacion.recargarVistaActual();
            } catch (err) {
              App.Utilidades.Notificaciones.error(err.message);
            }
          }
        }
      ]
    });
  }

  function abrirModalMovimientoCaja() {
    const div = document.createElement('div');
    div.innerHTML = `
      <div class="formulario-grid">
        <div class="campo-formulario">
          <label>Tipo de movimiento</label>
          <select id="mc-tipo">
            <option value="Gasto">Gasto operativo</option>
            <option value="Egreso">Egreso</option>
            <option value="Ingreso">Ingreso adicional</option>
          </select>
        </div>
        <div class="campo-formulario">
          <label>Método</label>
          <select id="mc-metodo">
            <option value="Efectivo">Efectivo</option>
            <option value="Transferencia">Transferencia</option>
            <option value="Otros">Otros</option>
          </select>
        </div>
        <div class="campo-formulario">
          <label>Categoría</label>
          <input type="text" id="mc-categoria" placeholder="Ej: Domicilios, Empaques, Servicios">
        </div>
        <div class="campo-formulario">
          <label>Monto (COP) <span class="obligatorio">*</span></label>
          <input type="number" id="mc-monto" min="100" step="500" value="10000">
        </div>
        <div class="campo-formulario ancho-completo">
          <label>Descripción <span class="obligatorio">*</span></label>
          <input type="text" id="mc-desc" placeholder="Detalle del movimiento...">
        </div>
      </div>
    `;

    App.Utilidades.Modales.abrirModal({
      titulo: 'Registrar Movimiento o Gasto en Caja',
      contenido: div,
      botones: [
        { texto: 'Cancelar', clase: 'btn btn-contorno', alHacerClic: App.Utilidades.Modales.cerrarModal },
        {
          texto: 'Registrar',
          clase: 'btn btn-primario',
          alHacerClic: () => {
            try {
              const tipo = div.querySelector('#mc-tipo').value;
              const metodoPago = div.querySelector('#mc-metodo').value;
              const categoria = div.querySelector('#mc-categoria').value.trim() || tipo;
              const monto = Number(div.querySelector('#mc-monto').value);
              const descripcion = div.querySelector('#mc-desc').value.trim();

              if (!descripcion) {
                App.Utilidades.Notificaciones.error('Ingrese una descripción del movimiento.');
                return;
              }
              App.Servicios.Caja.registrarMovimiento({ tipo, categoria, metodoPago, monto, descripcion });
              App.Utilidades.Modales.cerrarModal();
              App.Utilidades.Notificaciones.exito('Movimiento registrado en caja.');
              App.Navegacion.recargarVistaActual();
            } catch (err) {
              App.Utilidades.Notificaciones.error(err.message);
            }
          }
        }
      ]
    });
  }

  function abrirModalCierre() {
    const { formatearMoneda } = App.Utilidades.Formato;
    const resumen = App.Servicios.Caja.obtenerResumenCaja();
    const estado = App.Datos.Almacen.cargarEstado();
    const usr = estado.usuarios.find((u) => u.id === estado.usuarioActivoId);

    const div = document.createElement('div');
    div.innerHTML = `
      <div class="cuadre-resumen-grid">
        <div class="cuadre-dato"><span>Saldo inicial</span><strong>${formatearMoneda(resumen.saldoInicial)}</strong></div>
        <div class="cuadre-dato"><span>Ingresos en efectivo</span><strong class="texto-exito">+ ${formatearMoneda(resumen.ingresosEfectivo)}</strong></div>
        <div class="cuadre-dato"><span>Egresos en efectivo</span><strong class="texto-peligro">- ${formatearMoneda(resumen.egresosEfectivo)}</strong></div>
        <div class="cuadre-dato"><span>Dinero esperado en caja</span><strong class="texto-primario">${formatearMoneda(resumen.dineroEsperado)}</strong></div>
      </div>

      <div class="formulario-grid">
        <div class="campo-formulario">
          <label>Dinero físico contado (COP) <span class="obligatorio">*</span></label>
          <input type="number" id="cie-contado" min="0" step="500" value="${resumen.dineroEsperado}">
        </div>
        <div class="campo-formulario">
          <label>Responsable del cierre</label>
          <input type="text" id="cie-resp" value="${App.Utilidades.DOM.escaparHtml(usr ? usr.nombre : 'Cajero')}">
        </div>
      </div>

      <div id="cie-dif-box" class="cuadre-diferencia-caja exacto" style="margin-top:12px;">
        <span>Diferencia de cuadre:</span>
        <strong id="cie-dif-val">$ 0 COP (Cuadre exacto)</strong>
      </div>

      <div class="campo-formulario">
        <label>Observaciones del cierre</label>
        <textarea id="cie-obs" placeholder="Novedades del turno, billetes o comprobantes..."></textarea>
      </div>
    `;

    const inpContado = div.querySelector('#cie-contado');
    const difBox = div.querySelector('#cie-dif-box');
    const difVal = div.querySelector('#cie-dif-val');

    inpContado.addEventListener('input', () => {
      const contado = Number(inpContado.value) || 0;
      const dif = contado - resumen.dineroEsperado;
      difBox.className = 'cuadre-diferencia-caja ' + (dif === 0 ? 'exacto' : dif > 0 ? 'sobrante' : 'faltante');
      const etiqueta = dif === 0 ? ' (Cuadre exacto)' : dif > 0 ? ' (Sobrante)' : ' (Faltante)';
      difVal.textContent = formatearMoneda(dif) + etiqueta;
    });

    App.Utilidades.Modales.abrirModal({
      titulo: 'Cuadre y Cierre de Caja',
      contenido: div,
      botones: [
        { texto: 'Cancelar', clase: 'btn btn-contorno', alHacerClic: App.Utilidades.Modales.cerrarModal },
        {
          texto: 'Confirmar cierre de caja',
          clase: 'btn btn-primario',
          alHacerClic: () => {
            App.Utilidades.Modales.confirmarAccion({
              titulo: '¿Confirmar cierre de caja?',
              mensaje: 'Se guardará el cuadre en el historial y la caja quedará cerrada hasta la próxima apertura.',
              textoConfirmar: 'Sí, cerrar caja',
              alConfirmar: () => {
                const dineroContado = Number(inpContado.value);
                const observaciones = div.querySelector('#cie-obs').value.trim();
                const responsable = div.querySelector('#cie-resp').value.trim();
                App.Servicios.Caja.cerrarCaja({ dineroContado, observaciones, responsable });
                App.Utilidades.Notificaciones.exito('Cierre de caja registrado en el historial.');
                App.Navegacion.actualizarIndicadorCajaSidebar();
                App.Navegacion.recargarVistaActual();
              }
            });
          }
        }
      ]
    });
  }

  App.Modulos.Caja = { renderizar };
})(window);
