import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import FitOut3DRoomCanvas from '../src/components/canvas/FitOut3DRoomCanvas';
import { FitOutFallbackSurface } from '../src/components/canvas/FitOutFallbackSurface';
import { FitOutPipelineSim } from '../src/components/simulators/FitOutPipelineSim';
import { GoCareSuiteSim } from '../src/components/simulators/GoCareSuiteSim';
import { SIMULATOR_DATA } from '../src/data/portfolio';
import * as webglLib from '../src/lib/webgl';

function setMatchMedia(overrides: Record<string, boolean> = {}) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: overrides[query] ?? false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe('FitOut3DRoomCanvas & FitOutFallbackSurface', () => {
  beforeEach(() => {
    setMatchMedia();
  });

  afterEach(() => {
    setMatchMedia();
  });

  it('transforms isometric SVG blueprint geometry across all 4 pipeline stages', () => {
    const { rerender } = render(<FitOutFallbackSurface stage={0} />);
    const surface = screen.getByTestId('fitout-fallback-surface');
    expect(surface).toHaveAttribute('data-stage', '0');
    expect(surface).not.toHaveAttribute('data-cursor');
    expect(screen.getByTestId('fitout-svg-footprint')).toBeInTheDocument();
    expect(screen.queryByTestId('fitout-svg-solids')).not.toBeInTheDocument();
    expect(screen.queryByTestId('fitout-svg-tolerance')).not.toBeInTheDocument();

    rerender(<FitOutFallbackSurface stage={1} />);
    expect(surface).toHaveAttribute('data-stage', '1');
    expect(screen.getByTestId('fitout-svg-wireframe')).toBeInTheDocument();
    expect(screen.queryByTestId('fitout-svg-solids')).not.toBeInTheDocument();

    rerender(<FitOutFallbackSurface stage={2} />);
    expect(surface).toHaveAttribute('data-stage', '2');
    expect(screen.getByTestId('fitout-svg-solids')).toBeInTheDocument();
    expect(screen.queryByTestId('fitout-svg-tolerance')).not.toBeInTheDocument();

    rerender(<FitOutFallbackSurface stage={3} />);
    expect(surface).toHaveAttribute('data-stage', '3');
    expect(screen.getByTestId('fitout-svg-solids')).toBeInTheDocument();
    expect(screen.getByTestId('fitout-svg-tolerance')).toBeInTheDocument();
  });

  it('degrades gracefully to FitOutFallbackSurface when WebGL is unavailable', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const { unmount } = render(<FitOut3DRoomCanvas stage={2} />);
    const fallback = screen.getByTestId('fitout-fallback-surface');
    expect(fallback).toBeInTheDocument();
    expect(fallback).toHaveAttribute('data-stage', '2');
    unmount();

    errorSpy.mockRestore();
    warnSpy.mockRestore();
  });
});

