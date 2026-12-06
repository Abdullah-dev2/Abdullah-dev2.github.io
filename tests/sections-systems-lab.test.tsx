import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SeazeraSplitLens } from '../src/components/simulators/SeazeraSplitLens';
import {
  FEATURED_SYSTEMS,
  LAB_PROJECTS,
  SIMULATOR_DATA,
} from '../src/data/portfolio';
import { MoreWorkSection } from '../src/sections/MoreWorkSection';
import { SystemsSection } from '../src/sections/SystemsSection';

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

describe('SystemsSection', () => {
  beforeEach(() => {
    setMatchMedia();
  });

  afterEach(() => {
    setMatchMedia();
  });

  it('renders all 4 featured systems, connects simulators, and invokes dossier inspection', async () => {
    const user = userEvent.setup();
    const onInspect = vi.fn();

    render(<SystemsSection onInspectSystem={onInspect} />);

    const section = document.getElementById('systems');
    expect(section).not.toBeNull();
    expect(section).toHaveAttribute('aria-labelledby', 'systems-heading');

    for (const system of FEATURED_SYSTEMS) {
      const headingEl = document.getElementById(`system-title-${system.id}`);
      expect(headingEl).toBeInTheDocument();
      expect(headingEl).toHaveTextContent(system.title);
      expect(screen.getByText(system.subtitle)).toBeInTheDocument();
      expect(screen.getByText(system.summary)).toBeInTheDocument();
    }

    // Honest private production badges with zero broken private GitHub links
    expect(screen.getAllByText('Private Production System')).toHaveLength(4);
    expect(
      within(section as HTMLElement).queryAllByRole('link', {
        name: /github/i,
      })
    ).toHaveLength(0);

    // All 4 flagship simulators mounted
    expect(screen.getByText('Adwat AI Gateway Topology')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Run Deliberation/i })
    ).toBeInTheDocument();
    expect(screen.getByText('AI Fit-Out 3D & BIM Pipeline')).toBeInTheDocument();
    expect(screen.getByText('GoCare AI Beauty Suite')).toBeInTheDocument();

    const inspectButtons = screen.getAllByRole('button', {
      name: /Inspect Architecture/i,
    });
    expect(inspectButtons).toHaveLength(4);
    for (const btn of inspectButtons) {
      expect(btn).toHaveAttribute('data-cursor', 'INSPECT');
    }

    await user.click(inspectButtons[0]);
    expect(onInspect).toHaveBeenCalledTimes(1);
    expect(onInspect).toHaveBeenCalledWith(FEATURED_SYSTEMS[0]);

    await user.click(inspectButtons[2]);
    expect(onInspect).toHaveBeenCalledWith(FEATURED_SYSTEMS[2]);
  });

  it('forwards activeSimulatorTrigger updates and keeps content visible under reduced motion', () => {
    setMatchMedia({ '(prefers-reduced-motion: reduce)': true });
    const { container, rerender } = render(
      <SystemsSection
        onInspectSystem={vi.fn()}
        activeSimulatorTrigger={{ 'adwat-gateway': 0 }}
      />
    );

    const gatewayRoot = container.querySelector('[data-run-nonce]');
    expect(gatewayRoot).toHaveAttribute('data-run-nonce', '0');

    rerender(
      <SystemsSection
        onInspectSystem={vi.fn()}
        activeSimulatorTrigger={{ 'adwat-gateway': 1 }}
      />
    );
    expect(gatewayRoot).toHaveAttribute('data-run-nonce', '1');

    // Never leave default cards hidden behind opacity-0
    const articles = container.querySelectorAll('article');
    expect(articles).toHaveLength(4);
    articles.forEach((article) => {
      expect(article.className).not.toContain('opacity-0');
    });
  });
});

