import { useCallback, useEffect, useState } from 'react';
import type { GlossaryKey } from '../data/glossary';
import type { LayerId } from '../data/types';
import type { CopyState } from '../lib/hooks';
import { prefersReducedMotion } from '../lib/motion';
import { Hero } from '../sections/Hero';
import { ImpactStrip } from '../sections/ImpactStrip';
import { Work } from '../sections/Work';
import { About } from '../sections/About';
import { Contact } from '../sections/Contact';
import { ProofLabs } from '../sections/ProofLabs';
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

  const usedTerms = new Set<GlossaryKey>();

  return (
    <>
      <Hero
        copyState={copyState}
        onCopyEmail={onCopyEmail}
        onSelectLayer={handleSelectHeroLayer}
        usedTerms={usedTerms}
      />
      <ImpactStrip />
      <Work
        activeLayer={activeLayer}
        onChangeLayer={handleChangeLayer}
        focusRequestCount={focusRequestCount}
        usedTerms={usedTerms}
      />
      <ProofLabs />
      <About usedTerms={usedTerms} />
      <Contact copyState={copyState} onCopyEmail={onCopyEmail} />
    </>
  );
}
