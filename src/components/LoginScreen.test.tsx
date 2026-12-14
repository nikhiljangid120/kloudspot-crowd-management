import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LoginScreen } from './LoginScreen';

describe('LoginScreen', () => {
  it('toggles password visibility and fills staging credentials', () => {
    render(<LoginScreen onSuccess={vi.fn()} />);

    const passwordInput = screen.getByLabelText('Password') as HTMLInputElement;
    expect(passwordInput.type).toBe('password');

    const toggleBtn = screen.getByRole('button', { name: 'Show password' });
    fireEvent.click(toggleBtn);
    expect(passwordInput.type).toBe('text');

    const fillBtn = screen.getByRole('button', { name: 'Fill test@test.com' });
    fireEvent.click(fillBtn);
    expect((screen.getByLabelText('Email Address') as HTMLInputElement).value).toBe(
      'test@test.com',
    );
  });
});
