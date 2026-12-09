// ═══════════════════════════════════════════════
//  DASHBOARD.JS — Estado general, PAT del año actual, grilla mensual
// ═══════════════════════════════════════════════

var ACTIVIDADES_PAT = [
    { id: 'supervision',  label: '🔍 Supervisión SST',          desc: 'Visita técnica mensual' },
    { id: 'inspeccion',   label: '📋 Inspección instalaciones', desc: 'Revisión física del edificio' },
    { id: 'induccion',    label: '🎓 Inducción contratistas',   desc: 'Capacitación SST mensual' },
    { id: 'mantenimiento',label: '🔧 Mantenimiento locativo',   desc: 'Según programa de mantenimiento' }
];

var MES_NOMBRES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio',
                   'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

var ESPECIFICACIONES_TECNICAS = [
    { key: 'tanques_lavado',     item: 'Tanques de agua',                    norma: 'Lavado y desinfección — Ley 9/1979, Res. 2115/2007, Decreto 1575/2007', periodicidad: 'Cada 6 meses' },
    { key: 'ascensor_contrato',  item: 'Ascensor',                           norma: 'Contrato de mantenimiento preventivo — NTC 5926-1',                      periodicidad: 'Mensual' },
    { key: 'ascensor_onac',      item: 'Ascensor',                           norma: 'Certificación de operatividad por organismo acreditado ONAC',            periodicidad: 'Anual' },
    { key: 'gas_revision',       item: 'Instalación de gas (redes comunes)', norma: 'Revisión periódica — Res. CREG 059/2012',                                periodicidad: 'Cada 5 años' },
    { key: 'extintores_mant',    item: 'Extintores',                        norma: 'Mantenimiento preventivo / recarga — NTC 2885',                          periodicidad: 'Anual (o al descargarse)' },
    { key: 'extintores_hidro',   item: 'Extintores',                        norma: 'Prueba hidrostática',                                                    periodicidad: 'Cada 5 años (CO2, ABC, agentes limpios)' },
    { key: 'red_contraincendio', item: 'Red contra incendio / gabinetes',    norma: 'Mantenimiento e inspección — NTC 1669 / NFPA',                           periodicidad: 'Anual' },
    { key: 'pararrayos',         item: 'Pararrayos / puesta a tierra',       norma: 'Certificado de medición de resistencia — RETIE',                         periodicidad: 'Anual' },
    { key: 'planta_electrica',   item: 'Planta eléctrica de emergencia',     norma: 'Prueba de arranque y mantenimiento',                                     periodicidad: 'Mensual / según manual fabricante' },
    { key: 'camilla_inmovilizador', item: 'Camilla e inmovilizador de cuello', norma: 'Dotación botiquín tipo B/C — Resolución 705/2007 · Brigada de emergencias — Decreto 1072/2015', periodicidad: 'Anual' },
    { key: 'botiquin',              item: 'Botiquín de primeros auxilios',     norma: 'Dotación y contenido — Resolución 705/2007 · Resolución 0312/2019',                              periodicidad: 'Mensual' },
    { key: 'cinta_antideslizante',  item: 'Cinta antideslizante en escaleras', norma: 'Acabado antideslizante en huellas — NSR-10 Título K · Resolución 2400/1979',                     periodicidad: 'Cada 6 meses' },
    { key: 'luces_funcional',       item: 'Luces de emergencia',               norma: 'Prueba funcional — NTC 2050 / NFPA 101',                                                          periodicidad: 'Mensual' },
    { key: 'luces_autonomia',       item: 'Luces de emergencia',               norma: 'Prueba de autonomía (90 min) — NFPA 101 / NTC 2050',                                             periodicidad: 'Anual' },
    { key: 'senalizacion',          item: 'Señalización de seguridad',         norma: 'Colores y señales de seguridad — NTC 1461 · Resolución 2400/1979',                              periodicidad: 'Anual' }
];

