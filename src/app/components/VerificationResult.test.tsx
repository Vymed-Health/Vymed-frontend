import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { VerificationResult } from './VerificationResult';
import { LanguageProvider } from '../lib/i18n';

describe('VerificationResult Component', () => {
  const mockOnClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderWithProviders = (ui: React.ReactElement) => {
    return render(<LanguageProvider>{ui}</LanguageProvider>);
  };

  it('renders loading state initially during verification query', () => {
    renderWithProviders(<VerificationResult batchId="VERIFIED-001" onClose={mockOnClose} />);
    expect(screen.getByText(/Verifying on Stellar Blockchain/i)).toBeInTheDocument();
  });

  it('displays authentic status banner and medication details for authentic batch', async () => {
    renderWithProviders(<VerificationResult batchId="VERIFIED-001" onClose={mockOnClose} />);

    await waitFor(() => {
      expect(screen.getByText(/Authentic Product/i)).toBeInTheDocument();
    });

    expect(screen.getByText(/Amoxicillin 500mg Capsules/i)).toBeInTheDocument();
    expect(screen.getAllByText(/PharmaCorp International/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/BTC-2026-04-15-A/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Zero-Cost Sponsored Fee-Bump Query/i)).toBeInTheDocument();
  });

  it('displays security warning banner for high-scan-rate batch', async () => {
    renderWithProviders(<VerificationResult batchId="WARNING-001" onClose={mockOnClose} />);

    await waitFor(() => {
      expect(screen.getByText(/Security Warning/i)).toBeInTheDocument();
    });

    expect(screen.getByText(/Ibuprofen 400mg Tablets/i)).toBeInTheDocument();
    expect(screen.getByText(/High scan frequency detected/i)).toBeInTheDocument();
  });

  it('displays recalled status alert for flagged batch', async () => {
    renderWithProviders(<VerificationResult batchId="RECALLED-001" onClose={mockOnClose} />);

    await waitFor(() => {
      expect(screen.getByText(/PRODUCT RECALLED/i)).toBeInTheDocument();
    });

    expect(screen.getByText(/DO NOT DISPENSE OR CONSUME THIS PRODUCT/i)).toBeInTheDocument();
  });

  it('displays provenance timeline with supply chain checkpoints', async () => {
    renderWithProviders(<VerificationResult batchId="VERIFIED-001" onClose={mockOnClose} />);

    await waitFor(() => {
      expect(screen.getByRole('region', { name: /Medication Supply Chain Provenance/i })).toBeInTheDocument();
    });

    expect(screen.getByText(/Batch Manufactured & Sealed/i)).toBeInTheDocument();
    expect(screen.getByText(/Dispensing Pharmacy Receipt/i)).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', async () => {
    renderWithProviders(<VerificationResult batchId="VERIFIED-001" onClose={mockOnClose} />);

    await waitFor(() => {
      expect(screen.getByText(/Authentic Product/i)).toBeInTheDocument();
    });

    const closeBtn = screen.getByLabelText(/Close/i);
    fireEvent.click(closeBtn);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });
});
