import tailwindcss from '@tailwindcss/postcss';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { activities } from './src/data/events';
import { academicDates } from './src/data/academicDates';
import { buildCalendarExport } from './src/data/calendarExport';

// Serve ordinary .ics files on GitHub Pages and from the local preview.
function eventCalendars(): Plugin {
  const files = new Map<string, string>();
  for (const activity of [...activities, ...academicDates]) {
    const draft = buildCalendarExport(activity);
    if (!draft) continue;
    files.set(`calendar/${draft.filename}`, draft.ics);
    if ('previousId' in activity && activity.previousId) {
      files.set(`calendar/${activity.previousId}.ics`, draft.ics);
    }
  }
  return {
    name: 'event-calendars',
    configureServer(server) {
      server.middlewares.use('/calendar', (req, res, next) => {
        const path = req.originalUrl?.split('?')[0].slice(1);
        const file = path && files.get(path);
        if (!file) return next();
        res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
        res.end(file);
      });
    },
    generateBundle() {
      for (const [fileName, source] of files) this.emitFile({ type: 'asset', fileName, source });
    },
  };
}

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: ['index.html', 'team/index.html', 'courses/index.html', 'events/index.html', 'freshman/index.html'],
    },
  },
  css: {
    postcss: {
      plugins: [tailwindcss()],
    },
  },
  plugins: [react(), eventCalendars()],
});