function initDashboard() {
    var sec = document.getElementById('section-dashboard');
    if (!sec) return;
    var cfg = window.edificioConfig;

    sec.innerHTML =
        '<div class="card" style="margin-bottom:20px;">' +
          '<div class="card-header"><span class="card-title">🏢 ' + cfg.nombre + '</span>' +
          '<span class="badge badge-success">SG-SST Activo ' + SST_ANIO.anio + '</span></div>' +
          '<div class="stats-grid" style="margin-top:6px;">' +
            mkStat('✅', cfg.cumplimiento_global ? cfg.cumplimiento_global + '%' : 'Pendiente', 'Cumplimiento Global SG-SST') +
            mkStat('📄', cfg.documentos_completos || 'Pendiente', 'Documentos Completos') +
            mkStat('🎓', cfg.capacitacion_cobertura ? cfg.capacitacion_cobertura + '%' : 'Pendiente', 'Cobertura Capacitación') +
            '<div class="stat-card"><div class="stat-icon">⚠️</div><div class="stat-value" id="dash-stat-accidentes">—</div><div class="stat-label">Accidentes ' + SST_ANIO.anio + '</div></div>' +
            '<div class="stat-card"><div class="stat-icon">🔍</div><div class="stat-value" id="dash-stat-inspecciones">—</div><div class="stat-label">Inspecciones Realizadas</div></div>' +
            mkStat('👷', cfg.trabajadores, 'Número de Trabajadores') +
            mkStat('🏘️', cfg.unidades, 'Unidades Habitacionales') +
          '</div>' +
          '<div style="margin-top:14px;font-size:0.88rem;color:var(--text-gray);">' +
            '📍 ' + cfg.direccion + ' &nbsp;|&nbsp; 📧 ' + cfg.email +
            ' &nbsp;|&nbsp; 📱 Adm: ' + cfg.admin_nombre + ' · ' + cfg.admin_tel +
          '</div>' +
        '</div>' +

        '<div class="card">' +
          '<div class="card-header"><span class="card-title">📊 Progreso PAT ' + SST_ANIO.anio + '</span>' +
          '<span id="dash-pat-pct" class="badge badge-gray">Cargando...</span></div>' +
          '<div class="progress-wrap">' +
            '<div class="progress-label"><span>Plan Anual de Trabajo</span><span id="dash-pat-label">0 / 48 actividades</span></div>' +
            '<div class="progress-track"><div id="dash-pat-bar" class="progress-fill" style="width:0%"></div></div>' +
          '</div>' +
        '</div>' +

        '<div class="card">' +
          '<div class="card-header"><span class="card-title">🔧 Especificaciones Técnicas — Mantenimientos Obligatorios</span>' +
          '<span id="et-pct" class="badge badge-gray">Cargando...</span></div>' +
          '<div class="progress-wrap">' +
            '<div class="progress-label"><span>Cumplimiento</span><span id="et-label">0 / ' + ESPECIFICACIONES_TECNICAS.length + ' al día</span></div>' +
            '<div class="progress-track"><div id="et-bar" class="progress-fill" style="width:0%"></div></div>' +
          '</div>' +
          '<div class="table-wrap" style="margin-top:14px;">' +
            '<table class="ej-table">' +
              '<thead><tr><th>Ítem</th><th>Norma</th><th>Periodicidad</th><th style="text-align:center;">Aplica</th><th style="text-align:center;">Al día</th><th>Última fecha</th></tr></thead>' +
              '<tbody id="et-tbody"></tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +

        '<div class="card">' +
          '<div class="card-header"><span class="card-title">🗓️ Ejecución Mensual ' + SST_ANIO.anio + '</span>' +
          '<button class="btn-secondary" style="padding:6px 14px;font-size:0.82rem;" onclick="window.mostrarSeccion(\'ejecucion\')">Ver detalle →</button></div>' +
          '<div id="dash-meses-grid" class="meses-grid"></div>' +
        '</div>' +

        '<div class="card">' +
          '<div class="card-header"><span class="card-title">🗺️ Mapa de Evacuación</span>' +
          '<a href="assets/plano.png" target="_blank" class="btn-secondary" style="padding:6px 14px;font-size:0.82rem;">Ver en grande</a></div>' +
          '<div style="text-align:center;">' +
            '<img src="assets/plano.png" alt="Plano de evacuación" ' +
            'style="max-width:100%;border-radius:10px;border:2px solid var(--border);" ' +
            'onerror="this.outerHTML=\'<p style=\\\"padding:30px;color:var(--text-gray);text-align:center;\\\">📌 Plano aún no cargado. Reemplaza assets/plano.png con el plano de evacuación del edificio.</p>\'">' +
          '</div>' +
        '</div>';

    cargarProgresoPAT();
    renderMesesGrid();
    cargarStatsExtra();
    cargarEspecTecnicas();
}

