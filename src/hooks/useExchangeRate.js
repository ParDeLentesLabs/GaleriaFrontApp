/**
 * useExchangeRate
 * Obtiene el tipo de cambio USD → PEN desde open.er-api.com
 * (gratuito, sin API key, CORS habilitado para localhost)
 *
 * Endpoint: https://open.er-api.com/v6/latest/USD
 */
import { useState, useCallback, useEffect } from 'react';
import { toLocalISODate } from '../utils/formatters';

const API_URL = 'https://open.er-api.com/v6/latest/USD';
const CACHE_KEY = 'exchangeRate_USD_PEN';
const CACHE_TTL = 60 * 60 * 1000; // 1 hora en ms

function loadCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { ts, data } = JSON.parse(raw);
    if (Date.now() - ts < CACHE_TTL) return data;
  } catch {
    // ignorar
  }
  return null;
}

function saveCache(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    // ignorar si el storage está lleno
  }
}

export default function useExchangeRate() {
  const cached = loadCache();
  const [rate, setRate]       = useState(cached?.rate ?? null);   // número ej. 3.671
  const [date, setDate]       = useState(cached?.date ?? null);   // string 'YYYY-MM-DD'
  const [loading, setLoading] = useState(!cached);
  const [error, setError]     = useState(null);

  const fetch_ = useCallback(async (force = false) => {
    if (!force) {
      const hit = loadCache();
      if (hit) { setRate(hit.rate); setDate(hit.date); setLoading(false); return; }
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json?.result && json.result !== 'success') throw new Error('API error');
      const r = json?.rates?.PEN;
      const d = json?.time_last_update_unix
        ? toLocalISODate(new Date(json.time_last_update_unix * 1000))
        : toLocalISODate();
      if (!r) throw new Error('Sin dato PEN');
      const data = { rate: r, date: d };
      saveCache(data);
      setRate(r);
      setDate(d);
    } catch (e) {
      setError('No se pudo obtener el tipo de cambio');
    } finally {
      setLoading(false);
    }
  }, []);

  // Cargar al montar si no hay caché
  useEffect(() => { if (!cached) fetch_(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return { rate, date, loading, error, refresh: () => fetch_(true) };
}
