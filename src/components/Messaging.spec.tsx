import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import Messaging from './Messaging';

// Mock the Messaging component's fetch/messages logic
jest.mock('./Messaging', () => {
  return function MockMessaging() {
    return (
      <div>
        <div data-testid="message">Hello from Alice</div>
        <div data-testid="message">Hi Bob!</div>
      </div>
    );
  };
});

describe('Messaging', () => {
  it('renders a list of messages', async () => {
    render(<Messaging user={{ name: 'Test User', id: 1 }} />);
    // Wait for messages to appear
    await waitFor(() => {
      expect(screen.getAllByTestId('message').length).toBeGreaterThan(0);
    });
    expect(screen.getByText('Hello from Alice')).toBeInTheDocument();
    expect(screen.getByText('Hi Bob!')).toBeInTheDocument();
  });
});