function mkStat(icon, valor, label) {
    return '<div class="stat-card"><div class="stat-icon">' + icon + '</div>' +
           '<div class="stat-value">' + valor + '</div>' +
           '<div class="stat-label">' + label + '</div></div>';
}

// Actividades hechas por mes del año actual. Cuenta los registros reales de las herramientas (igual que
// la sección Ejecución) y también las casillas antiguas de ejecucion, para no perder meses viejos.
var NODOS_ACTIVIDAD = { supervision: 'supervisiones', inspeccion: 'inspecciones', induccion: 'inducciones', mantenimiento: 'mantenimientos' };

function cargarHechasPorMes() {
    var base = 'edificios/' + window.edificioConfig.id + '/';
    var anio = new Date().getFullYear();
    var lecturas = [window.db.ref(base + 'ejecucion').once('value')].concat(ACTIVIDADES_PAT.map(function(act) {
        return window.db.ref(base + NODOS_ACTIVIDAD[act.id]).once('value');
    }));
    return Promise.all(lecturas).then(function(snaps) {
        var ej = snaps[0].val() || {};
        var registros = ACTIVIDADES_PAT.map(function(act, i) { return Object.values(snaps[i + 1].val() || {}); });
        var hechas = {};
        for (var m = 1; m <= 12; m++) {
            var mesData = SST_ANIO.delMes(ej, m) || {};
            hechas[m] = {};
            ACTIVIDADES_PAT.forEach(function(act, i) {
                hechas[m][act.id] = !!(mesData[act.id] && mesData[act.id].completado) ||
                                    filtrarPorMesQH(registros[i], m - 1, anio).length > 0;
            });
        }
        return hechas;
    });
}

function contarHechas(mes) {
    return ACTIVIDADES_PAT.filter(function(act) { return mes[act.id]; }).length;
}

function cargarProgresoPAT() {
    var mesInicio = SST_ANIO.mesInicio;
    cargarHechasPorMes().then(function(hechasPorMes) {
        var mesesTotal = 12 - mesInicio + 1;
        var completadas = 0, total = mesesTotal * ACTIVIDADES_PAT.length;

        for (var m = mesInicio; m <= 12; m++) completadas += contarHechas(hechasPorMes[m]);

        var pct = Math.round((completadas / total) * 100);
        document.getElementById('dash-pat-bar').style.width = pct + '%';
        document.getElementById('dash-pat-label').textContent = completadas + ' / ' + total + ' actividades';
        var badge = document.getElementById('dash-pat-pct');
        badge.textContent = pct + '%';
        badge.className = 'badge ' + (pct >= 80 ? 'badge-success' : pct >= 40 ? 'badge-warning' : 'badge-danger');
    }).catch(function() {
        document.getElementById('dash-pat-label').textContent = 'Error al cargar datos';
    });
}

function renderMesesGrid() {
    var mesInicio = SST_ANIO.mesInicio;
    var grid = document.getElementById('dash-meses-grid');
    if (!grid) return;
    var hoy = new Date();
    var mesActual = hoy.getMonth() + 1;

    cargarHechasPorMes().then(function(hechasPorMes) {
        var html = '';

        for (var m = mesInicio; m <= 12; m++) {
            var hechas = contarHechas(hechasPorMes[m]);

            var estado = '';
            var esActual = m === mesActual;
            if (m > mesActual) {
                estado = 'pendiente';
            } else if (hechas === ACTIVIDADES_PAT.length) {
                estado = 'completado';
            } else if (hechas > 0) {
                estado = 'en-progreso';
            } else {
                estado = 'pendiente';
            }

            var etiEstado = hechas === ACTIVIDADES_PAT.length ? '✅' : hechas > 0 ? '⏳' : m < mesActual ? '⚠️' : '—';

            html += '<div class="mes-card ' + estado + (esActual ? ' actual' : '') + '" ' +
                    'onclick="window.mostrarSeccion(\'ejecucion\')" title="' + MES_NOMBRES[m-1] + '">' +
                    '<span class="mes-num">' + etiEstado + '</span>' +
                    '<strong>' + MES_NOMBRES[m-1].substring(0,3) + '</strong>' +
                    '<br><small>' + hechas + '/' + ACTIVIDADES_PAT.length + '</small>' +
                    '</div>';
        }
        grid.innerHTML = html;
    });
}

