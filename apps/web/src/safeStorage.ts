/**
 * The browser's storage, made safe to call. Some phones refuse storage outright (private mode on older
 * iPhones, in-app browsers with cookies blocked, a full disk). The shop must keep working there: the bag
 * simply lasts for the visit instead of being remembered.
 */
function area(kind: 'local' | 'session'): Storage | null {
  try { return kind === 'local' ? window.localStorage : window.sessionStorage; }
  catch (error) { console.warn(`${kind} storage is not available`, error); return null; }
}

function wrap(kind: 'local' | 'session') {
  return {
    get(key: string): string | null {
      try { return area(kind)?.getItem(key) ?? null; }
      catch (error) { console.warn(`Could not read ${key} from ${kind} storage`, error); return null; }
    },
    set(key: string, value: string): void {
      try { area(kind)?.setItem(key, value); }
      catch (error) { console.warn(`Could not save ${key} to ${kind} storage`, error); }
    },
    remove(key: string): void {
      try { area(kind)?.removeItem(key); }
      catch (error) { console.warn(`Could not clear ${key} from ${kind} storage`, error); }
    },
  };
}

export const safeLocal = wrap('local');
export const safeSession = wrap('session');