describe('FitOutPipelineSim', () => {
  beforeEach(() => {
    setMatchMedia();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    setMatchMedia();
  });

  it('advances across all 4 AI Fit-Out pipeline stages with spec accuracy readout', async () => {
    const user = userEvent.setup();
    render(<FitOutPipelineSim />);

    expect(screen.getByText(/Interactive simulation/i)).toBeInTheDocument();
    expect(screen.getByTestId('fitout-status-badge')).toHaveAttribute('aria-live', 'polite');

    // Stage 0: Brief
    const stagePanel = screen.getByTestId('fitout-stage-panel');
    expect(within(stagePanel).getByText(/Executive Boardroom M01/i)).toBeInTheDocument();
    expect(screen.getByTestId('fitout-accuracy-score')).toHaveTextContent('98.4%');

    // Stage 1: AI Spec JSON
    await user.click(screen.getByRole('button', { name: /AI Spec JSON/i }));
    expect(screen.getByTestId('fitout-fallback-surface')).toHaveAttribute('data-stage', '1');
    expect(within(stagePanel).getByText(/meeting_room_m01/i)).toBeInTheDocument();
    expect(screen.getByTestId('fitout-accuracy-score')).toHaveTextContent('99.2%');

    // Stage 2: 3D .blend / IFC
    await user.click(screen.getByRole('button', { name: /3D \.blend \/ IFC/i }));
    expect(screen.getByTestId('fitout-fallback-surface')).toHaveAttribute('data-stage', '2');
    const schedule = screen.getByTestId('fitout-quantity-schedule');
    expect(within(schedule).getByText(/IfcWallStandardCase/i)).toBeInTheDocument();
    expect(within(schedule).getByText(/IfcCurtainWall/i)).toBeInTheDocument();
    expect(within(schedule).getByText(/IfcFurniture/i)).toBeInTheDocument();
    expect(within(schedule).getByText(/IfcLightFixture/i)).toBeInTheDocument();

    // Stage 3: Accuracy Check
    await user.click(screen.getByRole('button', { name: /Accuracy Check/i }));
    expect(screen.getByTestId('fitout-fallback-surface')).toHaveAttribute('data-stage', '3');
    expect(screen.getByTestId('fitout-accuracy-score')).toHaveTextContent('100%');
    for (const check of SIMULATOR_DATA.aiFitOut.stages[3].accuracyChecks) {
      expect(within(stagePanel).getByText(check.check)).toBeInTheDocument();
    }
  });

  it('supports automated pipeline playback, autoTriggerKey, and reduced motion', async () => {
    vi.useFakeTimers();
    const { rerender, unmount } = render(<FitOutPipelineSim autoTriggerKey={0} />);

    fireEvent.click(screen.getByRole('button', { name: /Run Pipeline/i }));
    expect(screen.getByTestId('fitout-fallback-surface')).toHaveAttribute('data-stage', '0');

    act(() => {
      vi.advanceTimersByTime(3600);
    });
    expect(screen.getByTestId('fitout-fallback-surface')).toHaveAttribute('data-stage', '3');
    expect(screen.getByTestId('fitout-accuracy-score')).toHaveTextContent('100%');

    // Reset back to Stage 0 and verify autoTriggerKey triggers under reduced motion
    setMatchMedia({ '(prefers-reduced-motion: reduce)': true });
    fireEvent.click(screen.getByRole('button', { name: /Brief/i }));
    expect(screen.getByTestId('fitout-fallback-surface')).toHaveAttribute('data-stage', '0');

    rerender(<FitOutPipelineSim autoTriggerKey={1} />);
    expect(screen.getByTestId('fitout-fallback-surface')).toHaveAttribute('data-stage', '3');
    unmount();
  });

  it('lazy-loads FitOut3DRoomCanvas when WebGL is supported and falls back cleanly on init failure', async () => {
    const canUseSpy = vi.spyOn(webglLib, 'canUseWebGL').mockReturnValue(true);
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const { unmount } = render(<FitOutPipelineSim />);

    await waitFor(() => {
      expect(screen.getByTestId('fitout-fallback-surface')).toBeInTheDocument();
    });

    unmount();
    canUseSpy.mockRestore();
    errorSpy.mockRestore();
    warnSpy.mockRestore();
  });
});

