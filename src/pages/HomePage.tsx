import { useCallback, useEffect, useState } from 'react';
import type { LayerId } from '../data/types';
import type { CopyState } from '../lib/hooks';
import { prefersReducedMotion } from '../lib/motion';
import { Hero } from '../sections/Hero';
import { ImpactStrip } from '../sections/ImpactStrip';
import { Work } from '../sections/Work';
import { About } from '../sections/About';
import { Contact } from '../sections/Contact';
import type { FilterValue } from '../components/LayerFilter';

export interface HomePageProps {
  copyState: CopyState;
  onCopyEmail: () => void;
}

function updateUrlLayer(value: FilterValue) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (value === 'all') {
    url.searchParams.delete('layer');
  } else {
    url.searchParams.set('layer', value);
  }
  window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
}

export function HomePage({ copyState, onCopyEmail }: HomePageProps) {
  const [activeLayer, setActiveLayer] = useState<FilterValue>('all');
  const [focusRequestCount, setFocusRequestCount] = useState(0);

  const handleChangeLayer = useCallback((value: FilterValue) => {
    setActiveLayer(value);
    updateUrlLayer(value);
  }, []);

  const handleSelectHeroLayer = useCallback((layerId: LayerId) => {
    setActiveLayer(layerId);
    updateUrlLayer(layerId);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('layer-filter', { detail: layerId }));
      const workEl = document.getElementById('work');
      if (workEl && typeof workEl.scrollIntoView === 'function') {
        workEl.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }
    }
    setFocusRequestCount((n) => n + 1);
  }, []);

  useEffect(() => {
    const onExternalFilter = (event: Event) => {
      const detail = (event as CustomEvent<LayerId>).detail;
      if (detail) {
        setActiveLayer(detail);
        updateUrlLayer(detail);
      }
    };
    window.addEventListener('layer-filter', onExternalFilter);
    return () => window.removeEventListener('layer-filter', onExternalFilter);
  }, []);

  return (
    <>
      <Hero
        copyState={copyState}
        onCopyEmail={onCopyEmail}
        onSelectLayer={handleSelectHeroLayer}
      />
      <ImpactStrip />
      <Work
        activeLayer={activeLayer}
        onChangeLayer={handleChangeLayer}
        focusRequestCount={focusRequestCount}
      />
      <section id="labs" aria-labelledby="labs-heading" className="border-t border-[var(--line)] py-16 lg:py-24">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.08em] text-fg-3">Interactive workbench</p>
          <h2 id="labs-heading" className="mt-3 font-serif text-[clamp(2rem,3.4vw,3rem)] leading-none tracking-[-0.02em] text-fg">
            Proof Labs
          </h2>
        </div>
      </section>
      <About />
      <Contact copyState={copyState} onCopyEmail={onCopyEmail} />
    </>
  );
}
