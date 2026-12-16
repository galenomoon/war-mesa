import { toDataURL } from 'qrcode'
import { useEffect, useState } from 'react'

type QrCodeImageProps = { value: string; className?: string }

export function QrCodeImage({ value, className = 'size-56' }: QrCodeImageProps) {
  const [dataUrl, setDataUrl] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    void toDataURL(value, { margin: 1, width: 512, color: { dark: '#0e1114', light: '#e9e4d8' } }).then((url) => {
      if (!cancelled) setDataUrl(url)
    })
    return () => {
      cancelled = true
    }
  }, [value])

  if (!dataUrl) return <div className={`${className} rounded-2xl bg-panel-raised`} />
  return <img src={dataUrl} alt={`QR code para ${value}`} className={`${className} rounded-2xl`} />
}
