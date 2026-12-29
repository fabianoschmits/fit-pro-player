// @vitest-environment happy-dom
import  { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ authSignOut: vi.fn().mockResolvedValue({ kind: 'success' }), authDeleteAccount: vi.fn().mockResolvedValue({ kind: 'success' }), confirm: null, navigate: vi.fn(), toast: vi.fn(), auth: null, store: null }));

vi.mock('../auth/AuthProvider.jsx', () => ({ useAuth: () => mocks.auth }));
vi.mock('../lib/supabase-client.js', () => ({ getBrowserSupabaseClient: () => null }));
vi.mock('react-router-dom', () => ({ useNavigate: () => mocks.navigate, useSearchParams:()=>[new URLSearchParams()] }));
vi.mock('../store/useStore.js', async () => {
  const actual = await vi.importActual('../store/useStore.js');
  const state = { S: actual.DEF, update: vi.fn(), replaceState: vi.fn(), leaveApp: vi.fn(), clearAnonymousState: vi.fn(), clearLocalScope: vi.fn(), resetDemo: vi.fn() };
  mocks.store = state;
  return { ...actual, useStore: Object.assign(selector => selector(state), { getState: () => ({ ...state, getActiveLocalScope: () => ({ userId: mocks.auth?.user?.id }), flushPersistence: async () => true }) }) };
});
vi.mock('../store/useUI.js', () => ({ useUI: selector => selector({ toast: mocks.toast }) }));
vi.mock('../sheets.jsx', async () => ({ ...(await vi.importActual('../sheets.jsx')), confirmSheet: options => { mocks.confirm = options } }));

import Settings from './Settings.jsx';
import { t } from '../lib/i18n.js';
import More from './More.jsx';

let dom;
let root;
let container;

beforeEach(() => {
  dom = new Window({ url: 'https://app.example/#/settings' });
  globalThis.window = dom; globalThis.document = dom.document; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement('div'); document.body.append(container); root = createRoot(container);
  mocks.store.S = structuredClone(mocks.store.S); mocks.store.accountSync = { state: 'saved', pending: 0 }; mocks.store.persistence = { state: 'saved' }; mocks.store.sessionRecovery = { state: 'idle', pending: 0 };
  mocks.authSignOut.mockReset(); mocks.authSignOut.mockResolvedValue({ kind: 'success' }); mocks.navigate.mockClear(); mocks.toast.mockClear(); mocks.confirm = null;
  mocks.authDeleteAccount.mockReset(); mocks.authDeleteAccount.mockResolvedValue({ kind: 'success' });
  mocks.auth = { status: 'authenticated', configured: true, user: { id: 'supabase-user', email: 'ana@example.com' }, signOut: mocks.authSignOut, deleteAccount: mocks.authDeleteAccount };
});
afterEach(async () => { await act(async () => root.unmount()); dom.close(); });
const renderSettings = async () => { await act(async () => root.render(<Settings />)); await act(async () => container.querySelectorAll('.sect-toggle').forEach(toggle => { if (!toggle.classList.contains('open')) toggle.click() })) }

