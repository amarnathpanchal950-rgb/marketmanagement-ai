import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { ThemeProvider } from '../context/ThemeContext';
import { ToastProvider } from '../context/ToastContext';
import { AuthProvider } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import Tooltip from '../components/Tooltip';
import LoginPage from '../pages/LoginPage';
import FeaturesPage from '../pages/FeaturesPage';
import PricingPage from '../pages/PricingPage';
import FaqPage from '../pages/FaqPage';
import {
  generateContent,
  suggestCampaigns,
  segmentCustomers,
  recommendOffers,
  runMarketingDoctor,
} from '../services/api';

function renderWithProviders(ui, { initialEntries = ['/'] } = {}) {
  return render(
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

describe('MarketMate AI Frontend Suite', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('Tooltip toggles accessible tooltip role on click and Escape', () => {
    render(<Tooltip text="Helpful hint for shop owners" />);
    const btn = screen.getByRole('button', { name: /more info/i });
    expect(btn).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(btn);
    expect(btn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('tooltip')).toHaveTextContent('Helpful hint for shop owners');

    fireEvent.keyDown(btn, { key: 'Escape' });
    expect(btn).toHaveAttribute('aria-expanded', 'false');
  });

  it('ProtectedRoute redirects unauthenticated users to /login', async () => {
    renderWithProviders(
      <Routes>
        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <div>Secret Dashboard</div>
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<div>Login Screen</div>} />
      </Routes>,
      { initialEntries: ['/app'] }
    );

    await waitFor(() => {
      expect(screen.getByText('Login Screen')).toBeInTheDocument();
    });
  });

  it('LoginPage toggles password visibility and logs into Demo Account', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/app" element={<div>Demo Dashboard Loaded</div>} />
      </Routes>,
      { initialEntries: ['/login'] }
    );

    const passInput = screen.getByLabelText('Password');
    expect(passInput).toHaveAttribute('type', 'password');

    fireEvent.click(screen.getByRole('button', { name: /show password/i }));
    expect(passInput).toHaveAttribute('type', 'text');

    fireEvent.click(screen.getByRole('button', { name: /try demo account/i }));
    await waitFor(() => {
      expect(screen.getByText('Demo Dashboard Loaded')).toBeInTheDocument();
    });
  });

  it('API client provides business-aware fallbacks when backend is unreachable', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network offline'));

    const content = await generateContent({
      business: { business_name: 'Chai & Crumb Café', location: 'Indiranagar' },
      platform: 'Instagram',
      tone: 'Friendly',
      product_name: 'Masala Chai',
      product_price: 60,
    });
    expect(content.source).toBe('fallback');
    expect(content.variants).toHaveLength(3);

    const campaigns = await suggestCampaigns({ goal: 'Weekend visits', budget: 2000 });
    expect(campaigns.campaigns).toHaveLength(4);

    const segments = await segmentCustomers({});
    expect(segments.segments.reduce((acc, s) => acc + s.size_percent, 0)).toBe(100);

    const offers = await recommendOffers({ business: { products: ['Chai', 'Bun'] } });
    expect(offers.offers).toHaveLength(4);

    const doctor = await runMarketingDoctor({
      campaign_name: 'Test Push',
      reach: 1000,
      likes_comments: 40,
      link_clicks: 25,
      orders_or_visits: 10,
      amount_spent_inr: 500,
      revenue_earned_inr: 2000,
    });
    expect(doctor.health_score).toBeGreaterThanOrEqual(0);
    expect(doctor.health_score).toBeLessThanOrEqual(100);
  });

  it('Multi-page public routes (Features, Pricing, FAQ) render with accessible headings', () => {
    const { unmount } = renderWithProviders(<FeaturesPage />);
    expect(screen.getByRole('heading', { name: /Everything Your Local Business Needs/i })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Try This Tool Live/i })).toHaveLength(7);
    unmount();

    const pricing = renderWithProviders(<PricingPage />);
    expect(screen.getByRole('heading', { name: /Honest, Small-Business Pricing/i })).toBeInTheDocument();
    expect(screen.getByText('₹299')).toBeInTheDocument();
    pricing.unmount();

    renderWithProviders(<FaqPage />);
    const search = screen.getByLabelText(/Search frequently asked questions/i);
    fireEvent.change(search, { target: { value: 'Marketing Doctor' } });
    expect(screen.getByText(/What is the AI Marketing Doctor/i)).toBeInTheDocument();
  });
});
