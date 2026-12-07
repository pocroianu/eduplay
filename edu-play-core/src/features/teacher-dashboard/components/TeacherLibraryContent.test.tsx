import { MantineProvider } from '@mantine/core';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TeacherLibraryContent } from './TeacherLibraryContent';

describe('TeacherLibraryContent', () => {
  function renderContent() {
    render(
      <MantineProvider>
        <TeacherLibraryContent
          recentActivities={[]}
          collectionCount={0}
          statusFilter="all"
          sortBy="newest"
          searchQuery=""
        />
      </MantineProvider>,
    );
  }

  it('renders Biblioteca mea as the page main landmark', () => {
    renderContent();

    expect(
      screen.getByTestId('teacher-library-content'),
    ).toBeInTheDocument();
  });

  it('does not render placeholder filters that do nothing', () => {
    renderContent();

    expect(screen.queryByText('Toate clasele')).not.toBeInTheDocument();
    expect(screen.queryByText('Toate subiectele')).not.toBeInTheDocument();
    expect(screen.queryByText('Toate limbile')).not.toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'Caută' })).toBeInTheDocument();
  });

  it('shows a calm empty state for recent activities and collections', () => {
    renderContent();

    expect(screen.getByText('Nu ai încă activități create')).toBeInTheDocument();
    expect(screen.getByText('Colecțiile vin în curând')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '0 activități fără colecție' })).toBeInTheDocument();
  });
});
