import '@testing-library/jest-dom';
import React, { act } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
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

describe('Debug test', () => {
  it('should show DOM after clicking help toggle', async () => {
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
    
    const helpBtn = document.querySelector('button[data-ouia-component-id="help_menu_toggle"]');
    console.log('Help button found:', !!helpBtn);
    console.log('Help button HTML:', helpBtn?.outerHTML);
    
    await user.click(helpBtn!);
    
    // Print full body HTML after click
    console.log('=== BODY AFTER CLICK ===');
    console.log(document.body.innerHTML.substring(0, 3000));
    console.log('=== END ===');
    
    // Check for About text
    const aboutElements = document.querySelectorAll('*');
    aboutElements.forEach(el => {
      if (el.textContent?.includes('About') && el.children.length === 0) {
        console.log('Found About in:', el.tagName, el.className, el.outerHTML);
      }
    });
  });
});
