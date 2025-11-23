import '../styles/globals.css'
import type { AppProps } from 'next/app'

export default function App({ Component, pageProps }: AppProps) {
  return (
    <div className="app-container">
      <div className="cloud-background" aria-hidden="true">
        {/* Cloud Background Elements */}
        <div className="cloud-layer"></div>
        <div className="cloud-layer"></div>
        <div className="cloud-layer"></div>
        <div className="cloud-layer"></div>
        <div className="cloud-layer"></div>
        <div className="cloud-layer"></div>
      </div>
      <div className="app-shell">
        <Component {...pageProps} />
      </div>
    </div>
  )
}
