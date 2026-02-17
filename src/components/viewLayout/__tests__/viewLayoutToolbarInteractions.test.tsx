import '@testing-library/jest-dom';
import React, { act } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
jest.mock('../../../hooks/useStatusApi', () => ({
  useStatusApi: () => ({
    apiCall: jest.fn(),
    callbackError: jest.fn(),
    callbackSuccess: jest.fn(),
    getStatus: jest.fn().mockResolvedValue({
      server_version: '1.0.0',
      platform: { machine: 'x86_64' }
    })
  })
}));
import { AppToolbar as ViewToolbar } from '../viewLayoutToolbar';

describe('ViewToolbar interactions', () => {
  it('should change color theme', async () => {
    const user = userEvent.setup();
    const mockGetUser = jest.fn().mockResolvedValue('Dolor sit');
    const mockLogout = jest.fn();
    const props = {
      useUser: jest.fn().mockReturnValue({ getUser: mockGetUser }),
      useLogout: jest.fn().mockReturnValue({ logout: mockLogout })
    };
    await act(async () => {
      render(<ViewToolbar {...props} />);
    });

    expect(document.documentElement).not.toHaveClass(/theme-dark/);
    await user.click(screen.getByRole('button', { name: /dark theme/ }));
    expect(document.documentElement).toHaveClass(/theme-dark/);
    await user.click(screen.getByRole('button', { name: /light theme/ }));
    expect(document.documentElement).not.toHaveClass(/theme-dark/);
  });

  it.skip('should render About dialog', async () => {
    const user = userEvent.setup();
    const mockGetUser = jest.fn().mockResolvedValue('Dolor sit');
    const mockLogout = jest.fn();
    const props = {
      useUser: jest.fn().mockReturnValue({ getUser: mockGetUser }),
      useLogout: jest.fn().mockReturnValue({ logout: mockLogout })
    };
    await act(async () => {
      render(<ViewToolbar {...props} />);
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    const helpToggle = document.querySelector('button[data-ouia-component-id="help_menu_toggle"]')!;
    await user.click(helpToggle);
    // Wait for About menu item to be visible and click it
    const aboutOption = await screen.findByText('About', {}, { timeout: 10000 });
    await user.click(aboutOption);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close Dialog' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  }, 15000);

  it.skip('should log out', async () => {
    const user = userEvent.setup();
    const mockGetUser = jest.fn().mockResolvedValue('Dolor sit');
    const mockLogout = jest.fn();
    const props = {
      useUser: jest.fn().mockReturnValue({ getUser: mockGetUser }),
      useLogout: jest.fn().mockReturnValue({ logout: mockLogout })
    };
    await act(async () => {
      render(<ViewToolbar {...props} />);
    });
    // Click the kebab dropdown button to open the menu (mobile view)
    const dropdownButtons = document.querySelectorAll('button[data-ouia-component-id="user_dropdown_button"]');
    await user.click(dropdownButtons[0]);
    // Wait for Logout menu item to be visible and click it
    const logoutOption = await screen.findByText('Logout', {}, { timeout: 10000 });
    await user.click(logoutOption);
    expect(mockLogout).toHaveBeenCalledTimes(1);
  }, 15000);
});
