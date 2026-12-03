(() => {
  const state = window.PC35State = { offset: 0, selectedId: null, filters: {} };
  let socket = null, reconnectTimer = null, refreshTimer = null;
  const ui = window.PC35UI, api = window.PC35Api;
  async function loadStats() { const [s, t] = await Promise.all([api.stats(), api.topics()]); ui.stats(s); ui.topics(t); }
  async function loadConversations() { const data = await api.conversations({ ...state.filters, offset: state.offset, limit: window.PC35_CONFIG.PAGE_SIZE }); ui.conversations(data); ui.updated(); }
  async function refreshAll() { ui.clearError(); try { await Promise.all([loadStats(), loadConversations()]); } catch (e) { ui.showError(e.message); } }
  async function openConversation(id) { state.selectedId = id; try { const data = await api.messages(id); ui.messages(data); document.querySelector("#detailPanel").scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) { ui.showError(e.message); } }
  function scheduleRefresh() { clearTimeout(refreshTimer); refreshTimer = setTimeout(refreshAll, window.PC35_CONFIG.REFRESH_AFTER_EVENT_MS); }
  function connectWs() {
    try { socket = new WebSocket(window.PC35_CONFIG.WS_URL); } catch (e) { ui.setWs(false); scheduleReconnect(); return; }
    socket.addEventListener("open", () => ui.setWs(true));
    socket.addEventListener("message", event => { try { const msg = JSON.parse(event.data); console.info("[PC35 Monitor] Evento:", msg); scheduleRefresh(); if (state.selectedId) scheduleSelectedRefresh(); } catch (e) { console.warn("Evento WebSocket no JSON", e); } });
    socket.addEventListener("close", () => { ui.setWs(false); scheduleReconnect(); });
    socket.addEventListener("error", () => { ui.setWs(false); try { socket.close(); } catch { } });
  }
  function scheduleReconnect() { clearTimeout(reconnectTimer); reconnectTimer = setTimeout(connectWs, window.PC35_CONFIG.WS_RECONNECT_MS); }
  function scheduleSelectedRefresh() { setTimeout(() => { if (state.selectedId) openConversation(state.selectedId); }, window.PC35_CONFIG.REFRESH_AFTER_EVENT_MS + 100); }
  function applyFilters() { state.offset = 0; state.filters = { tema_id: ui.$("#topicFilter").value, desde: ui.$("#fromFilter").value, hasta: ui.$("#toFilter").value }; loadConversations().catch(e => ui.showError(e.message)); }
  function init() {
    if (!window.PC35_CONFIG.HTTP_API_BASE_URL || window.PC35_CONFIG.HTTP_API_BASE_URL.includes("PEGA_AQUI")) ui.$("#configWarning").classList.remove("d-none");
    ui.$("#refreshBtn").addEventListener("click", refreshAll);
    ui.$("#applyFiltersBtn").addEventListener("click", applyFilters);
    ui.$("#clearFiltersBtn").addEventListener("click", () => { ui.$("#topicFilter").value = ""; ui.$("#fromFilter").value = ""; ui.$("#toFilter").value = ""; applyFilters(); });
    ui.$("#prevPageBtn").addEventListener("click", () => { state.offset = Math.max(0, state.offset - window.PC35_CONFIG.PAGE_SIZE); loadConversations().catch(e => ui.showError(e.message)); });
    ui.$("#nextPageBtn").addEventListener("click", () => { state.offset += window.PC35_CONFIG.PAGE_SIZE; loadConversations().catch(e => ui.showError(e.message)); });
    refreshAll(); connectWs();
  }
  window.PC35App = { openConversation };
  document.addEventListener("DOMContentLoaded", init);
})();