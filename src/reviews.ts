// ILLUSTRATIVE PROTOTYPE DATASET. These reviews are fictional and written for this prototype.
// They are not real or verified customer feedback. Configurations and lead times match product.ts.
import type { FabricId, WidthId } from './product'

export type Topic = 'comfort' | 'fit' | 'fabric' | 'quality' | 'value' | 'delivery'
export type Use = 'Lounging' | 'Entertaining' | 'Everyday seating'

export const TOPICS: { id: Topic; label: string }[] = [
  { id: 'comfort', label: 'Comfort' },
  { id: 'fit', label: 'Fit & size' },
  { id: 'fabric', label: 'Color & fabric' },
  { id: 'quality', label: 'Quality' },
  { id: 'value', label: 'Value' },
  { id: 'delivery', label: 'Delivery' },
]

export interface Review {
  id: string
  name: string
  location?: string
  date: string // ISO
  rating: 1 | 2 | 3 | 4 | 5
  title: string
  body: string
  topics: Topic[]
  heightIn?: number
  width?: WidthId
  fabric?: FabricId
  ownedMonths?: number
  use?: Use
  household?: string
  photo?: { caption: string }
  helpful: number
}

export const REVIEWS: Review[] = [
  {
    id: 'r1',
    name: 'Priya S.',
    location: 'Philadelphia, PA',
    date: '2026-11-02',
    rating: 4,
    title: 'Lovely for lounging, too deep for sitting up',
    body:
      'I’m 5’1” and with my back against the cushion my feet don’t touch the floor. For working on a laptop I end up perched on the edge. Curled up in the evening it’s wonderful, and two lumbar pillows fixed most of it. I’d still buy it, but I wish I’d taken the seat depth more seriously.',
    topics: ['comfort', 'fit'],
    heightIn: 61,
    width: 84,
    fabric: 'oat',
    ownedMonths: 3,
    use: 'Everyday seating',
    helpful: 41,
  },
  {
    id: 'r2',
    name: 'Marcus T.',
    location: 'Austin, TX',
    date: '2026-09-18',
    rating: 5,
    title: 'Finally a sofa that fits someone my height',
    body:
      'At 6’3” most sofas leave my knees hanging off the front. Here my whole thigh is supported and I can lie on it lengthwise on the 108”. The back is on the low side, so my head isn’t supported when I lean back, but I expected that from the dimensions.',
    topics: ['comfort', 'fit'],
    heightIn: 75,
    width: 108,
    fabric: 'umber',
    ownedMonths: 5,
    use: 'Lounging',
    helpful: 33,
  },
  {
    id: 'r3',
    name: 'Hannah L.',
    location: 'Portland, OR',
    date: '2026-10-07',
    rating: 4,
    title: 'Moss looks different depending on the light',
    body:
      'In daylight it’s a soft sage; under our warm bulbs at night it goes much deeper, almost olive-brown. The velvet also changes tone depending on which way the pile is brushed. I ordered the swatch first, which helped, but the full sofa shifts more than the small sample did.',
    topics: ['fabric'],
    heightIn: 66,
    width: 96,
    fabric: 'moss',
    ownedMonths: 2,
    use: 'Entertaining',
    photo: { caption: 'Front room, morning light' },
    helpful: 52,
  },
  {
    id: 'r4',
    name: 'Daniel & Ro',
    location: 'Chicago, IL',
    date: '2026-08-21',
    rating: 4,
    title: 'Eighteen months with a dog and a toddler',
    body:
      'The performance linen has handled juice and muddy paws with soap and water. The seat cushions have softened and need flipping every week or two, otherwise they start to dip where we always sit. No issues with the frame. Oat hides dog hair better than we expected.',
    topics: ['quality', 'fabric'],
    heightIn: 70,
    width: 96,
    fabric: 'oat',
    ownedMonths: 18,
    use: 'Everyday seating',
    photo: { caption: 'Family room' },
    household: 'Dog and a toddler',
    helpful: 47,
  },
  {
    id: 'r5',
    name: 'Grace O.',
    location: 'Atlanta, GA',
    date: '2026-07-30',
    rating: 4,
    title: 'Delivery team was great, the wait was longer',
    body:
      'Moss was quoted at 5–6 weeks and it arrived just after week 6, with the date confirmed by text a few days before. The crew carried every module up to our third floor and took all the packaging. I’d have liked an update midway through the wait.',
    topics: ['delivery'],
    width: 96,
    fabric: 'moss',
    ownedMonths: 4,
    use: 'Lounging',
    helpful: 19,
  },
  {
    id: 'r6',
    name: 'Tom W.',
    location: 'Brooklyn, NY',
    date: '2026-11-20',
    rating: 5,
    title: 'Got up a walk-up stairwell without drama',
    body:
      'Our stair turn is tight, about 31” at the narrowest point. Because it comes in separate modules it all made it up, and setup took the crew about 20 minutes. The 84” fits our small living room with space to walk past the coffee table.',
    topics: ['fit', 'delivery'],
    heightIn: 69,
    width: 84,
    fabric: 'umber',
    ownedMonths: 1,
    use: 'Everyday seating',
    helpful: 28,
  },
  {
    id: 'r7',
    name: 'Leah M.',
    location: 'Denver, CO',
    date: '2026-06-12',
    rating: 4,
    title: 'Fair for what you get',
    body:
      'It isn’t cheap, but compared with similar modular sofas we tried in stores, the price felt reasonable for the construction. The Ivory upgrade added $150 and three weeks. Worth it for us, though the in-stock Oat would have been the practical choice.',
    topics: ['value', 'fabric'],
    heightIn: 65,
    width: 96,
    fabric: 'ivory',
    ownedMonths: 7,
    use: 'Entertaining',
    photo: { caption: 'Living room' },
    helpful: 14,
  },
  {
    id: 'r8',
    name: 'Sam K.',
    location: 'Seattle, WA',
    date: '2026-03-04',
    rating: 3,
    title: 'Not right for how we sit',
    body:
      'My partner and I both like to sit upright with our feet down, and the deep seat never worked for us. The return was straightforward. They collected it within the 30 days, minus the pickup fee. Good sofa, wrong sofa for us. Check the seat depth against how you actually sit.',
    topics: ['comfort', 'value'],
    heightIn: 64,
    width: 96,
    fabric: 'oat',
    ownedMonths: 1,
    use: 'Everyday seating',
    helpful: 36,
  },
  {
    id: 'r9',
    name: 'Ana R.',
    location: 'Miami, FL',
    date: '2025-12-15',
    rating: 5,
    title: 'Two years in and still the best seat in the house',
    body:
      'We’ve had ours for two years with a cat who considers the arms hers. The linen shows a little wear on the arm fronts, but nothing has pilled or torn and the frame feels as solid as day one. We zipped the covers off once for professional cleaning.',
    topics: ['quality'],
    heightIn: 67,
    width: 108,
    fabric: 'umber',
    ownedMonths: 24,
    use: 'Lounging',
    household: 'Cat',
    helpful: 39,
  },
  {
    id: 'r11',
    name: 'Jordan P.',
    location: 'Columbus, OH',
    date: '2026-09-02',
    rating: 4,
    title: 'Took a couple of weeks to get used to',
    body:
      'At 5’8” I can sit back with my feet on the floor, just. The cushions felt firmer than I expected at first and softened noticeably after a few weeks. It’s our everyday sofa for TV and reading, and I now reach for a pillow behind my back when I’m sitting up to work.',
    topics: ['comfort'],
    heightIn: 68,
    width: 96,
    fabric: 'umber',
    ownedMonths: 3,
    use: 'Everyday seating',
    helpful: 17,
  },
  {
    id: 'r10',
    name: 'Chris D.',
    date: '2026-10-28',
    rating: 5,
    title: 'Ivory is warmer than it looks online',
    body:
      'On my screen Ivory read as a cool white. In person it’s creamier, which we prefer, but it was a surprise. The texture is lovely and nubby. Order the swatch and look at it next to your walls before deciding.',
    topics: ['fabric', 'quality'],
    heightIn: 71,
    width: 84,
    fabric: 'ivory',
    ownedMonths: 2,
    use: 'Lounging',
    helpful: 22,
  },
]

export const ratingSummary = () => {
  const count = REVIEWS.length
  const avg = REVIEWS.reduce((s, r) => s + r.rating, 0) / count
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, count: REVIEWS.filter((r) => r.rating === n).length }))
  return { count, avg, dist }
}