describe('SeazeraSplitLens', () => {
  beforeEach(() => {
    setMatchMedia();
  });

  afterEach(() => {
    setMatchMedia();
  });

  it('renders honest simulation badge, specimen labels, and ResNet50 6-class telemetry', () => {
    render(<SeazeraSplitLens />);

    expect(screen.getByText(/Interactive simulation/i)).toBeInTheDocument();
    expect(screen.getByText(/Raw Specimen Frame/i)).toBeInTheDocument();
    expect(screen.getByText(/Streptococcus Segmentation/i)).toBeInTheDocument();
    expect(screen.getByText(/ResNet50 \(PyTorch\)/i)).toBeInTheDocument();

    for (const cls of SIMULATOR_DATA.seazera.classes) {
      expect(screen.getByText(cls.label)).toBeInTheDocument();
      const pctText = `${(cls.confidence * 100).toFixed(1)}%`;
      expect(screen.getByText(pctText)).toBeInTheDocument();
    }
  });

  it('supports keyboard/range control, pointer drag, and U-Net vs YOLOv8m-seg toggle', async () => {
    const user = userEvent.setup();
    render(<SeazeraSplitLens />);

    const slider = screen.getByRole('slider', {
      name: /Segmentation lens split/i,
    });
    expect(slider).toHaveAttribute('min', '8');
    expect(slider).toHaveAttribute('max', '92');

    fireEvent.change(slider, { target: { value: '72' } });
    expect(slider).toHaveValue('72');
    expect(screen.getByTestId('seazera-split-stage')).toHaveAttribute(
      'data-split-pct',
      '72'
    );

    // Direct mouse/pointer drag on the scanner stage
    const stage = screen.getByTestId('seazera-split-stage');
    expect(stage).toHaveAttribute('data-cursor', 'DRAG LENS');
    vi.spyOn(stage, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 500,
      bottom: 250,
      width: 500,
      height: 250,
      toJSON: () => ({}),
    });
    fireEvent.mouseDown(stage, { clientX: 150 });
    fireEvent.mouseMove(stage, { clientX: 200 });
    fireEvent.mouseUp(stage, { clientX: 200 });
    expect(slider).toHaveValue('40');

    // Pointer-captured drag survives mouseLeave near stage edges until pointerup
    const pointerDownEvt = Object.assign(
      new MouseEvent('pointerdown', { bubbles: true, clientX: 250 }),
      { pointerId: 1 }
    );
    fireEvent(stage, pointerDownEvt);
    expect(slider).toHaveValue('50');

    fireEvent.mouseLeave(stage);

    const pointerMoveOutEvt = Object.assign(
      new MouseEvent('pointermove', { bubbles: true, clientX: 450 }),
      { pointerId: 1 }
    );
    fireEvent(stage, pointerMoveOutEvt);
    expect(slider).toHaveValue('90');

    // Unrelated multi-touch pointerUp does not end active drag
    const otherPointerUpEvt = Object.assign(
      new MouseEvent('pointerup', { bubbles: true, clientX: 120 }),
      { pointerId: 99 }
    );
    fireEvent(stage, otherPointerUpEvt);

    const stillDraggingMoveEvt = Object.assign(
      new MouseEvent('pointermove', { bubbles: true, clientX: 350 }),
      { pointerId: 1 }
    );
    fireEvent(stage, stillDraggingMoveEvt);
    expect(slider).toHaveValue('70');

    const pointerUpEvt = Object.assign(
      new MouseEvent('pointerup', { bubbles: true, clientX: 450 }),
      { pointerId: 1 }
    );
    fireEvent(stage, pointerUpEvt);

    const postReleaseMoveEvt = Object.assign(
      new MouseEvent('pointermove', { bubbles: true, clientX: 100 }),
      { pointerId: 1 }
    );
    fireEvent(stage, postReleaseMoveEvt);
    expect(slider).toHaveValue('70');

    // Initial U-Net (TF/Keras) telemetry & polygon geometry
    expect(
      screen.getByTestId('seazera-dice-readout')
    ).toHaveTextContent('0.918');
    expect(screen.getAllByTestId('seazera-lesion-polygon')).toHaveLength(
      SIMULATOR_DATA.seazera.models.unet.polygons.length
    );

    // Switch to YOLOv8m-seg
    await user.click(screen.getByRole('button', { name: /YOLOv8m-seg/i }));
    expect(
      screen.getByTestId('seazera-dice-readout')
    ).toHaveTextContent('0.896');
    expect(screen.getByTestId('seazera-iou-readout')).toHaveTextContent('0.812');
    expect(
      screen.getByTestId('seazera-latency-readout')
    ).toHaveTextContent('14 ms');
    expect(screen.getAllByTestId('seazera-lesion-polygon')).toHaveLength(
      SIMULATOR_DATA.seazera.models['yolov8m-seg'].polygons.length
    );
  });
});

