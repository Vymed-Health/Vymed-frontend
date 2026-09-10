import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BatchManagement } from './BatchManagement';
import { LanguageProvider } from '../lib/i18n';

describe('BatchManagement Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderWithProviders = (ui: React.ReactElement) => {
    return render(<LanguageProvider>{ui}</LanguageProvider>);
  };

  it('renders batch management dashboard with existing batch records', () => {
    renderWithProviders(<BatchManagement />);
    expect(screen.getByText(/Batch Management/i)).toBeInTheDocument();
    expect(screen.getByText(/Amoxicillin 500mg Capsules/i)).toBeInTheDocument();
    expect(screen.getByText(/Ibuprofen 400mg Tablets/i)).toBeInTheDocument();
  });

  it('toggles batch creation wizard upon clicking Create Batch', () => {
    renderWithProviders(<BatchManagement />);
    const createBtn = screen.getByRole('button', { name: /Create New Batch/i });
    fireEvent.click(createBtn);

    expect(screen.getByText(/Step-by-Step Wizard/i)).toBeInTheDocument();
    expect(screen.getByText(/CSV Bulk Upload/i)).toBeInTheDocument();
  });

  it('switches to CSV bulk upload mode and shows upload trigger and template link', () => {
    renderWithProviders(<BatchManagement />);
    const createBtn = screen.getByRole('button', { name: /Create New Batch/i });
    fireEvent.click(createBtn);

    const csvTab = screen.getByRole('button', { name: /CSV Bulk Upload/i });
    fireEvent.click(csvTab);

    expect(screen.getByText(/Download Template CSV/i)).toBeInTheDocument();
    expect(screen.getByText(/Click to browse or drop CSV batch file/i)).toBeInTheDocument();
  });

  it('navigates through the wizard steps when required fields are filled', () => {
    renderWithProviders(<BatchManagement />);
    const createBtn = screen.getByRole('button', { name: /Create New Batch/i });
    fireEvent.click(createBtn);

    const prodInput = screen.getByPlaceholderText(/Amoxicillin 500mg Capsules/i);
    const batchInput = screen.getByPlaceholderText(/BTC-2026-05-15-X/i);

    fireEvent.change(prodInput, { target: { value: 'Paracetamol 500mg' } });
    fireEvent.change(batchInput, { target: { value: 'BTC-TEST-PARA-01' } });

    const nextBtn = screen.getByRole('button', { name: /Next Step/i });
    expect(nextBtn).not.toBeDisabled();
    fireEvent.click(nextBtn);

    // Step 2: Packaging Hierarchy
    expect(screen.getByText(/Master Cartons \(Parent\)/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));

    // Step 3: Ledger Confirmation
    expect(screen.getByText(/Verification & On-Chain Ledger Commitment/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign & Mint Batch on Soroban/i })).toBeInTheDocument();
  });
});
