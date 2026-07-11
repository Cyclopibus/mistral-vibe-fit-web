import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

describe('App Component', () => {
  it('renders without crashing', () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );
    
    // Check if the app renders the Layout component
    // Since Layout has the sidebar, we can check for the FIT Dashboard text
    expect(screen.getByText(/FIT Dashboard/i)).toBeInTheDocument();
  });

  it('has proper routing structure', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );
    
    // The dashboard should be rendered at the root route
    expect(screen.getByText(/Dashboard/i)).toBeInTheDocument();
  });
});
