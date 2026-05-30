/**
 * useExchangeRate
 * Obtiene el tipo de cambio USD → PEN desde la API pública de Frankfurter
 * (datos del Banco Central Europeo, actualizados cada día hábil, sin API key)
 *
 * Endpoint: https://api.frankfurter.app/latest?from=USD&to=PEN
 */
import { useState, useCallback } from 'react';

const API_URL = 'https://api.frankfurter.app/latest?from=USD&to=PEN';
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
      const r = json?.rates?.PEN;
      const d = json?.date;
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
  useState(() => { if (!cached) fetch_(); }, []);

  return { rate, date, loading, error, refresh: () => fetch_(true) };
}
