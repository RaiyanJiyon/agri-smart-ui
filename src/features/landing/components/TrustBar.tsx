import Image from 'next/image';
import { Eyebrow } from '@/shared/components/layout/ui';

const logos = [
  { name: 'Marshfield', src: '/assets/demo-logos/marshfield.svg' },
  { name: 'Pomona Labs', src: '/assets/demo-logos/pomona-labs.svg' },
  { name: 'Fernhouse', src: '/assets/demo-logos/fernhouse.svg' },
  { name: 'Delta Greens', src: '/assets/demo-logos/delta-greens.svg' },
  { name: 'Dunlin Farms', src: '/assets/demo-logos/dunlin-farms.svg' },
];

export function TrustBar() {
  return (
    <section className="py-16 text-center md:py-24">
      <Eyebrow>Illustrative Demo Partners</Eyebrow>
      <div
        className="trust-marquee mt-10"
        role="group"
        aria-label="Fictional partner logo concepts"
      >
        <div className="trust-marquee__track">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              className="trust-marquee__group"
              aria-hidden={copy === 1 ? true : undefined}
            >
              {logos.map((logo) => (
                <Image
                  key={`${copy}-${logo.name}`}
                  src={logo.src}
                  alt={logo.name}
                  width={248}
                  height={27}
                  className="h-7 w-auto max-w-40 cursor-pointer object-contain opacity-60 transition-opacity hover:opacity-100 md:h-8"
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