function cargarStatsExtra() {
    var cfg = window.edificioConfig;
    var mesInicio = SST_ANIO.mesInicio;

    // Accidentes del año actual (colección 'accidentes' — vacía por defecto)
    window.db.ref('edificios/' + cfg.id + '/accidentes').once('value').then(function(snap) {
        var data = snap.val() || {};
        var delAnio = Object.values(data).filter(function(a) {
            return a && String(a.fecha || '').slice(0, 4) === String(SST_ANIO.anio);
        });
        var el = document.getElementById('dash-stat-accidentes');
        if (el) el.textContent = delAnio.length;
    }).catch(function() {
        var el = document.getElementById('dash-stat-accidentes');
        if (el) el.textContent = '0';
    });

    // Inspecciones Realizadas — meses (desde mes_inicio) con supervisión o inspección completada
    cargarHechasPorMes().then(function(hechasPorMes) {
        var mesesConInspeccion = 0;
        for (var m = mesInicio; m <= 12; m++) {
            if (hechasPorMes[m].supervision || hechasPorMes[m].inspeccion) mesesConInspeccion++;
        }
        var totalMeses = 12 - mesInicio + 1;
        var el = document.getElementById('dash-stat-inspecciones');
        if (el) el.textContent = mesesConInspeccion + '/' + totalMeses;
    });
}

// ─── Especificaciones Técnicas (checklist mantenimientos obligatorios) ──
function cargarEspecTecnicas() {
    var cfg = window.edificioConfig;
    var tbody = document.getElementById('et-tbody');
    if (!tbody) return;
    window.db.ref('edificios/' + cfg.id + '/especificaciones_tecnicas').once('value').then(function(snap) {
        var data = snap.val() || {};
        var html = '';
        var total = 0, completados = 0;
        ESPECIFICACIONES_TECNICAS.forEach(function(e) {
            var d = data[e.key] || {};
            var aplica = d.aplica !== false;
            var alDia = especAlDia(e.key, d);
            var vencida = aplica && d.completado && d.fecha && !alDia;
            if (aplica) {
                total++;
                if (alDia) completados++;
            }
            var aplicaCell = '<select id="et-aplica-' + e.key + '" onchange="cambiarAplicaEspecTecnica(\'' + e.key + '\',this.value)" style="padding:3px 6px;border:1px solid var(--border);border-radius:6px;font-size:0.8rem;">' +
                    '<option value="si"' + (aplica ? ' selected' : '') + '>Sí</option>' +
                    '<option value="no"' + (!aplica ? ' selected' : '') + '>No</option>' +
                  '</select>';
            html += '<tr' + (aplica ? '' : ' style="opacity:0.5;"') + '>' +
                '<td style="font-weight:600;">' + e.item + '</td>' +
                '<td style="font-size:0.82rem;">' + e.norma + '</td>' +
                '<td style="font-size:0.82rem;white-space:nowrap;">' + e.periodicidad + '</td>' +
                '<td style="text-align:center;">' + aplicaCell + '</td>' +
                '<td style="text-align:center;"><input type="checkbox" id="et-cb-' + e.key + '"' + (alDia ? ' checked' : '') + (aplica ? '' : ' disabled') + ' onchange="toggleEspecTecnica(\'' + e.key + '\',this.checked)"></td>' +
                '<td><input type="date" id="et-fecha-' + e.key + '" value="' + (d.fecha || '') + '"' + (aplica ? '' : ' disabled') + ' onchange="guardarFechaEspecTecnica(\'' + e.key + '\',this.value)">' +
                  (vencida ? '<div style="color:#dc2626;font-size:0.75rem;font-weight:600;margin-top:3px;">⚠️ Vencido el ' + especVence(e.key, d.fecha) + '</div>' : '') + '</td>' +
                '</tr>';
        });
        tbody.innerHTML = html;
        actualizarEtProgreso(completados, total);
    });
}

