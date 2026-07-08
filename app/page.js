// Thin Next.js shim.
// Next.js's App Router requires this exact file path (/app/app/page.js) to
// render the '/' route. The real UI lives in /app/frontend/App.jsx.

import App from '@/frontend/App'

export default function Page() {
  return <App />
}
