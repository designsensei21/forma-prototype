import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { getFabric, photo, type FabricId } from '../product'

/** Real AR models of the sofa. Oat and Umber use the closest available model colour. */
const AR_MODEL: Record<FabricId, { file: string; shownAs: string }> = {
  moss: { file: '/ar/moss.usdz', shownAs: 'Moss' },
  ivory: { file: '/ar/ivory.usdz', shownAs: 'Ivory' },
  oat: { file: '/ar/welsh.usdz', shownAs: 'a light neutral' },
  umber: { file: '/ar/welsh.usdz', shownAs: 'a light neutral' },
}

const supportsQuickLook = () => {
  const a = document.createElement('a')
  return !!(a.relList && a.relList.supports && a.relList.supports('ar'))
}

export function ArPanel({ fabric }: { fabric: FabricId }) {
  const f = getFabric(fabric)
  const model = AR_MODEL[fabric]
  const [qr, setQr] = useState('')
  const canAr = supportsQuickLook()
  const pageUrl = `${__LAN_ORIGIN__ || window.location.origin}/ar/view.html?fabric=${fabric}`

  useEffect(() => {
    if (canAr) return
    QRCode.toDataURL(pageUrl, { margin: 1, width: 360, color: { dark: '#272B24', light: '#F8F6F0' } }).then(setQr)
  }, [canAr, pageUrl])

  return (
    <div className="ar-panel">
      <div className="ar-media">
        <img src={photo(fabric, 'three-quarter')} alt={`The Sunday Sofa in ${f.name}`} />
      </div>
      <div className="ar-copy">
        <h2 className="display">See it at full size</h2>
        <p className="small">
          Place the sofa in your room through your phone’s camera, at true scale. Walk around it, check the depth against your coffee table, and
          see how it sits in your light.
        </p>
        {canAr ? (
          <a rel="ar" href={model.file} className="ar-launch">
            <img src={photo(fabric, 'three-quarter')} alt="" />
            <span className="btn btn-primary">Open in AR</span>
          </a>
        ) : (
          <div className="ar-qr">
            {qr && <img src={qr} alt="QR code to open this page on your phone" />}
            <p className="small">Scan with your iPhone camera. It opens in Safari, then tap Open in AR. Your phone needs to be on the same Wi‑Fi as this computer.</p>
          </div>
        )}
        <p className="xs ar-meta">
          AR model: 98" wide{model.shownAs === f.name ? '' : `, shown in ${model.shownAs}. Your selection is ${f.name}`}.
        </p>
      </div>
    </div>
  )
}