describe('Settings Supabase logout', () => {
  it('returns to the public landing after resetting all local account data', async () => {
    await renderSettings();
    const reset = [...container.querySelectorAll('button')].find(button => button.textContent.includes(t('Clear data on this device')));
    await act(async () => reset.click());
    await act(async () => mocks.confirm.onConfirm());

    expect(mocks.navigate).toHaveBeenCalledWith('/');
  });

  it('clears device data without deleting the authenticated account', async () => {
    await renderSettings();
    const reset = [...container.querySelectorAll('button')].find(button => button.textContent.includes(t('Clear data on this device')));
    await act(async () => reset.click());
    await act(async () => mocks.confirm.onConfirm());

    expect(mocks.authDeleteAccount).not.toHaveBeenCalled();
    expect(mocks.navigate).toHaveBeenCalledWith('/');
  });

  it('keeps authenticated data when account deletion fails', async () => {
    mocks.authDeleteAccount.mockResolvedValue({ kind: 'error', error: 'network_unavailable' });
    await renderSettings();
    const deletion = [...container.querySelectorAll('button')].find(button => button.textContent.includes(t('Delete account permanently')));
    await act(async () => deletion.click());
    await act(async () => mocks.confirm.onConfirm());

    expect(mocks.navigate).not.toHaveBeenCalledWith('/');
    expect(mocks.toast).toHaveBeenCalled();
  });

  it('shows the authenticated account and keeps sign-out in Auth', async () => {
    await renderSettings();
    expect(container.textContent).toContain('ana@example.com');
    expect(container.textContent).toContain('A conta está atualizada')
    expect(container.textContent).not.toContain('Terminar sessão');
    await act(async()=>root.render(<More/>));
    await act(async()=>container.querySelectorAll('.sect-toggle').forEach(toggle=>{if(!toggle.classList.contains('open'))toggle.click()}));
    const signOut = [...container.querySelectorAll('button')].find(button => button.textContent.includes('Sair da conta'));
    await act(async () => signOut.click());
    await act(async () => mocks.confirm.onConfirm());
    expect(mocks.authSignOut).toHaveBeenCalledTimes(1);
  });

  it('keeps the user on the account when Supabase sign-out fails', async () => {
    mocks.authSignOut.mockResolvedValue({ kind: 'error' });
    await renderSettings();
    expect(container.textContent).not.toContain('Terminar sessão');
    await act(async()=>root.render(<More/>));
    await act(async()=>container.querySelectorAll('.sect-toggle').forEach(toggle=>{if(!toggle.classList.contains('open'))toggle.click()}));
    const signOut = [...container.querySelectorAll('button')].find(button => button.textContent.includes('Sair da conta'));
    await act(async () => signOut.click());
    await expect(mocks.confirm.onConfirm()).rejects.toThrow('sign_out_failed');
    expect(mocks.navigate).not.toHaveBeenCalled();
  });

  it('uses the Supabase email as the account identity without exposing legacy admin UI', async () => {
    await act(async () => root.render(<More />));

    expect(container.textContent).toContain('ana@example.com');
    expect(container.textContent).toContain('Conectado à sua conta');
    expect(container.querySelector('.more-account-card').textContent).not.toContain('Modo convidado');
    expect(container.textContent).not.toContain('Signed in with passkey');
    expect(container.textContent).not.toContain('Admin dashboard');
  });

  it('offers Supabase account entry to an anonymous visitor', async () => {
    mocks.auth = { status: 'anonymous', configured: false, user: null, signOut: mocks.authSignOut };
    await act(async () => root.render(<Settings />));

    expect(container.textContent).toContain('Modo convidado — os dados ficam somente neste navegador.');
    expect(container.textContent).not.toContain('Create passkey profile');
    expect(container.textContent).not.toContain('Create new profile');
  });
});


it('shows pending and failed account sync instead of claiming the account is current', async () => {
  mocks.store.accountSync = { state: 'queued', pending: 1 }
  await renderSettings()
  expect(container.textContent).toContain(t('Changes waiting to sync'))
  expect(container.textContent).not.toContain(t('Account is up to date'))
  mocks.store.accountSync = { state: 'error', pending: 1 }
  await act(async () => root.render(<Settings />))
  expect(container.textContent).toContain(t('Could not sync. Your device copy is preserved.'))
})

it('changes the diagram without changing personal sex', async () => {
  mocks.store.S.profile.sex = 'male'
  mocks.store.update.mockImplementation(recipe => recipe(mocks.store.S))
  await renderSettings()
  const row = [...container.querySelectorAll('.lrow')].find(element => element.textContent.includes(t('Body diagram')))
  await act(async () => [...row.querySelectorAll('button')].find(button => button.textContent === t('Female')).click())
  expect(mocks.store.S.body).toBe('female')
  expect(mocks.store.S.bodyDiagramChosen).toBe(true)
  expect(mocks.store.S.profile.sex).toBe('male')
})

it('reflects offline and reconnect events in account status', async () => {
  const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
  await renderSettings()
  expect(container.textContent).toContain(t('Offline — changes will sync when connected'))
  online.mockReturnValue(true)
  await act(async () => window.dispatchEvent(new Event('online')))
  expect(container.textContent).toContain(t('Account is up to date'))
  online.mockRestore()
})

it.each([
  ['failed', 'Could not sync. Your device copy is preserved.'],
  ['auth-required', 'Sign in again to send this workout.'],
  ['remote-active', 'This workout is open on another device.'],
  ['takeover-required', 'This workout is open on another device. Continue it here to send your changes.'],
  ['waiting', 'Waiting to sync'],
])('shows the real workout recovery status for %s', async (state, message) => {
  mocks.store.sessionRecovery = { state, pending: 0 }
  await renderSettings()
  expect(container.textContent).toContain(t(message))
  expect(container.textContent).not.toContain(t('Account is up to date'))
})

describe('Settings appearance menu style', () => {
  it('offers Menu em arco (default) and Menu em barra and saves the choice', async () => {
    await renderSettings();
    const options = [...container.querySelectorAll('.menu-style-option')];
    expect(options.map(option => option.querySelector('strong').textContent)).toEqual(['Menu em arco', 'Menu em barra']);
    expect(options[0].getAttribute('aria-pressed')).toBe('true');
    expect(options[1].getAttribute('aria-pressed')).toBe('false');
    expect(container.textContent).not.toContain('menu antigo');
    expect(container.textContent).not.toContain('menu novo');
    mocks.store.update.mockClear();
    await act(async () => options[1].click());
    const mutator = mocks.store.update.mock.calls.at(-1)[0];
    const draft = {};
    mutator(draft);
    expect(draft.menuStyle).toBe('bar');
  });
});
