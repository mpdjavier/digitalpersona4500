import { useState } from 'react'
import FingerprintPanel from './components/FingerprintPanel'
import './style.css'

export default function App() {
  const [showHelp, setShowHelp] = useState(false)
  return (
    <div className="container">
      <header className="header">
        <h1>Fingerprint WebAPI React Demo</h1>
      </header>

      <FingerprintPanel onShowHelp={() => setShowHelp(true)} />

      {showHelp && (
        <div className="help">
          <p>
            No se puede comunicar con el lector. Asegúrate de instalar el cliente local
            <a href="https://crossmatch.hid.gl/lite-client/" target="_blank" rel="noreferrer"> DigitalPersona Lite Client</a>
            y conectar el dispositivo U.are.U 4500.
          </p>
        </div>
      )}
    </div>
  )
}