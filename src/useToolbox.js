import {useEffect, useRef, useState} from "react";
import {trackEvent} from "./analytics";

const key = "ars-toolbox-v1";
function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved?.done) && saved.seen && typeof saved.seen === "object") return saved;
  } catch { /* Private browsing may disable storage. */ }
  return {done: [], seen: {}};
}

export function useToolbox(items, favorites, repo) {
  const [data, setData] = useState(read);
  const previous = useRef(favorites);
  useEffect(() => {
    const old = previous.current;
    if (favorites.some(r => !old.includes(r))) trackEvent("favorite_added");
    if (old.some(r => !favorites.includes(r))) trackEvent("favorite_removed");
    previous.current = favorites;
    setData(prev => {
      const seen = {};
      for (const id of favorites) {
        const date = items.find(item => item.repo === id)?.last_push_date;
        if (date) seen[id] = repo === id ? date : prev.seen[id] || date;
      }
      return JSON.stringify(seen) === JSON.stringify(prev.seen) ? prev : {...prev, seen};
    });
  }, [items, favorites, repo]);
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(data)); } catch { /* Session only. */ }
  }, [data]);
  const updated = items.filter(item => data.seen[item.repo] && item.last_push_date > data.seen[item.repo]);
  function toggle(track, id) {
    const step = track + ":" + id;
    trackEvent("workflow_progress", {track, completed: !data.done.includes(step)});
    setData(prev => ({...prev, done: prev.done.includes(step)
      ? prev.done.filter(s => s !== step) : [...prev.done, step]}));
  }
  return {done: data.done, updated, toggle};
}
