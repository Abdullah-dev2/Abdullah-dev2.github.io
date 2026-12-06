import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AdwatGatewaySim } from '../src/components/simulators/AdwatGatewaySim';
import { LlmCouncilSim } from '../src/components/simulators/LlmCouncilSim';
import { SIMULATOR_DATA } from '../src/data/portfolio';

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

describe('AdwatGatewaySim', () => {
  beforeEach(() => {
    setMatchMedia();
  });

  afterEach(() => {
    vi.useRealTimers();
    setMatchMedia();
  });

  it('renders honest simulation label, gateway SVG topology nodes, and scenario controls', () => {
    render(<AdwatGatewaySim />);

    expect(screen.getByText(/Interactive simulation/i)).toBeInTheDocument();

    for (const scenario of SIMULATOR_DATA.adwatGateway.scenarios) {
      const btn = screen.getByRole('button', {
        name: new RegExp(scenario.label, 'i'),
      });
      expect(btn).toBeInTheDocument();
      expect(btn).toHaveAttribute('data-cursor', 'RUN ROUTE');
    }

    const topology = screen.getByRole('img', {
      name: /Adwat AI Platform gateway routing topology/i,
    });
    expect(topology).toBeInTheDocument();
    expect(screen.getByText(/Workspace Client/i)).toBeInTheDocument();
    expect(screen.getByText(/Nginx · Strict CSP/i)).toBeInTheDocument();
    expect(screen.getByText(/FastAPI Async Gateway/i)).toBeInTheDocument();
    expect(screen.getByText(/PostgreSQL 16/i)).toBeInTheDocument();
    expect(screen.getByText(/GoCare External Prober/i)).toBeInTheDocument();
    expect(screen.getByText(/USD Credit Meter/i)).toBeInTheDocument();
  });

  it('switches gateway routing scenarios and updates USD cost, latency, and aria-live audit log', async () => {
    const user = userEvent.setup();
    render(<AdwatGatewaySim />);

    const logRegion = screen.getByTestId('gateway-audit-log');
    expect(logRegion).toHaveAttribute('aria-live', 'polite');

    expect(screen.getByTestId('gateway-cost-readout')).toHaveTextContent('$0.0042');
    expect(screen.getByTestId('gateway-latency-readout')).toHaveTextContent('148 ms');

    await user.click(screen.getByRole('button', { name: /GoCare External Probe/i }));
    expect(screen.getByTestId('gateway-cost-readout')).toHaveTextContent('$0.0000');
    expect(screen.getByTestId('gateway-latency-readout')).toHaveTextContent('34 ms');
    expect(within(logRegion).getByText(/\/v1\.5b\/health/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Admin Security Audit/i }));
    expect(screen.getByTestId('gateway-cost-readout')).toHaveTextContent('$0.0008');
    expect(screen.getByTestId('gateway-latency-readout')).toHaveTextContent('62 ms');
    expect(within(logRegion).getByText(/strict CSP|forwarded-IP/i)).toBeInTheDocument();
  });

  it('handles autoTriggerKey updates, rapid switching, and reduced motion cleanly', () => {
    setMatchMedia({ '(prefers-reduced-motion: reduce)': true });
    const { container, rerender, unmount } = render(
      <AdwatGatewaySim autoTriggerKey={0} />
    );

    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute('data-run-nonce', '0');

    fireEvent.click(screen.getByRole('button', { name: /GoCare External Probe/i }));
    fireEvent.click(screen.getByRole('button', { name: /Admin Security Audit/i }));
    expect(screen.getByTestId('gateway-cost-readout')).toHaveTextContent('$0.0008');
    expect(root).toHaveAttribute('data-run-nonce', '2');

    rerender(<AdwatGatewaySim autoTriggerKey={1} />);
    expect(root).toHaveAttribute('data-run-nonce', '3');
    expect(screen.getByTestId('gateway-audit-log')).toBeInTheDocument();
    unmount();
  });
});

