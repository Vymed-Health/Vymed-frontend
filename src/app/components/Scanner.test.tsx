import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Scanner } from './Scanner';
import { LanguageProvider } from '../lib/i18n';

describe('Scanner Component', () => {
  const mockOnScanComplete = vi.fn();
  const mockOnClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    // Default online
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: true,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const renderWithProviders = (ui: React.ReactElement) => {
    return render(<LanguageProvider>{ui}</LanguageProvider>);
  };

  it('renders privacy disclosure modal on first run before camera access', () => {
    renderWithProviders(<Scanner onScanComplete={mockOnScanComplete} onClose={mockOnClose} />);
    expect(screen.getByText(/Zero-Knowledge Patient Privacy/i)).toBeInTheDocument();
  });

  it('allows accepting privacy disclosure and initiates scanner interface', async () => {
    renderWithProviders(<Scanner onScanComplete={mockOnScanComplete} onClose={mockOnClose} />);
    
    // Check confirmation checkbox
    const checkbox = screen.getByRole('checkbox');
    fireEvent.click(checkbox);

    // Click continue
    const continueBtn = screen.getByRole('button', { name: /Confirm & Enable Camera/i });
    expect(continueBtn).not.toBeDisabled();
    fireEvent.click(continueBtn);

    // Modal should close and privacy flag saved
    await waitFor(() => {
      expect(localStorage.getItem('vymed_privacy_accepted')).toBe('true');
    });
  });

  it('handles camera stream errors cleanly and displays fallback mode', async () => {
    localStorage.setItem('vymed_privacy_accepted', 'true');
    // Mock getUserMedia failure
    Object.defineProperty(navigator, 'mediaDevices', {
      writable: true,
      value: {
        getUserMedia: vi.fn().mockRejectedValue(new Error('PermissionDenied')),
      },
    });

    renderWithProviders(<Scanner onScanComplete={mockOnScanComplete} onClose={mockOnClose} />);

    await waitFor(() => {
      expect(screen.getByText(/Camera not available/i)).toBeInTheDocument();
    });
  });

  it('processes manual barcode entry and invokes onScanComplete callback', async () => {
    localStorage.setItem('vymed_privacy_accepted', 'true');
    renderWithProviders(<Scanner onScanComplete={mockOnScanComplete} onClose={mockOnClose} />);

    const input = screen.getByPlaceholderText(/Enter Batch ID or GS1 barcode/i);
    fireEvent.change(input, { target: { value: 'VERIFIED-001' } });

    const verifyBtn = screen.getByRole('button', { name: /^Verify$/i });
    fireEvent.click(verifyBtn);

    await waitFor(() => {
      expect(mockOnScanComplete).toHaveBeenCalledWith('VERIFIED-001', null);
    }, { timeout: 3000 });
  });

  it('handles quick scenario pick button for authentic batch', async () => {
    localStorage.setItem('vymed_privacy_accepted', 'true');
    renderWithProviders(<Scanner onScanComplete={mockOnScanComplete} onClose={mockOnClose} />);

    const authenticBtn = screen.getByRole('button', { name: /Authentic Batch/i });
    fireEvent.click(authenticBtn);

    await waitFor(() => {
      expect(mockOnScanComplete).toHaveBeenCalledWith('VERIFIED-001', null);
    }, { timeout: 3000 });
  });

  it('triggers onClose when close button is clicked', () => {
    localStorage.setItem('vymed_privacy_accepted', 'true');
    renderWithProviders(<Scanner onScanComplete={mockOnScanComplete} onClose={mockOnClose} />);

    const closeBtn = screen.getByLabelText(/Close Scanner/i);
    fireEvent.click(closeBtn);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });
});
