import { useEffect, useState } from 'react';
import { nextActivityUpdate } from '../data/events';
import { academicDates } from '../data/academicDates';

/** One clock keeps registration, archiving and the calendar in sync. */
export function useActivityClock(): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let timer: number | undefined;

    const refresh = () => {
      if (timer !== undefined) window.clearTimeout(timer);
      const current = new Date();
      setNow(current);
      timer = window.setTimeout(refresh, Math.max(1, nextActivityUpdate(current, academicDates) - current.getTime()));
    };

    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') refresh();
    };

    refresh();
    window.addEventListener('focus', refresh);
    window.addEventListener('pageshow', refresh);
    document.addEventListener('visibilitychange', refreshWhenVisible);

    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('pageshow', refresh);
      document.removeEventListener('visibilitychange', refreshWhenVisible);
    };
  }, []);

  return now;
}