describe('MoreWorkSection', () => {
  beforeEach(() => {
    setMatchMedia();
  });

  afterEach(() => {
    setMatchMedia();
  });

  it('filters Bento projects by category and preserves valid public links', async () => {
    const user = userEvent.setup();
    render(<MoreWorkSection />);

    const section = document.getElementById('lab');
    expect(section).not.toBeNull();
    expect(section).toHaveAttribute('aria-labelledby', 'lab-heading');

    // All 7 projects present initially + SeazeraSplitLens embedded
    for (const project of LAB_PROJECTS) {
      expect(screen.getByText(project.title)).toBeInTheDocument();
    }
    expect(
      screen.getByRole('slider', { name: /Segmentation lens split/i })
    ).toBeInTheDocument();

    // Public repos & live space links
    const anibotCard = screen
      .getByText(/AniBot/i)
      .closest('article') as HTMLElement;
    const anibotRepo = within(anibotCard).getByRole('link', {
      name: /GitHub|Repository|Source/i,
    });
    expect(anibotRepo).toHaveAttribute(
      'href',
      'https://github.com/Abdullah-dev2/Anime-Recommendation-System'
    );
    expect(anibotRepo).toHaveAttribute('target', '_blank');
    expect(anibotRepo).toHaveAttribute('rel', 'noopener noreferrer');

    const anibotLive = within(anibotCard).getByRole('link', {
      name: /Live Demo/i,
    });
    expect(anibotLive).toHaveAttribute(
      'href',
      'https://huggingface.co/spaces/Orsted0/Anime-recommender'
    );
    expect(anibotLive).toHaveAttribute('target', '_blank');
    expect(anibotLive).toHaveAttribute('rel', 'noopener noreferrer');

    const medicalCard = screen
      .getByText(/Medical RAG Chatbot/i)
      .closest('article') as HTMLElement;
    expect(
      within(medicalCard).getByRole('link', { name: /GitHub|Repository|Source/i })
    ).toHaveAttribute('href', 'https://github.com/Abdullah-dev2/Medical-Chatbot');

    const yoloCard = screen
      .getByText(/Hand Gesture Recognition \(YOLO\)/i)
      .closest('article') as HTMLElement;
    expect(
      within(yoloCard).getByRole('link', { name: /GitHub|Repository|Source/i })
    ).toHaveAttribute('href', 'https://github.com/Abdullah-dev2/YOLO_MODEL');
    expect(
      within(yoloCard).getByText(/Published Study · 95% Recognition Accuracy/i)
    ).toBeInTheDocument();

    // Private projects have zero dead links and display Private Production System badge
    for (const privateTitle of [
      /Seazera/i,
      /NEO — Arabic/i,
      /Wizlly/i,
      /Nayara Abaya/i,
    ]) {
      const card = screen.getByText(privateTitle).closest('article') as HTMLElement;
      expect(within(card).getByText('Private Production System')).toBeInTheDocument();
      expect(within(card).queryAllByRole('link')).toHaveLength(0);
    }

    // Filter to Computer Vision
    await user.click(screen.getByRole('button', { name: 'Computer Vision' }));
    expect(screen.getByText(/Seazera/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Hand Gesture Recognition \(YOLO\)/i)
    ).toBeInTheDocument();
    expect(screen.queryByText(/Nayara Abaya/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/AniBot/i)).not.toBeInTheDocument();

    // Filter to AI & Agents
    await user.click(screen.getByRole('button', { name: 'AI & Agents' }));
    expect(screen.getByText(/AniBot/i)).toBeInTheDocument();
    expect(screen.getByText(/Medical RAG Chatbot/i)).toBeInTheDocument();
    expect(screen.getByText(/NEO — Arabic/i)).toBeInTheDocument();
    expect(screen.getByText(/Wizlly/i)).toBeInTheDocument();
    expect(screen.queryByText(/Seazera/i)).not.toBeInTheDocument();

    // Filter to Full-Stack
    await user.click(screen.getByRole('button', { name: 'Full-Stack' }));
    expect(screen.getByText(/Nayara Abaya/i)).toBeInTheDocument();
    expect(screen.queryByText(/AniBot/i)).not.toBeInTheDocument();

    // Return to All
    await user.click(screen.getByRole('button', { name: 'All' }));
    expect(screen.getByText(/Seazera/i)).toBeInTheDocument();
    expect(screen.getByText(/AniBot/i)).toBeInTheDocument();
    expect(screen.getByText(/Nayara Abaya/i)).toBeInTheDocument();
  });

  it('filters cleanly under prefers-reduced-motion without GSAP Flip side effects', async () => {
    setMatchMedia({ '(prefers-reduced-motion: reduce)': true });
    const user = userEvent.setup();
    render(<MoreWorkSection />);

    await user.click(screen.getByRole('button', { name: 'Full-Stack' }));
    expect(screen.getByText(/Nayara Abaya/i)).toBeInTheDocument();
    expect(screen.queryByText(/Seazera/i)).not.toBeInTheDocument();
  });
});
