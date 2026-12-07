import '@testing-library/jest-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { api } from '@/lib/api';
import { ApiError } from '@/lib/api-client';
import { LibraryScreen } from './library-screen';

jest.mock('@/features/auth/use-profile', () => ({
  useProfile: () => ({ data: undefined }),
}));

jest.mock('@/lib/api', () => {
  const actual = jest.requireActual('@/lib/api');
  return {
    ...actual,
    api: {
      ...actual.api,
      passages: jest.fn(),
      topics: jest.fn(),
    },
  };
});

function renderLibrary() {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
  return render(
    <QueryClientProvider client={client}>
      <LibraryScreen />
    </QueryClientProvider>,
  );
}

describe('LibraryScreen', () => {
  const mockedPassages = api.passages as jest.MockedFunction<typeof api.passages>;
  const mockedTopics = api.topics as jest.MockedFunction<typeof api.topics>;

  beforeEach(() => {
    mockedTopics.mockResolvedValue([]);
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('renders an error alert instead of crashing when passages resolves to null', async () => {
    mockedPassages.mockResolvedValue(null as never);

    renderLibrary();

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Unable to load passages right now. Please try again.');
    });
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('renders the API error message when the request fails', async () => {
    mockedPassages.mockRejectedValue(
      new ApiError(200, 'Unexpected response from the ReadUp server. Check that the API is deployed and reachable.'),
    );

    renderLibrary();

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Unexpected response from the ReadUp server. Check that the API is deployed and reachable.',
      );
    });
  });

  it('renders passages when the API returns a valid page', async () => {
    mockedPassages.mockResolvedValue({
      items: [
        {
          id: 'p1',
          slug: 'morning-coffee',
          title: 'Morning Coffee',
          summary: 'A short passage about daily habits.',
          topic: 'Daily life',
          levelSlug: 'starter',
          cefr: 'A1',
          wordCount: 120,
          estimatedMinutes: 1,
          questionCount: 3,
        },
      ],
      total: 1,
      page: 1,
      pageSize: 9,
    });
    mockedTopics.mockResolvedValue(['Daily life']);

    renderLibrary();

    await waitFor(() => {
      expect(screen.getByText('Morning Coffee')).toBeInTheDocument();
    });
  });
});
