import { useEffect, useRef, useState } from 'react'
import {
  FingerprintReader,
  SampleFormat,
  type SamplesAcquired,
  type QualityReported,
  type DeviceConnected,
  type DeviceDisconnected,
  type CommunicationFailed,
} from '@digitalpersona/devices'

type Props = {
  onShowHelp?: () => void
}

export default function FingerprintPanel({ onShowHelp }: Props) {
  const readerRef = useRef<FingerprintReader | null>(null)
  const [devices, setDevices] = useState<string[]>([])
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | undefined>()
  const [quality, setQuality] = useState<string>('N/A')
  const [pngDataUrl, setPngDataUrl] = useState<string | null>(null)
  const [status, setStatus] = useState<string>('Idle')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const hasWebSdk = typeof (window as any).WebSdk !== 'undefined'
    if (!hasWebSdk) {
      setError('WebSDK no cargado. Copia los scripts en /public/websdk/.')
      onShowHelp?.()
      return
    }
    const options = new (window as any).WebSdk.WebChannelOptions({ debug: true, reconnectAlways: true, port: 52181 })
    const reader = new FingerprintReader(options)
    readerRef.current = reader

    const onDeviceConnected = (e: DeviceConnected) => {
      setStatus(`Conectado: ${e.deviceId}`)
      // refrescar lista
      enumerate()
    }

    const onDeviceDisconnected = (e: DeviceDisconnected) => {
      setStatus('Dispositivo desconectado')
      enumerate()
    }

    const onQualityReported = (e: QualityReported) => {
      setQuality(String(e.quality))
    }

    const onSamplesAcquired = (e: SamplesAcquired) => {
      if (e.sampleFormat === SampleFormat.PngImage && e.samples.length > 0) {
        const s: any = e.samples[0] as any
        const raw = typeof s === 'string' ? s : (s?.data || s?.sample || '')
        const toBase64 = (u: string) => {
          let r = (u || '').replace(/-/g, '+').replace(/_/g, '/')
          const pad = r.length % 4
          if (pad === 2) r += '=='
          else if (pad === 3) r += '='
          return r
        }
        const base64 = toBase64(raw)
        setPngDataUrl(base64 ? `data:image/png;base64,${base64}` : null)
        setStatus('Muestra capturada')
      }
    }

    const onCommunicationFailed = (e: CommunicationFailed) => {
      setError('Fallo de comunicación con el agente WebSDK')
      setStatus('Error')
      onShowHelp?.()
    }

    reader.on('DeviceConnected', onDeviceConnected)
    reader.on('DeviceDisconnected', onDeviceDisconnected)
    reader.on('QualityReported', onQualityReported)
    reader.on('SamplesAcquired', onSamplesAcquired)
    reader.on('CommunicationFailed', onCommunicationFailed)

    enumerate()

    return () => {
      reader.off('DeviceConnected', onDeviceConnected)
      reader.off('DeviceDisconnected', onDeviceDisconnected)
      reader.off('QualityReported', onQualityReported)
      reader.off('SamplesAcquired', onSamplesAcquired)
      reader.off('CommunicationFailed', onCommunicationFailed)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const enumerate = async () => {
    try {
      const reader = readerRef.current
      if (!reader) throw new Error('Lector no inicializado')
      const list = await reader.enumerateDevices()
      setDevices(list)
      if (list.length > 0 && !selectedDeviceId) {
        setSelectedDeviceId(list[0])
      }
    } catch (err: any) {
      setError(err?.message ?? 'No se pudo enumerar lectores')
      onShowHelp?.()
    }
  }

  const start = async () => {
    try {
      setError(null)
      setStatus('Adquisición iniciada')
      setPngDataUrl(null)
      const reader = readerRef.current
      if (!reader) throw new Error('Lector no inicializado')
      await reader.startAcquisition(SampleFormat.PngImage, selectedDeviceId)
    } catch (err: any) {
      setError(err?.message ?? 'No se pudo iniciar la adquisición')
      setStatus('Error')
      onShowHelp?.()
    }
  }

  const stop = async () => {
    try {
      const reader = readerRef.current
      if (!reader) return
      await reader.stopAcquisition()
      setStatus('Adquisición detenida')
    } catch (err: any) {
      setError(err?.message ?? 'No se pudo detener la adquisición')
      setStatus('Error')
    }
  }

  return (
    <section className="panel">
      <div className="row">
        <label>Seleccionar lector:</label>
        <select
          value={selectedDeviceId ?? ''}
          onChange={(e) => setSelectedDeviceId(e.target.value)}
        >
          {devices.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <button onClick={enumerate}>Refrescar</button>
      </div>

      <div className="row">
        <button className="primary" onClick={start}>Iniciar captura</button>
        <button onClick={stop}>Detener</button>
      </div>

      <div className="row">
        <div className="status">Estado: {status}</div>
        <div className="quality">Calidad: {quality}</div>
      </div>

      <div className="preview">
        {pngDataUrl ? (
          <img src={pngDataUrl} alt="Fingerprint" />
        ) : (
          <div className="placeholder">Sin imagen capturada aún</div>
        )}
      </div>

      {error && <div className="error">{error}</div>}
    </section>
  )
}