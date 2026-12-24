import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App';
import { AppProvider } from './context/AppContext';
import { ThemeProvider } from './context/ThemeContext';
import { STORAGE_KEY } from './lib/storage';

function renderApp(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppProvider>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </AppProvider>
    </MemoryRouter>,
  );
}

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.removeItem(STORAGE_KEY);
  });

  it('renders the dashboard with sample decks', () => {
    renderApp('/');
    expect(screen.getByRole('heading', { name: /today’s desk/i })).toBeInTheDocument();
    expect(screen.getByText('Cell Biology')).toBeInTheDocument();
  });

  it('renders decks, planner, and settings pages', () => {
    renderApp('/decks');
    expect(screen.getByRole('heading', { level: 1, name: 'Decks' })).toBeInTheDocument();
    renderApp('/planner');
    expect(screen.getByRole('heading', { level: 1, name: 'Planner' })).toBeInTheDocument();
    renderApp('/settings');
    expect(screen.getByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument();
  });
});
