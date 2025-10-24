import { useAuthStore } from '@/lib/auth-store';

describe('useAuthStore', () => {
  beforeEach(() => {
    // Reset store before each test
    useAuthStore.setState({ user: null, isAuthenticated: false });
  });

  it('initializes with null user and not authenticated', () => {
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  it('sets user and authenticated state', () => {
    const mockUser = {
      id: '123',
      email: 'test@example.com',
      first_name: 'Test',
      last_name: 'User',
      risk_appetite: 'moderate' as const,
    };

    useAuthStore.getState().setUser(mockUser);

    const state = useAuthStore.getState();
    expect(state.user).toEqual(mockUser);
    expect(state.isAuthenticated).toBe(true);
  });

  it('clears user on logout', () => {
    const mockUser = {
      id: '123',
      email: 'test@example.com',
      first_name: 'Test',
      last_name: 'User',
      risk_appetite: 'moderate' as const,
    };

    useAuthStore.getState().setUser(mockUser);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);

    useAuthStore.getState().clearUser();

    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });
});
