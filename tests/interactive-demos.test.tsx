import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { SeazeraSplitLens } from '../src/components/simulators/SeazeraSplitLens';
import { GestureControlDemo } from '../src/components/simulators/GestureControlDemo';

describe('Interactive CV-aligned demos', () => {
  it('adjusts split position via slider, pointer capture across mouseLeave, and toggles YOLO box in SeazeraSplitLens', async () => {
    const user = userEvent.setup();
    render(<SeazeraSplitLens />);

    const slider = screen.getByRole('slider', { name: /Segmentation lens split/i });
    fireEvent.change(slider, { target: { value: '74' } });
    expect(slider).toHaveValue('74');

    const stage = screen.getByTestId('seazera-lens-stage');
    stage.getBoundingClientRect = () =>
      ({ left: 0, width: 200, top: 0, height: 100, right: 200, bottom: 100, x: 0, y: 0, toJSON: () => {} }) as DOMRect;
    const pointerDown = new MouseEvent('pointerdown', { bubbles: true, button: 0, clientX: 60 });
    Object.defineProperty(pointerDown, 'pointerId', { value: 1 });
    fireEvent(stage, pointerDown);
    fireEvent.mouseLeave(stage);
    const pointerMove = new MouseEvent('pointermove', { bubbles: true, clientX: 140 });
    Object.defineProperty(pointerMove, 'pointerId', { value: 1 });
    fireEvent(stage, pointerMove);
    expect(slider).toHaveValue('70');
    const pointerUp = new MouseEvent('pointerup', { bubbles: true, clientX: 140 });
    Object.defineProperty(pointerUp, 'pointerId', { value: 1 });
    fireEvent(stage, pointerUp);

    expect(screen.getByTestId('yolo-bbox-overlay')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /YOLO box: On/i }));
    expect(screen.queryByTestId('yolo-bbox-overlay')).not.toBeInTheDocument();
  });

  it('visibly updates live workstation HUD state when clicking gestures in GestureControlDemo', async () => {
    const user = userEvent.setup();
    render(<GestureControlDemo />);

    expect(screen.getByText('64%')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Volume Up/i }));
    expect(screen.getByText('78%')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Toggle Mute/i }));
    expect(screen.getByText('Mute')).toBeInTheDocument();
    expect(screen.getByTestId('hud-icon-muted')).toBeInTheDocument();

    // Non-audio gestures must show their own icon even while audio is muted
    await user.click(screen.getByRole('button', { name: /Voice Assistant/i }));
    expect(screen.getByText(/Voice assistant active/i)).toBeInTheDocument();
    expect(screen.getByTestId('hud-icon-voice')).toBeInTheDocument();

    // Unmuting restores the active audio icon on Toggle Mute
    await user.click(screen.getByRole('button', { name: /Toggle Mute/i }));
    expect(screen.getByTestId('hud-icon-audio')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Restart Prompt/i }));
    expect(screen.getByText(/hold 2\.0 s to confirm system restart/i)).toBeInTheDocument();
    expect(screen.getByTestId('hud-icon-restart')).toBeInTheDocument();
  });
});
