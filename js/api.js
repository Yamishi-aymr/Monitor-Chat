(() => {
  const base = () => (window.PC35_CONFIG.HTTP_API_BASE_URL || "").replace(/\/+$/, "");
  async function get(path) {
    if (!base() || base().includes("PEGA_AQUI")) throw new Error("Configura HTTP_API_BASE_URL en js/config.js.");
    const response = await fetch(`${base()}${path}`, { method: "GET", headers: { "Accept": "application/json" } });
    const text = await response.text();
    let data;
    try { data = text ? JSON.parse(text) : {}; } catch { throw new Error(`La API devolvió una respuesta no JSON (HTTP ${response.status}).`); }
    if (!response.ok) throw new Error(data?.error?.message || data?.message || `Error HTTP ${response.status}`);
    return data;
  }
  window.PC35Api = {
    stats: () => get("/monitor/stats"),
    topics: () => get("/monitor/topics"),
    conversations: (filters = {}) => {
      const q = new URLSearchParams();
      q.set("limit", String(filters.limit || window.PC35_CONFIG.PAGE_SIZE));
      q.set("offset", String(filters.offset || 0));
      if (filters.tema_id) q.set("tema_id", filters.tema_id);
      if (filters.desde) q.set("desde", filters.desde);
      if (filters.hasta) q.set("hasta", filters.hasta);
      return get(`/monitor/conversations?${q.toString()}`);
    },
    messages: (id) => get(`/monitor/conversations/${encodeURIComponent(id)}/messages?limit=100&offset=0`)
  };
})();