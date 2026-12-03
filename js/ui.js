(() => {
  const $ = (s) => document.querySelector(s);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const date = (v) => { if (!v) return "—"; const d = new Date(v); return Number.isNaN(d.getTime()) ? esc(v) : d.toLocaleString("es-MX", { dateStyle: "short", timeStyle: "short" }); };
  window.PC35UI = {
    $,
    showError(message) { const el = $("#globalError"); el.textContent = message; el.classList.remove("d-none"); },
    clearError() { $("#globalError").classList.add("d-none"); },
    setWs(connected) { const el = $("#wsStatus"); el.classList.toggle("connected", connected); el.classList.toggle("disconnected", !connected); el.querySelector("span").textContent = connected ? "Conectado" : "Desconectado"; },
    updated() { $("#lastUpdated").textContent = `Actualizado: ${new Date().toLocaleTimeString("es-MX")}`; },
    stats(data) {
      $("#metricConversations").textContent = data.total_conversaciones ?? "—";
      $("#metricMessages").textContent = data.total_mensajes ?? "—";
      $("#metricTopics").textContent = data.total_temas ?? "—";
      $("#metricActivity").textContent = data.actividad_24h ?? "—";
      const daily = data.actividad_diaria || [];
      $("#dailyActivity").innerHTML = daily.length ? daily.slice(0, 7).map(x => `<div class="daily-row"><span>${esc(x.fecha ?? x.fecha_utc ?? x.dia ?? "—")}</span><strong>${esc(x.total ?? x.mensajes ?? x.cantidad ?? 0)}</strong></div>`).join("") : `<div class="muted small">Sin actividad diaria disponible.</div>`;
    },
    topics(data) {
      const rows = data.topics || data.temas || [];
      const max = Math.max(1, ...rows.map(x => Number(x.total_conversaciones ?? x.conversaciones ?? x.total ?? 0)));
      $("#topicsList").innerHTML = rows.length ? rows.map(x => { const n = Number(x.total_conversaciones ?? x.conversaciones ?? x.total ?? 0); return `<div class="topic-row"><span class="topic-name">${esc(x.tema ?? x.nombre ?? x.clave ?? "Tema")}</span><span class="topic-count">${n}</span><div class="progress-track"><div class="progress-fill" style="width:${Math.round(n / max * 100)}%"></div></div></div>` }).join("") : `<div class="empty-state">No hay temas para mostrar.</div>`;
      const select = $("#topicFilter"); const selected = select.value;
      select.innerHTML = '<option value="">Todos los temas</option>' + rows.map(x => `<option value="${esc(x.tema_id ?? x.id ?? "")}">${esc(x.tema ?? x.nombre ?? x.clave ?? "Tema")}</option>`).join("");
      select.value = selected;
    },
    conversations(data) {
      const rows = data.conversations || data.conversaciones || [];
      $("#conversationCount").textContent = `${data.total ?? rows.length} resultado(s) · página ${Math.floor((window.PC35State.offset || 0) / window.PC35_CONFIG.PAGE_SIZE) + 1}`;
      $("#prevPageBtn").disabled = (window.PC35State.offset || 0) === 0;
      $("#nextPageBtn").disabled = rows.length < window.PC35_CONFIG.PAGE_SIZE;
      $("#conversationsBody").innerHTML = rows.length ? rows.map(x => {
        const id = x.id ?? x.conversation_id ?? x.conversacion_id;
        return `<tr><td><div class="conversation-title">${esc(x.titulo ?? "Conversación")}</div><div class="conversation-id">${esc(id)}</div></td><td><span class="topic-tag">${esc(x.tema ?? x.nombre_tema ?? x.tema_nombre ?? "—")}</span></td><td>${esc(x.total_mensajes ?? x.mensajes ?? x.message_count ?? 0)}</td><td>${date(x.actualizada_en ?? x.ultima_actividad ?? x.creada_en)}</td><td><button class="btn btn-sm btn-outline-secondary" data-open="${esc(id)}">Ver</button></td></tr>`;
      }).join("") : `<tr><td colspan="5" class="empty-state">No se encontraron conversaciones.</td></tr>`;
      $("#conversationsBody").querySelectorAll("[data-open]").forEach(b => b.addEventListener("click", () => window.PC35App.openConversation(b.dataset.open)));
    },
    messages(data) {
      const rows = data.messages || data.mensajes || [];
      $("#detailTitle").textContent = data.conversation?.titulo || data.conversacion?.titulo || data.conversation_id || "";
      $("#messagesList").innerHTML = rows.length ? rows.map(m => `<article class="message"><div class="message-head"><span class="role ${m.rol === "user" ? "user" : "assistant"}">${esc(m.rol === "user" ? "Usuario" : "Asistente")}</span><time class="message-time">${date(m.creado_en)}</time></div><div class="message-content">${esc(m.contenido)}</div></article>`).join("") : `<div class="empty-state">Esta conversación todavía no tiene mensajes.</div>`;
    }
  };
})();