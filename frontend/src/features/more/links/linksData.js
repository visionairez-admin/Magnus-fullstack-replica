// Local placeholder SVG data URI generator (no external network requests or invented brand logos).
function createPlaceholderImage(label) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="72" viewBox="0 0 180 72"><rect width="180" height="72" rx="6" fill="#ecf0f5" stroke="#3c8dbc" stroke-width="1.5"/><text x="90" y="40" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="600" fill="#222d32">${label}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const WORKING_LINKS = [
  { id: 'working-1', label: 'Link 1', url: 'http://www.workinglinks.co.uk/', variant: 'link-primary' },
  { id: 'working-2', label: 'Link 2', url: 'https://www.google.co.in/', variant: 'link-success' },
  { id: 'working-3', label: 'Link 3', url: 'http://jalatechnologies.com/', variant: 'link-danger' },
];

export const BROKEN_LINKS = [
  {
    id: 'broken-1',
    label: 'Link 1',
    url: 'https://magnus.jalatechnologies.com/Home/www.brokenlinkcheck.com/',
    variant: 'link-primary',
  },
  {
    id: 'broken-2',
    label: 'Link 2',
    url: 'https://magnus.jalatechnologies.com/Home/www.brokenlinkcheck.com/',
    variant: 'link-success',
  },
  {
    id: 'broken-3',
    label: 'Link 3',
    url: 'https://magnus.jalatechnologies.com/Home/www.brokenlinkcheck.com/',
    variant: 'link-danger',
  },
];

export const IMAGE_LINKS = [
  {
    id: 'img-growic',
    label: 'Growic Link',
    alt: 'Growic Link',
    url: 'http://www.growictech.com/',
    src: createPlaceholderImage('Growic Link'),
  },
  {
    id: 'img-linkedin',
    label: 'Linkedin Link',
    alt: 'Linkedin Link',
    url: 'https://www.linkedin.com/uas/login',
    src: createPlaceholderImage('Linkedin Link'),
  },
  {
    id: 'img-goggle',
    label: 'Goggle Link',
    alt: 'Goggle Link',
    url: 'https://www.google.co.in/',
    src: createPlaceholderImage('Goggle Link'),
  },
  {
    id: 'img-jala',
    label: 'Jala Technologies Link',
    alt: 'Jala Technologies Link',
    url: 'http://jalatechnologies.com/',
    src: createPlaceholderImage('Jala Technologies Link'),
  },
];

export const STATUS_CODE_LINKS = [
  { id: 'status-200', label: '200', url: 'http://www.restapitutorial.com/httpstatuscodes.html', variant: 'link-success' },
  {
    id: 'status-301',
    label: '301',
    url: 'https://magnus.jalatechnologies.com/ErrorHandler/RedirectPermanently',
    variant: 'link-primary',
  },
  {
    id: 'status-404',
    label: '404',
    url: 'https://magnus.jalatechnologies.com/ErrorHandler/NotFound',
    variant: 'link-warning',
  },
  {
    id: 'status-500',
    label: '500',
    url: 'https://magnus.jalatechnologies.com/ErrorHandler/InternalServerError',
    variant: 'link-danger',
  },
];