describe('LlmCouncilSim', () => {
  beforeEach(() => {
    setMatchMedia();
  });

  afterEach(() => {
    vi.useRealTimers();
    setMatchMedia();
  });

  it('renders honest simulation label, prompt tabs, council controls, and boardroom seats', () => {
    render(<LlmCouncilSim />);

    expect(screen.getByText(/Interactive simulation/i)).toBeInTheDocument();

    const runButton = screen.getByRole('button', { name: /Run Deliberation/i });
    expect(runButton).toHaveAttribute('data-cursor', 'RUN COUNCIL');

    const promptButtons = screen.getAllByRole('button', { name: /Prompt/i });
    expect(promptButtons).toHaveLength(2);

    expect(screen.getByRole('button', { name: /Stage 1/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Stage 2/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Stage 3/i })).toBeInTheDocument();

    expect(screen.getAllByText(/Seat A/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Seat B/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Seat C/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Devil's Advocate/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Neutral Chairman/i).length).toBeGreaterThanOrEqual(1);
  });

  it('runs 3-stage choreographed LLM Council deliberation and reveals verdict', () => {
    vi.useFakeTimers();
    render(<LlmCouncilSim />);

    const prompt1 = SIMULATOR_DATA.llmCouncil.prompts[0];

    fireEvent.click(screen.getByRole('button', { name: /Run Deliberation/i }));

    expect(screen.getByText('SUPPORT')).toBeInTheDocument();
    expect(screen.getByText('CONDITIONAL')).toBeInTheDocument();
    expect(screen.getByText('OPPOSE')).toBeInTheDocument();
    expect(screen.queryByTestId('council-verdict-card')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1300);
    });
    expect(screen.getByText(prompt1.devilsAdvocate.objection)).toBeInTheDocument();
    expect(screen.getAllByTestId('council-critique-arc')).toHaveLength(3);

    act(() => {
      vi.advanceTimersByTime(1400);
    });
    const verdict = screen.getByTestId('council-verdict-card');
    expect(verdict).toBeInTheDocument();
    expect(within(verdict).getByText(prompt1.chairman.consensus)).toBeInTheDocument();
    expect(within(verdict).getByText(prompt1.chairman.disagreements)).toBeInTheDocument();
    expect(within(verdict).getByText('$0.0129')).toBeInTheDocument();
  });

  it('supports direct stage inspection pills and executive prompt switching', async () => {
    const user = userEvent.setup();
    render(<LlmCouncilSim />);

    await user.click(screen.getByRole('button', { name: /Stage 3/i }));
    expect(screen.getByTestId('council-verdict-card')).toBeInTheDocument();

    const promptButtons = screen.getAllByRole('button', { name: /Prompt/i });
    await user.click(promptButtons[1]);
    expect(screen.getByText(/Prompt 2/i)).toBeInTheDocument();
    expect(screen.getByText(SIMULATOR_DATA.llmCouncil.prompts[1].prompt)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Stage 3/i }));
    expect(
      within(screen.getByTestId('council-verdict-card')).getByText('$0.0114')
    ).toBeInTheDocument();
  });

  it('jumps directly to final verdict under prefers-reduced-motion on Run Deliberation and autoTriggerKey', async () => {
    setMatchMedia({ '(prefers-reduced-motion: reduce)': true });
    const user = userEvent.setup();
    const { rerender, unmount } = render(<LlmCouncilSim autoTriggerKey={0} />);

    expect(screen.queryByTestId('council-verdict-card')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Run Deliberation/i }));
    expect(screen.getByTestId('council-verdict-card')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Stage 1/i }));
    expect(screen.queryByTestId('council-verdict-card')).not.toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: /Prompt/i })[1]);
    rerender(<LlmCouncilSim autoTriggerKey={1} />);
    expect(
      within(screen.getByTestId('council-verdict-card')).getByText('$0.0114')
    ).toBeInTheDocument();
    unmount();
  });
});
