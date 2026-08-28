import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LoginForm } from '../components/auth/LoginForm';
import { RegisterForm } from '../components/auth/RegisterForm';
import { AuthProvider } from '../context/AuthContext';

jest.mock('../services/authApi', () => ({
  authApi: {
    login: jest.fn().mockResolvedValue({
      data: {
        token: 'fake-jwt-token',
        user: { id: '123', name: 'Test User', email: 'test@example.com' },
      },
    }),
    register: jest.fn().mockResolvedValue({
      data: {
        token: 'fake-jwt-token',
        user: { id: '123', name: 'Test User', email: 'test@example.com' },
      },
    }),
    getProfile: jest.fn().mockResolvedValue({
      data: {
        user: { id: '123', name: 'Test User', email: 'test@example.com' },
        stats: { activeNotes: 0 },
      },
    }),
  },
}));

describe('Auth Forms', () => {
  it('renders LoginForm with email and password fields', () => {
    render(
      <AuthProvider>
        <LoginForm onToggleMode={jest.fn()} />
      </AuthProvider>
    );

    expect(screen.getByPlaceholderText('jane@example.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign In/i })).toBeInTheDocument();
  });

  it('renders RegisterForm with name, email, password, and confirm password fields', () => {
    render(
      <AuthProvider>
        <RegisterForm onToggleMode={jest.fn()} />
      </AuthProvider>
    );

    expect(screen.getByPlaceholderText('Jane Doe')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('jane@example.com')).toBeInTheDocument();
    expect(screen.getAllByPlaceholderText('••••••••')).toHaveLength(2);
    expect(screen.getByRole('button', { name: /Create Account/i })).toBeInTheDocument();
  });
});
