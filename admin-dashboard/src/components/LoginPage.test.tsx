import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { App } from 'antd';
import LoginPage from './LoginPage';

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    firebaseUser: null,
    loading: false,
    isAdmin: false,
    setupRecaptcha: vi.fn(),
    sendOtp: vi.fn(),
    verifyOtp: vi.fn(),
    signOut: vi.fn(),
    devBypass: vi.fn(),
  }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => children,
}));

describe('LoginPage', () => {
  it('renders the login heading', () => {
    render(
      <BrowserRouter>
        <App>
          <LoginPage />
        </App>
      </BrowserRouter>,
    );
    expect(screen.getByAltText(/SADC/i)).toBeInTheDocument();
    expect(screen.getByText('Regional Administrative Portal')).toBeInTheDocument();
  });
});
