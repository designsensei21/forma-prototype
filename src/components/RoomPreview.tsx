import { cutout, getFabric } from '../product'
import { navigate, useStore } from '../store'
import { SAMPLE_SCENE, primeSampleScene } from '../pages/SeeInSpace'

// Show the part of the portrait sample photo around the sofa: rows 25%–90% of its height.
const CROP_TOP = 0.34
const CROP_H = 0.5625

/**
 * A live preview of the try-on: the sample room with its sofa removed and this exact configuration placed at the
 * same true scale the try-on uses. Changes with the selected width and fabric.
 */
export function RoomPreview() {
  const { config } = useStore()
  const fabric = getFabric(config.fabric)

  const s = SAMPLE_SCENE
  const perInch = Math.hypot(s.calib.b.x - s.calib.a.x, (s.calib.b.y - s.calib.a.y) / s.aspect) / s.calib.inches
  const w = config.width * s.angleW * perInch // fraction of photo width
  const h = s.angleH * perInch * s.aspect // fraction of photo height
  const frameAspect = 1 / (CROP_H / s.aspect) // width / height of the visible crop

  const left = s.left
  const openSample = () => {
    primeSampleScene(config.width)
    navigate('space')
  }

  return (
    <section className="picture-home" aria-labelledby="picture-home-h">
      <button className="ph-visual" style={{ aspectRatio: String(frameAspect) }} onClick={openSample} aria-label="Explore the Sunday in a sample room">
        <div className="rp-photo" style={{ top: `${(-CROP_TOP / CROP_H) * 100}%` }}>
          <img src={s.clean} alt="" />
          <div className="rp-sofa" style={{ left: `${left * 100}%`, top: `${(s.bottom - h) * 100}%`, width: `${w * 100}%`, height: `${h * 100}%` }}>
            <img src={cutout(config.fabric).replace('cutout.png', 'cutout-angle.png')} alt="" style={{ transform: 'scaleX(-1)' }} />
          </div>
          <img className="rp-occluder" src={s.occluder} alt="" />
        </div>
      </button>
      <div className="ph-copy">
        <h2 id="picture-home-h" className="display ph-h">
          Picture it at home.
        </h2>
        <p className="ph-lede">See your {config.width}" {fabric.name} at true scale in a photo of your own room.</p>
        <button className="btn btn-primary" onClick={() => navigate('space')}>
          Try it in your space
        </button>
      </div>
    </section>
  )
}
