import { Eyebrow } from '@/shared/components/layout/ui';

const brands = [
  'Blossom',
  'Iceberg',
  'Leafe',
  'Minty',
  'luminous',
  'Blossom',
  'Iceberg',
];

export function TrustBar() {
  return (
    <section className="py-16 text-center md:py-24">
      <Eyebrow>Trusted by Top Agriculture Leader</Eyebrow>
      <div
        className="trust-marquee mt-10"
        aria-label="Trusted agriculture partners"
      >
        <div className="trust-marquee__track">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              className="trust-marquee__group"
              aria-hidden={copy === 1 ? true : undefined}
            >
              {brands.map((brand, index) => (
                <span
                  key={`${copy}-${brand}-${index}`}
                  className="cursor-pointer text-xl font-semibold tracking-tight text-[#68756B]/60 transition-opacity hover:opacity-100 md:text-2xl"
                  style={{
                    opacity: index > 4 ? 0.35 : 0.8,
                    fontFamily: 'var(--font-display)',
                  }}
                >
                  {brand}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
