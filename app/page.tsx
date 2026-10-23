'use client'

import App from '../src/App'
import { SiteContentProvider } from '../src/lib/siteContent'

export default function Page() {
  return (
    <SiteContentProvider>
      <App />
    </SiteContentProvider>
  )
}
