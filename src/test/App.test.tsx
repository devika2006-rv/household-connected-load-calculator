import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
  window.scrollTo = vi.fn();
});

describe('Household Connected Load Calculator UI', () => {
  it('renders header, instruction, first 5 categories, and Show More button by default', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /Connected Load Calculator/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Household Energy Survey \| Vasudha Foundation/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Select household appliances and enter their quantities to calculate the total connected load\./i
      )
    ).toBeInTheDocument();

    // First 5 visible
    expect(screen.getByRole('button', { name: /LED Bulb/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Tube Light/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ceiling Fan/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Refrigerator/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Mixer Grinder/i })).toBeInTheDocument();

    // Remaining 7 hidden initially
    expect(screen.queryByRole('button', { name: /Rice Cooker/i })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Air Conditioner/i })
    ).not.toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: /Show More Appliances/i })
    ).toBeInTheDocument();
  });

  it('shows validation message instead of 0 result when calculating with no selections', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(
      screen.getByRole('button', { name: /Calculate Connected Load/i })
    );

    expect(
      screen.getByText(/Please select at least one appliance/i)
    ).toBeInTheDocument();
    expect(screen.queryByTestId('result-kw')).not.toBeInTheDocument();
  });

  it('handles repeated plus/minus interactions without going negative and preserves state on collapse', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Open Ceiling Fan
    const fanHeader = screen.getByRole('button', { name: /Ceiling Fan/i });
    await user.click(fanHeader);

    const normalDec = screen.getByRole('button', {
      name: /Decrease Normal Fan quantity/i,
    });
    const normalInc = screen.getByRole('button', {
      name: /Increase Normal Fan quantity/i,
    });
    expect(normalDec).toBeDisabled();

    await user.click(normalInc);
    await user.click(normalInc);
    await user.click(normalInc);
    await user.click(normalDec);
    expect(
      screen.getByRole('spinbutton', { name: /Normal Fan quantity/i })
    ).toHaveValue(2);

    // Close and reopen Ceiling Fan
    await user.click(fanHeader);
    expect(
      screen.queryByRole('spinbutton', { name: /Normal Fan quantity/i })
    ).not.toBeInTheDocument();
    await user.click(fanHeader);
    expect(
      screen.getByRole('spinbutton', { name: /Normal Fan quantity/i })
    ).toHaveValue(2);
  });

  it('preserves hidden category quantities when toggling Show More / Show Less', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(
      screen.getByRole('button', { name: /Show More Appliances/i })
    );
    expect(screen.getByRole('button', { name: /Show Less/i })).toBeInTheDocument();

    // Select 1 Rice Cooker (700 W)
    await user.click(screen.getByRole('button', { name: /Rice Cooker/i }));
    await user.click(
      screen.getByRole('button', { name: /Increase Rice Cooker quantity/i })
    );

    // Collapse list
    await user.click(screen.getByRole('button', { name: /Show Less/i }));
    expect(screen.queryByRole('button', { name: /Rice Cooker/i })).not.toBeInTheDocument();

    // Badge reminds user 1 hidden category is selected
    expect(
      screen.getByRole('button', { name: /Show More Appliances.*1 selected/i })
    ).toBeInTheDocument();

    // Calculate still includes hidden Rice Cooker
    await user.click(
      screen.getByRole('button', { name: /Calculate Connected Load/i })
    );
    expect(screen.getByTestId('result-kw')).toHaveTextContent('0.700 kW');
    expect(screen.getByTestId('result-watts')).toHaveTextContent('700 Watts');
  });

  it('runs combined Test Case 8 + custom device add, edit, remove, and uncommitted input safeguard', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Add 5 LED Bulbs
    await user.click(screen.getByRole('button', { name: /LED Bulb/i }));
    const bulbInc = screen.getByRole('button', {
      name: /Increase LED Bulb quantity/i,
    });
    for (let i = 0; i < 5; i += 1) await user.click(bulbInc);

    // Add 3 Normal Fans + 2 BLDC Fans
    await user.click(screen.getByRole('button', { name: /Ceiling Fan/i }));
    const normalInc = screen.getByRole('button', {
      name: /Increase Normal Fan quantity/i,
    });
    for (let i = 0; i < 3; i += 1) await user.click(normalInc);
    const bldcInc = screen.getByRole('button', {
      name: /Increase BLDC Fan quantity/i,
    });
    await user.click(bldcInc);
    await user.click(bldcInc);

    // Add 1 Single Door Refrigerator
    await user.click(screen.getByRole('button', { name: /Refrigerator/i }));
    await user.click(
      screen.getByRole('button', {
        name: /Increase Single Door Refrigerator quantity/i,
      })
    );

    // Add 1 Mixer Grinder
    await user.click(screen.getByRole('button', { name: /Mixer Grinder/i }));
    await user.click(
      screen.getByRole('button', { name: /Increase Mixer Grinder quantity/i })
    );

    // Expand remaining categories
    await user.click(
      screen.getByRole('button', { name: /Show More Appliances/i })
    );

    // Add 1 Rice Cooker
    await user.click(screen.getByRole('button', { name: /Rice Cooker/i }));
    await user.click(
      screen.getByRole('button', { name: /Increase Rice Cooker quantity/i })
    );

    // Add 1 LED TV
    await user.click(screen.getByRole('button', { name: /Television/i }));
    await user.click(
      screen.getByRole('button', { name: /Increase LED TV quantity/i })
    );

    // Calculate Test Case 8
    await user.click(
      screen.getByRole('button', { name: /Calculate Connected Load/i })
    );
    expect(screen.getByTestId('result-kw')).toHaveTextContent('1.845 kW');
    expect(screen.getByTestId('result-watts')).toHaveTextContent('1,845 Watts');

    // Try adding invalid custom device (0 wattage)
    await user.type(screen.getByLabelText(/Device Name/i), 'Computer');
    await user.type(screen.getByLabelText(/Device Power \(Watts\)/i), '0');
    await user.clear(screen.getByLabelText(/^Quantity$/i));
    await user.type(screen.getByLabelText(/^Quantity$/i), '2');
    await user.click(screen.getByRole('button', { name: /Add Device/i }));
    expect(screen.getByText(/greater than 0 W/i)).toBeInTheDocument();

    // Uncommitted invalid draft must NOT alter calculation
    await user.click(
      screen.getByRole('button', { name: /Calculate Connected Load/i })
    );
    expect(screen.getByTestId('result-watts')).toHaveTextContent('1,845 Watts');
    expect(
      screen.getByText(/Uncommitted custom device inputs are not included/i)
    ).toBeInTheDocument();

    // Fix wattage to 200 and add Computer (2 × 200 = 400 W)
    const powerInput = screen.getByLabelText(/Device Power \(Watts\)/i);
    await user.clear(powerInput);
    await user.type(powerInput, '200');
    await user.click(screen.getByRole('button', { name: /Add Device/i }));

    // Result updates to 1845 + 400 = 2245 W / 2.245 kW
    expect(screen.getByTestId('result-watts')).toHaveTextContent('2,245 Watts');
    expect(screen.getByTestId('result-kw')).toHaveTextContent('2.245 kW');

    // Prevent duplicate custom device name (case-insensitive)
    await user.type(screen.getByLabelText(/Device Name/i), 'computer');
    await user.type(screen.getByLabelText(/Device Power \(Watts\)/i), '150');
    await user.click(screen.getByRole('button', { name: /Add Device/i }));
    expect(screen.getByText(/is already added/i)).toBeInTheDocument();
    await user.clear(screen.getByLabelText(/Device Name/i));
    await user.clear(screen.getByLabelText(/Device Power \(Watts\)/i));

    // Edit Computer custom device from 200 W to 250 W (2 × 250 = 500 W)
    await user.click(screen.getByRole('button', { name: /Edit Computer/i }));
    const editPower = screen.getByLabelText(/Power \(W\)/i);
    await user.clear(editPower);
    await user.type(editPower, '250');
    await user.click(screen.getByRole('button', { name: /Save Changes/i }));
    expect(screen.getByTestId('result-watts')).toHaveTextContent('2,345 Watts');
    expect(screen.getByTestId('result-kw')).toHaveTextContent('2.345 kW');

    // Remove Computer custom device
    await user.click(screen.getByRole('button', { name: /Remove Computer/i }));
    expect(screen.getByTestId('result-watts')).toHaveTextContent('1,845 Watts');
    expect(screen.getByTestId('result-kw')).toHaveTextContent('1.845 kW');
  });

  it('asks for confirmation before resetting and clears all state when confirmed', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /LED Bulb/i }));
    await user.click(
      screen.getByRole('button', { name: /Increase LED Bulb quantity/i })
    );
    await user.click(
      screen.getByRole('button', { name: /Calculate Connected Load/i })
    );
    expect(screen.getByTestId('result-watts')).toHaveTextContent('9 Watts');

    // Open reset modal and cancel
    await user.click(screen.getByRole('button', { name: /^Reset$/i }));
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /Cancel/i }));
    expect(screen.getByTestId('result-watts')).toHaveTextContent('9 Watts');

    // Confirm reset
    await user.click(screen.getByRole('button', { name: /^Reset$/i }));
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: /Reset All/i,
      })
    );
    expect(screen.queryByTestId('result-watts')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Reset$/i })).toBeDisabled();
  });
});