// Periodicidad en meses (la misma que usa el tablero de Compliance Pro para avisar vencimientos)
var MESES_ESPEC = { tanques_lavado: 6, ascensor_contrato: 1, ascensor_onac: 12, gas_revision: 60, extintores_mant: 12,
    extintores_hidro: 60, red_contraincendio: 12, pararrayos: 12, planta_electrica: 1, subestacion: 12,
    puertas_electricas: 12, puertas_automaticas: 12, camilla_inmovilizador: 12, botiquin: 1,
    cinta_antideslizante: 6, luces_funcional: 1, luces_autonomia: 12, senalizacion: 12 };

function especHoy() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
// Fecha en que vence: si la fecha guardada es futura, ya es el vencimiento; si no, fecha + periodicidad
function especVence(key, fecha) {
    if (!fecha) return null;
    if (fecha > especHoy() || !MESES_ESPEC[key]) return fecha;
    var p = fecha.split('-').map(Number);
    var dt = new Date(p[0], p[1] - 1, p[2]);
    dt.setMonth(dt.getMonth() + MESES_ESPEC[key]);
    return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
}
// "Al día" = marcado y sin vencer. Al pasar el vencimiento la casilla se desmarca sola.
function especAlDia(key, d) {
    if (!d || !d.completado) return false;
    if (!d.fecha) return true;
    return especVence(key, d.fecha) >= especHoy();
}

window.toggleEspecTecnica = function(key, checked) {
    var cfg = window.edificioConfig;
    var fechaInput = document.getElementById('et-fecha-' + key);
    var fecha = (fechaInput && fechaInput.value) || null;
    // Al marcar: si no hay fecha o la que hay ya está vencida, se pone la de hoy
    if (checked && (!fecha || especVence(key, fecha) < especHoy())) fecha = especHoy();
    window.db.ref('edificios/' + cfg.id + '/especificaciones_tecnicas/' + key).update({ completado: checked, fecha: fecha })
        .then(function() {
            mostrarToast(checked ? '✅ Marcado al día (' + fecha + ')' : 'Desmarcado');
            cargarEspecTecnicas();
        }).catch(function() { mostrarToast('Error al guardar', 'error'); });
};

window.guardarFechaEspecTecnica = function(key, fecha) {
    window.db.ref('edificios/' + window.edificioConfig.id + '/especificaciones_tecnicas/' + key).update({ fecha: fecha })
        .then(function() { cargarEspecTecnicas(); });
};

window.cambiarAplicaEspecTecnica = function(key, valor) {
    var cfg = window.edificioConfig;
    var aplica = valor === 'si';
    window.db.ref('edificios/' + cfg.id + '/especificaciones_tecnicas/' + key).update({ aplica: aplica })
        .then(function() {
            mostrarToast(aplica ? '✅ Marcado como aplica' : '➖ Marcado como no aplica');
            cargarEspecTecnicas();
        }).catch(function() { mostrarToast('Error al guardar', 'error'); });
};

function actualizarEtProgreso(completados, total) {
    var pct = total > 0 ? Math.round((completados / total) * 100) : 0;
    var bar = document.getElementById('et-bar');
    if (bar) bar.style.width = pct + '%';
    var lbl = document.getElementById('et-label');
    if (lbl) lbl.textContent = completados + ' / ' + total + ' al día';
    var badge = document.getElementById('et-pct');
    if (badge) {
        badge.textContent = pct + '%';
        badge.className = 'badge ' + (pct >= 80 ? 'badge-success' : pct >= 40 ? 'badge-warning' : 'badge-danger');
    }
}

