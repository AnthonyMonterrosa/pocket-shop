import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import ContactForm from '../src/components/ContactForm';

beforeEach(() => { window.history.replaceState({}, '', '/contact/'); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.useRealTimers(); });

function fillRequired() {
  fireEvent.change(screen.getByLabelText(/Your name/), { target: { value: 'Taylor Example' } });
  fireEvent.change(screen.getByLabelText(/Email address/), { target: { value: 'taylor@example.com' } });
  fireEvent.change(screen.getByLabelText(/Message/), { target: { value: 'I want to discuss a cooler.' } });
}
function send() {
  const form = screen.getByRole('button', { name: /Send message/ }).closest('form');
  if (!form) throw Error('Contact form missing');
  fireEvent.submit(form);
}

describe('contact form', () => {
  it('requires the selected channel, keeping the alternative field optional and retaining values', () => {
    render(<ContactForm />);
    const method = screen.getByLabelText('Preferred contact method');
    const email = screen.getByLabelText(/Email address/);
    const phone = screen.getByLabelText(/Cell phone number/);
    expect(screen.getAllByRole('option').map(option => option.textContent)).toEqual(['Email', 'Call', 'Text']);
    expect(email).toBeRequired();
    expect(phone).not.toBeRequired();
    fireEvent.change(email, { target: { value: 'taylor@example.com' } });
    fireEvent.change(method, { target: { value: 'call' } });
    expect(email).not.toBeRequired();
    expect(phone).toBeRequired();
    expect(email).toHaveValue('taylor@example.com');
    fireEvent.change(method, { target: { value: 'text' } });
    expect(phone).toBeRequired();
    expect(email).not.toBeRequired();
    fireEvent.change(method, { target: { value: 'email' } });
    expect(email).toBeRequired();
    expect(phone).not.toBeRequired();
  });

  it('submits distinct text preference and preserves an optional alternate email', async () => {
    const fetched = vi.fn().mockResolvedValue({ ok: true, status: 201 });
    vi.stubGlobal('fetch', fetched);
    render(<ContactForm />);
    fireEvent.change(screen.getByLabelText(/Your name/), { target: { value: 'Taylor Example' } });
    fireEvent.change(screen.getByLabelText('Preferred contact method'), { target: { value: 'text' } });
    fireEvent.change(screen.getByLabelText(/Cell phone number/), { target: { value: '+1 (971) 555-0199' } });
    fireEvent.change(screen.getByLabelText(/Email address/), { target: { value: 'taylor@example.com' } });
    fireEvent.change(screen.getByLabelText(/Message/), { target: { value: 'Please stock sparkling water.' } });
    send();
    await waitFor(() => expect(fetched).toHaveBeenCalledTimes(1));
    const formData = fetched.mock.calls[0][1].body as FormData;
    expect(formData.get('preferredContact')).toBe('text');
    expect(formData.get('phone')).toBe('+1 (971) 555-0199');
    expect(formData.get('email')).toBe('taylor@example.com');
    expect(formData.has('attachment')).toBe(false);
    expect(screen.queryByLabelText(/Attach a photo/)).not.toBeInTheDocument();
  });

  it('displays sending state and waits for the server 2xx before confirming', async () => {
    let respond!: (value: unknown) => void;
    vi.stubGlobal('fetch', vi.fn().mockReturnValue(new Promise(resolve => { respond = resolve; })));
    render(<ContactForm />);
    fillRequired();
    send();
    expect(screen.getByRole('button', { name: /Sending/ })).toBeDisabled();
    expect(screen.queryByRole('button', { name: /^Sent$/ })).not.toBeInTheDocument();
    respond({ ok: true, status: 204 });
    await waitFor(() => expect(screen.getByRole('button', { name: /Sent/ })).toBeInTheDocument());
    expect(screen.getByRole('status')).toHaveTextContent(/received successfully/i);
  });

  it('presents an accessible dismissible error for an unsuccessful API response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({ incidentRecorded: true }) }));
    render(<ContactForm />);
    fillRequired();
    send();
    const notice = await screen.findByRole('alert');
    expect(notice).toHaveTextContent(/error report has been saved for staff review/i);
    expect(screen.getByRole('button', { name: 'OK' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Dismiss error' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'OK' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Email address/)).toHaveValue('taylor@example.com');
  });

  it('provides non-misleading guidance for offline submissions', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    render(<ContactForm />);
    fillRequired();
    send();
    const notice = await screen.findByRole('alert');
    expect(notice).toHaveTextContent(/could not verify/i);
    expect(notice).not.toHaveTextContent(/error report has been saved/i);
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss error' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('preloads a model when arriving from a specific product page', async () => {
    window.history.replaceState({}, '', '/contact/?model=ultra-1200');
    render(<ContactForm />);
    expect(await screen.findByLabelText(/Cooler you're interested in/)).toHaveValue('ultra-1200');
  });

  it('does not turn an HTTP 429 rate limit into a success checkmark', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 429 }));
    render(<ContactForm />);
    fillRequired();
    send();
    expect(await screen.findByRole('alert')).toHaveTextContent(/allow a minute/i);
    expect(screen.queryByRole('button', { name: /^Sent$/ })).not.toBeInTheDocument();
  });
});

describe('contact form after success', () => {
  it('returns the submit button to its normal label when a new message is started', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, status: 201 }));
    render(<ContactForm />);
    fillRequired();
    send();
    await waitFor(() => expect(screen.getByRole('button', { name: /Sent/ })).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText(/Your name/), { target: { value: 'Another person' } });
    expect(screen.getByRole('button', { name: /Send message/ })).toBeInTheDocument();
  });
});
