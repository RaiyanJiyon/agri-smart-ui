import { MotionItem } from '@/shared/components/layout/motion';
import Image from 'next/image';
import { Eyebrow } from '@/shared/components/layout/ui';

type Item = { name: string; quote: string; image: string; brand?: string };

const columns: Item[][] = [
  [
    {
      name: 'Robert Davis',
      image: '/assets/testimonials/robert-davis.jpg',
      quote:
        'AgriSmart told me to change my planting mix based on my soil report, and my yield improved noticeably this season.',
    },
    {
      brand: 'Minty',
      name: 'Minty',
      image: '/assets/testimonials/minty.jpg',
      quote:
        'Our members log in from phones in the field and get a crop recommendation in under a minute. Adoption was instant.',
    },
  ],
  [
    {
      brand: 'Leafe',
      name: 'Leafe',
      image: '/assets/testimonials/leafe.jpg',
      quote:
        'The photo diagnosis caught leaf blight in one of our citrus blocks early. We treated it before it moved across the orchard.',
    },
    {
      name: 'David Wilson',
      image: '/assets/testimonials/david-wilson.jpg',
      quote:
        'I asked the assistant about fertiliser timing at midnight and had a clear answer right away.',
    },
  ],
  [
    {
      name: 'Maria Thompson',
      image: '/assets/testimonials/maria-thompson.jpg',
      quote:
        'Seeing my past recommendations in one dashboard changed how I plan. I now treat each field on its own data.',
    },
    {
      brand: 'Iceberg',
      name: 'Iceberg',
      image: '/assets/testimonials/iceberg.jpg',
      quote:
        'Soil values in, crop suggestions out. It is the simplest tool our agronomy team has rolled out.',
    },
  ],
  [
    {
      brand: 'luminous',
      name: 'luminous',
      image: '/assets/testimonials/luminous.jpg',
      quote:
        'Signing in works the same on every device, and even our older farmhands picked it up in one afternoon.',
    },
    {
      name: 'Grace Lin',
      image: '/assets/testimonials/grace-lin.jpg',
      quote:
        'Two seasons of following the recommendations and our input costs are down 28% with no drop in yield.',
    },
  ],
];

function Card({ item }: { item: Item }) {
  return (
    <MotionItem
      hover
      className="testimonial-card cursor-pointer rounded-[1.75rem] border border-[#D4DAC8] bg-[#F2F4EA]/60 p-5 transition-shadow hover:shadow-lg"
    >
      <div className="flex items-center gap-3">
        <Image
          src={item.image}
          alt=""
          aria-hidden="true"
          width={36}
          height={36}
          className="size-9 rounded-full object-cover ring-1 ring-[#132A1D]/10"
        />
        <span className="text-sm font-semibold">{item.name}</span>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-[#68756B]">
        “{item.quote}”
      </p>
    </MotionItem>
  );
}

export function Testimonials() {
  return (
    <section className="py-16 text-center md:py-24">
      <Eyebrow>Testimonials</Eyebrow>
      <h2 className="mx-auto mt-6 max-w-2xl text-3xl font-bold leading-tight md:text-5xl">
        What Farmers & Partners Say About AgriSmart
      </h2>

      <div className="testimonial-marquee mt-12 text-left">
        <div className="testimonial-marquee__track">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              className="testimonial-marquee__group"
              aria-hidden={copy === 1 ? true : undefined}
            >
              {columns.map((col, i) => (
                <div
                  key={`${copy}-${i}`}
                  className={`testimonial-marquee__column flex flex-col gap-6 ${i % 2 === 1 ? 'lg:mt-10' : ''}`}
                >
                  {col.map((item) => (
                    <Card key={item.quote} item={item} />
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
