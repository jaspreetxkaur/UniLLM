import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { WorkspaceProvider } from '../context/WorkspaceContext.jsx';
import { ProtectedRoute } from '../routes/ProtectedRoute.jsx';
import { AdminRoute } from '../routes/AdminRoute.jsx';
import LoginPage from '../pages/auth/LoginPage.jsx';
import SignupPage from '../pages/auth/SignupPage.jsx';
import { OtpVerificationPanel, maskEmail } from '../components/auth/OtpVerificationPanel.jsx';
import LandingPage from '../pages/public/LandingPage.jsx';
import ApiKeysPage from '../pages/api-keys/ApiKeysPage.jsx';
import PlaygroundPage from '../pages/playground/PlaygroundPage.jsx';

vi.mock('../context/RealtimeContext.jsx', () => ({
  RealtimeProvider: ({ children }) => children,
  useRealtime: () => ({
    connected: false,
    notifications: [],
    unreadCount: 0,
    markRead: vi.fn(),
    markAllRead: vi.fn(),
    pushNotification: vi.fn(),
    subscribe: () => () => {}
  })
}));

function renderWithProviders(ui, { initialEntries = ['/'] } = {}) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <WorkspaceProvider>{ui}</WorkspaceProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </MemoryRouter>
  );
}

describe('UniLLM React Control Plane', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('redirects unauthenticated users cleanly from ProtectedRoute to LoginPage', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((url) => {
      if (String(url).includes('/api/auth/me')) {
        return Promise.resolve(
          new Response(JSON.stringify({ success: false, message: 'Unauthorized' }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' }
          })
        );
      }
      return Promise.resolve(new Response(JSON.stringify({ success: true }), { status: 200 }));
    });

    renderWithProviders(
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/app" element={<div>Protected Console</div>} />
        </Route>
      </Routes>,
      { initialEntries: ['/app'] }
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    });
    expect(screen.queryByText('Protected Console')).not.toBeInTheDocument();
  });

  it('blocks non-admin members from AdminRoute and redirects to /app', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((url) => {
      const target = String(url);
      if (target.includes('/api/auth/me')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              success: true,
              user: { id: 'u-1', name: 'Engineer', email: 'dev@test.io', role: 'member', org: 'Acme' }
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        );
      }
      if (target.includes('/api/workspaces')) {
        return Promise.resolve(
          new Response(JSON.stringify({ success: true, workspaces: [{ id: 'ws-1', name: 'Default', isDefault: true }] }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          })
        );
      }
      return Promise.resolve(new Response(JSON.stringify({ success: true }), { status: 200 }));
    });

    renderWithProviders(
      <Routes>
        <Route path="/app" element={<div>Developer App Home</div>} />
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<div>Admin Command Center</div>} />
        </Route>
      </Routes>,
      { initialEntries: ['/admin'] }
    );

    await waitFor(() => {
      expect(screen.getByText('Developer App Home')).toBeInTheDocument();
    });
    expect(screen.queryByText('Admin Command Center')).not.toBeInTheDocument();
  });

  it('handles LoginPage credentials submission and transitions to protected dashboard', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation((url) => {
      const target = String(url);
      if (target.includes('/api/auth/me')) {
        return Promise.resolve(
          new Response(JSON.stringify({ success: false }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' }
          })
        );
      }
      if (target.includes('/api/auth/login')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              success: true,
              user: { id: 'u-2', name: 'Jaspreet', email: 'admin@unillm.io', role: 'owner', org: 'UniLLM' }
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        );
      }
      return Promise.resolve(
        new Response(JSON.stringify({ success: true, workspaces: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        })
      );
    });

    renderWithProviders(
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/app" element={<div>Console Landed</div>} />
      </Routes>,
      { initialEntries: ['/login'] }
    );

    const emailInput = await screen.findByLabelText(/email address/i);
    const passInput = screen.getByLabelText(/^password$/i);

    fireEvent.change(emailInput, { target: { value: 'admin@unillm.io' } });
    fireEvent.change(passInput, { target: { value: 'StrongPass123!' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText('Console Landed')).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/auth/login',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('lists API keys and provisions a new scoped secret key inside ApiKeysPage', async () => {
    let keysList = [
      {
        id: 'k-1',
        name: 'Existing Staging Key',
        keyPrefix: 'sk-unillm-1234',
        workspaceId: 'ws-1',
        workspaceName: 'Default Workspace',
        status: 'active',
        createdByName: 'Admin'
      }
    ];

    vi.spyOn(globalThis, 'fetch').mockImplementation((url, opts = {}) => {
      const target = String(url);
      if (target.includes('/api/auth/me')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              success: true,
              user: { id: 'u-1', name: 'Admin', email: 'a@b.com', role: 'owner', org: 'UniLLM' }
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        );
      }
      if (target.includes('/api/workspaces')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              success: true,
              workspaces: [{ id: 'ws-1', name: 'Default Workspace', isDefault: true }]
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        );
      }
      if (target.includes('/api/keys') && opts.method === 'POST') {
        const newKey = {
          id: 'k-2',
          name: 'CI Pipeline Key',
          keyPrefix: 'sk-unillm-9999',
          rawKey: 'sk-unillm-9999-secret-once',
          workspaceId: 'ws-1',
          workspaceName: 'Default Workspace',
          status: 'active',
          createdByName: 'Admin'
        };
        keysList = [newKey, ...keysList];
        return Promise.resolve(
          new Response(JSON.stringify({ success: true, key: newKey }), {
            status: 201,
            headers: { 'Content-Type': 'application/json' }
          })
        );
      }
      if (target.includes('/api/keys')) {
        return Promise.resolve(
          new Response(JSON.stringify({ success: true, keys: keysList }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          })
        );
      }
      return Promise.resolve(new Response(JSON.stringify({ success: true }), { status: 200 }));
    });

    renderWithProviders(<ApiKeysPage />);

    await waitFor(() => {
      expect(screen.getByText('Existing Staging Key')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /create api key/i }));

    const labelInput = screen.getByLabelText(/key label/i);
    fireEvent.change(labelInput, { target: { value: 'CI Pipeline Key' } });
    fireEvent.click(screen.getByRole('button', { name: /create secret key/i }));

    await waitFor(() => {
      expect(screen.getByText('sk-unillm-9999-secret-once')).toBeInTheDocument();
    });
  });

  it('dispatches Playground completion with workspace header and displays telemetry', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation((url, opts = {}) => {
      const target = String(url);
      if (target.includes('/api/auth/me')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              success: true,
              user: { id: 'u-1', name: 'Dev', email: 'dev@b.com', role: 'owner', org: 'UniLLM' }
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        );
      }
      if (target.includes('/api/workspaces')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              success: true,
              workspaces: [{ id: 'ws-prod', name: 'Production Edge', isDefault: true }]
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        );
      }
      if (target.includes('/api/v1/models')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              success: true,
              models: [{ id: 'gemini-3.6-flash', name: 'Gemini 3.6 Flash', provider: 'gemini' }]
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        );
      }
      if (target.includes('/api/workspaces/ws-prod/documents')) {
        return Promise.resolve(
          new Response(JSON.stringify({ success: true, documents: [] }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          })
        );
      }
      if (target.includes('/api/v1/chat/completions') && opts.method === 'POST') {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              id: 'chatcmpl-123',
              model: 'gemini-3.6-flash',
              choices: [
                {
                  index: 0,
                  message: { role: 'assistant', content: 'Gateway operational check passed.' }
                }
              ],
              usage: { prompt_tokens: 12, completion_tokens: 8, total_tokens: 20 },
              unillm_telemetry: {
                requestId: 'req-abc',
                provider: 'gemini',
                latencyMs: 88,
                costUsd: 0.00012,
                cacheStatus: 'MISS',
                isFallback: false
              }
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        );
      }
      return Promise.resolve(new Response(JSON.stringify({ success: true }), { status: 200 }));
    });

    renderWithProviders(<PlaygroundPage />);

    await waitFor(() => {
      expect(screen.getByText('Production Edge')).toBeInTheDocument();
    });

    const textarea = screen.getByPlaceholderText(/enter prompt/i);
    fireEvent.change(textarea, { target: { value: 'Verify gateway telemetry' } });
    fireEvent.click(screen.getByRole('button', { name: /^run$/i }));

    await waitFor(() => {
      expect(screen.getByText('Gateway operational check passed.')).toBeInTheDocument();
    });

    const completionCall = fetchMock.mock.calls.find(([u]) =>
      String(u).includes('/api/v1/chat/completions')
    );
    expect(completionCall).toBeTruthy();
    expect(completionCall[1].headers['x-unillm-workspace-id']).toBe('ws-prod');
  });

  it('masks email addresses and supports 6-digit OTP auto-focus, backspace, paste, resend countdown, and error recovery', async () => {
    expect(maskEmail('jaspreet@unillm.io')).toBe('ja••••••@unillm.io');
    expect(maskEmail('ab@x.io')).toBe('a••@x.io');

    vi.useFakeTimers();
    const onVerify = vi
      .fn()
      .mockRejectedValueOnce(new Error('Incorrect verification code. 4 attempts remaining.'))
      .mockResolvedValueOnce(true);
    const onResend = vi.fn().mockResolvedValue({});
    const onBack = vi.fn();

    render(
      <OtpVerificationPanel
        email="jaspreet@unillm.io"
        onVerify={onVerify}
        onResend={onResend}
        onBack={onBack}
        initialCooldownSeconds={2}
      />
    );

    expect(screen.getByText('ja••••••@unillm.io')).toBeInTheDocument();
    expect(screen.queryByText(/development mode otp/i)).not.toBeInTheDocument();

    const boxes = [1, 2, 3, 4, 5, 6].map((n) =>
      screen.getByLabelText(`Digit ${n} of 6`)
    );

    // Type digit in box 0 -> moves focus to box 1
    fireEvent.change(boxes[0], { target: { value: '1' } });
    expect(boxes[0]).toHaveValue('1');
    expect(document.activeElement).toBe(boxes[1]);

    // Backspace on empty box 1 -> moves focus back to box 0 and clears it
    fireEvent.keyDown(boxes[1], { key: 'Backspace' });
    expect(boxes[0]).toHaveValue('');
    expect(document.activeElement).toBe(boxes[0]);

    // Paste full 6-digit OTP
    fireEvent.paste(boxes[0], {
      clipboardData: { getData: () => '482910' }
    });
    expect(boxes.map((b) => b.value).join('')).toBe('482910');

    // Submit invalid OTP -> displays backend error
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /verify code/i }));
    });
    expect(onVerify).toHaveBeenCalledWith('482910');
    expect(screen.getByText('Incorrect verification code. 4 attempts remaining.')).toBeInTheDocument();

    // Resend button disabled during cooldown, then enabled after 2s
    const resendBtn = screen.getByRole('button', { name: /resend code in 2s/i });
    expect(resendBtn).toBeDisabled();

    await act(async () => {
      vi.advanceTimersByTime(2100);
    });

    const activeResendBtn = screen.getByRole('button', { name: /^resend code$/i });
    expect(activeResendBtn).not.toBeDisabled();

    await act(async () => {
      fireEvent.click(activeResendBtn);
    });
    expect(onResend).toHaveBeenCalledTimes(1);

    // Re-paste valid code and verify success state
    fireEvent.paste(boxes[0], {
      clipboardData: { getData: () => '777888' }
    });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /verify code/i }));
    });
    expect(onVerify).toHaveBeenCalledWith('777888');
    expect(screen.getByText(/email verified cleanly/i)).toBeInTheDocument();

    vi.useRealTimers();
  });

  it('completes SignupPage OTP verification without rendering a Development Mode OTP banner', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((url) => {
      const target = String(url);
      if (target.includes('/api/auth/me')) {
        return Promise.resolve(
          new Response(JSON.stringify({ success: false }), {
            status: 401,
            headers: { 'Content-Type': 'application/json' }
          })
        );
      }
      if (target.includes('/api/auth/signup')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              success: true,
              message: 'Signed up successfully. Please verify your OTP.',
              otp: '123456',
              orgContext: { preferredOrgName: 'individual' }
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        );
      }
      if (target.includes('/api/auth/verify-otp')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              success: true,
              user: { id: 'u-new', name: 'Alex', email: 'alex@unillm.io', role: 'owner', org: 'Space' }
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        );
      }
      return Promise.resolve(new Response(JSON.stringify({ success: true, workspaces: [] }), { status: 200 }));
    });

    renderWithProviders(
      <Routes>
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/onboarding" element={<div>Onboarding Landed</div>} />
      </Routes>,
      { initialEntries: ['/signup'] }
    );

    fireEvent.change(await screen.findByLabelText(/full name/i), { target: { value: 'Alex Rivera' } });
    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'alex@unillm.io' } });
    fireEvent.change(screen.getByLabelText(/^password/i), { target: { value: 'StrongPass123' } });
    fireEvent.change(screen.getByLabelText(/^confirm password$/i), { target: { value: 'StrongPass123' } });
    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByText('al••@unillm.io')).toBeInTheDocument();
    });
    expect(screen.queryByText(/development mode otp/i)).not.toBeInTheDocument();
    expect(screen.queryByText('123456')).not.toBeInTheDocument();

    const firstBox = screen.getByLabelText('Digit 1 of 6');
    fireEvent.paste(firstBox, {
      clipboardData: { getData: () => '123456' }
    });
    fireEvent.click(screen.getByRole('button', { name: /verify security code/i }));

    await waitFor(() => {
      expect(screen.getByText('Onboarding Landed')).toBeInTheDocument();
    });
  });

  it('renders the 3D UniLLM Gateway Prism hero and interactive homepage sections on LandingPage', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((url) => {
      const target = String(url);
      if (target.includes('/api/auth/me')) {
        return Promise.resolve(new Response(JSON.stringify({ success: false }), { status: 401 }));
      }
      if (target.includes('/api/v1/models')) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              success: true,
              data: [
                {
                  id: 'gemini-3.6-flash',
                  name: 'Gemini 3.6 Flash',
                  provider: 'gemini',
                  inputCostPer1M: 0.075,
                  outputCostPer1M: 0.3,
                  contextWindow: 1048576
                }
              ]
            }),
            {
              status: 200,
              headers: { 'Content-Type': 'application/json' }
            }
          )
        );
      }
      return Promise.resolve(new Response(JSON.stringify({ success: true }), { status: 200 }));
    });

    renderWithProviders(<LandingPage />);

    expect(await screen.findByText('UniLLM')).toBeInTheDocument();
    expect(screen.getByText('Unified AI Gateway')).toBeInTheDocument();
    expect(screen.getByText('Policy · Cache · Failover')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: '/api/v1/chat/completions' })).not.toBeInTheDocument();
    expect(screen.getByText('Gemini Flash')).toBeInTheDocument();
    expect(screen.getByText('Google AI Edge')).toBeInTheDocument();
    expect(screen.getByText('GPT-4o / Mini')).toBeInTheDocument();
    expect(screen.getByText('OpenAI Upstream')).toBeInTheDocument();
    expect(screen.getByText('Semantic Cache')).toBeInTheDocument();
    expect(screen.getByText('SHA-256 Dedupe')).toBeInTheDocument();
    expect(screen.getByText('Budget Guard')).toBeInTheDocument();
    expect(screen.getByText('MongoDB Ledger')).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Provider Failover' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /semantic cache hit/i }));
    expect(screen.getByText(/Zero Upstream Cost/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /simulate upstream 429/i }));
    expect(screen.getByText(/200 OK via Failover \(2 attempts\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Alert (84%)' }));
    expect(screen.getByText('ALERT EMITTED')).toBeInTheDocument();

    expect(await screen.findByText('Gemini 3.6 Flash')).toBeInTheDocument();
  });
});
