import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-ink text-white mt-16">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div>
          <div className="font-display text-2xl font-bold tracking-[4px] mb-1">MAISON</div>
          <div className="font-body text-[9px] tracking-[5px] text-maison-400 mb-4">FASHION HOUSE</div>
          <p className="font-body text-xs text-white/50 leading-relaxed">Premium fashion curated for every lifestyle and occasion.</p>
        </div>
        {[
          { title: 'Shop', links: ['Women','Men','Kids','Ethnic','Sports','Footwear'] },
          { title: 'Help', links: ['FAQ','Shipping','Returns','Size Guide','Track Order'] },
          { title: 'Company', links: ['About','Careers','Press','Sustainability','Contact'] },
        ].map(col => (
          <div key={col.title}>
            <h4 className="font-body text-xs font-bold tracking-[3px] text-maison-400 mb-4">{col.title.toUpperCase()}</h4>
            <ul className="space-y-2">
              {col.links.map(l => (
                <li key={l}><Link href="#" className="font-body text-xs text-white/50 hover:text-white transition-colors">{l}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 py-4 text-center">
        <p className="font-body text-[11px] text-white/30">© 2025 Maison Fashion House. All rights reserved.</p>
      </div>
    </footer>
  );
}