describe('GoCareSuiteSim', () => {
  beforeEach(() => {
    setMatchMedia();
  });

  afterEach(() => {
    vi.useRealTimers();
    setMatchMedia();
  });

  it('renders honest simulation label and Salon Aftercare contract verification by default', async () => {
    const user = userEvent.setup();
    render(<GoCareSuiteSim />);

    expect(screen.getByText(/Interactive simulation/i)).toBeInTheDocument();
    expect(screen.getByTestId('gocare-live-status')).toHaveAttribute('aria-live', 'polite');

    expect(screen.getByRole('button', { name: /Salon Aftercare Query/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Saudi Pricing Agent/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sub-200ms Recommender/i })).toBeInTheDocument();

    const aftercarePanel = screen.getByTestId('gocare-aftercare-panel');
    expect(
      within(aftercarePanel).getByText(
        SIMULATOR_DATA.goCare.aftercareScenario.responseHeadline
      )
    ).toBeInTheDocument();
    expect(within(aftercarePanel).getByText('schema_valid')).toBeInTheDocument();
    expect(within(aftercarePanel).getByText('fallback_ready')).toBeInTheDocument();
    expect(within(aftercarePanel).getByText('zero_hallucinated_sku')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Run Contract Check/i }));
    expect(within(aftercarePanel).getByText(/Sodium Lauryl Sulfate/i)).toBeInTheDocument();
  });

  it('switches GoCare AI Suite between Saudi Pricing Agent and Sub-200ms Recommender with EN/AR RTL toggle', async () => {
    const user = userEvent.setup();
    render(<GoCareSuiteSim />);

    // Saudi Pricing Agent mode
    await user.click(screen.getByRole('button', { name: /Saudi Pricing Agent/i }));
    const pricingPanel = screen.getByTestId('gocare-pricing-panel');
    expect(
      within(pricingPanel).getByText(SIMULATOR_DATA.goCare.pricingTargetProduct)
    ).toBeInTheDocument();
    expect(screen.getByTestId('gocare-recommended-price')).toHaveTextContent('259 SAR');
    expect(within(pricingPanel).getAllByText('deduped').length).toBeGreaterThanOrEqual(1);
    expect(within(pricingPanel).getByText(/Nice One KSA/i)).toBeInTheDocument();

    // Sub-200ms Recommender mode
    await user.click(screen.getByRole('button', { name: /Sub-200ms Recommender/i }));
    const recommenderPanel = screen.getByTestId('gocare-recommender-panel');
    expect(within(recommenderPanel).getByText('Cross-Sell')).toBeInTheDocument();
    expect(within(recommenderPanel).getByText('Upsell')).toBeInTheDocument();
    expect(within(recommenderPanel).getByText('Bundle')).toBeInTheDocument();
    expect(
      within(recommenderPanel).getByText(SIMULATOR_DATA.goCare.recommenderEval.hitRateAt5)
    ).toBeInTheDocument();
    expect(
      within(recommenderPanel).getByText(SIMULATOR_DATA.goCare.recommenderEval.ndcgAt5)
    ).toBeInTheDocument();

    // Click second catalog item
    const secondItem = SIMULATOR_DATA.goCare.catalogItems[1];
    await user.click(screen.getByRole('button', { name: new RegExp(secondItem.nameEn, 'i') }));
    expect(
      within(recommenderPanel).getByText(secondItem.recommendations.en[0].title)
    ).toBeInTheDocument();

    // Switch to AR Model and verify RTL Arabic rendering
    await user.click(screen.getByRole('button', { name: /AR Model/i }));
    const firstArRec = within(recommenderPanel).getByText(
      secondItem.recommendations.ar[0].title
    );
    expect(firstArRec).toBeInTheDocument();
    expect(firstArRec.closest('[dir="rtl"]')).not.toBeNull();

    // Switch back to EN Model
    await user.click(screen.getByRole('button', { name: /EN Model/i }));
    const firstEnRec = within(recommenderPanel).getByText(
      secondItem.recommendations.en[0].title
    );
    expect(firstEnRec).toBeInTheDocument();
    expect(firstEnRec.closest('[dir="ltr"]')).not.toBeNull();
  });

  it('handles autoTriggerKey updates cleanly in GoCareSuiteSim', () => {
    setMatchMedia({ '(prefers-reduced-motion: reduce)': true });
    const { rerender, unmount } = render(<GoCareSuiteSim autoTriggerKey={0} />);

    fireEvent.click(screen.getByRole('button', { name: /Sub-200ms Recommender/i }));
    const initialLatency = screen.getByTestId('gocare-latency-readout').textContent;

    rerender(<GoCareSuiteSim autoTriggerKey={1} />);
    expect(screen.getByTestId('gocare-recommender-panel')).toBeInTheDocument();
    expect(initialLatency).toMatch(/ms/i);
    unmount();
  });
});
