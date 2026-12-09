const paths = {
  sort: 'M3 6h13M3 12h9M3 18h5m11-12v13m-3-3 3 3 3-3',
  table: 'M3 4h18v16H3zM3 9h18M9 9v11', 
  map: 'm3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Zm6-3v15m6-12v15', 
  pin: 'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Zm-5 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z', 
  signal: 'M3 10v4m4-8v12m5-16v20m5-17v14m4-9v4',
  close: 'm6 6 12 12M18 6 6 18',
  external: 'M7 17 17 7M7 7h10v10',
  next: 'm9 5 7 7-7 7',
  googleplay: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  linktree: 'M12 3v5m-6-4 6 6 6-6M4 10h16m-8 0-6 6m6-6 6 6m-6-2v7',
  facebook: 'M14 21v-8h3l.5-3H14V8c0-1 .4-1.5 1.6-1.5H18v-3h-2.5C12 3.5 10 5 10 8v2H7v3h3v8Z',
  web: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c5 5 5 15 0 20-5-5-5-15 0-20Z',
  youtube: 'M5 5h14q3 0 3 3v8q0 3-3 3H5q-3 0-3-3V8q0-3 3-3Zm5 4v6l5-3Z',
  instagram: 'M7 3h10q4 0 4 4v10q0 4-4 4H7q-4 0-4-4V7q0-4 4-4Zm9 9a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm1-5h.1',
}

export default function Icon({ name }: { name: keyof typeof paths }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name]} />
  </svg>
}
