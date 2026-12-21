import { contactClientSchema } from '../lib/contact-schema';

declare global {
  interface Window {
    turnstile?: {
      reset(widget?: HTMLElement | string): void;
      getResponse(widget?: HTMLElement | string): string | undefined;
    };
  }
}

function setFieldError(form: HTMLFormElement, name: string, message: string): void {
  const input = form.querySelector<HTMLElement>(`[name="${CSS.escape(name)}"]`);
  const errEl = form.querySelector<HTMLElement>(`[data-error-for="${CSS.escape(name)}"]`);
  if (input) {
    if (message) {
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }
  }
  if (errEl) {
    errEl.textContent = message;
  }
}

function clearAllErrors(form: HTMLFormElement): void {
  form.querySelectorAll<HTMLElement>('[data-error-for]').forEach((el) => {
    el.textContent = '';
  });
  form.querySelectorAll<HTMLElement>('[aria-invalid="true"]').forEach((el) => {
    el.removeAttribute('aria-invalid');
  });
}

function initContactForm(): void {
  const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
  if (!form) return;

  const statusBox = form.querySelector<HTMLElement>('[data-form-status]');
  const submitBtn = form.querySelector<HTMLButtonElement>('[data-submit-btn]');
  const fallbackEmail = form.dataset.fallbackEmail ?? '';
  const turnstileEl = form.querySelector<HTMLElement>('.cf-turnstile');

  const setStatus = (type: 'idle' | 'sending' | 'success' | 'error', text: string) => {
    if (!statusBox) return;
    statusBox.dataset.state = type;
    statusBox.replaceChildren();
    if (!text) return;

    const p = document.createElement('p');
    p.textContent = text;
    statusBox.appendChild(p);

    if (type === 'error' && fallbackEmail) {
      const linkLine = document.createElement('p');
      linkLine.appendChild(document.createTextNode('You can also email us directly at '));
      const a = document.createElement('a');
      a.href = `mailto:${fallbackEmail}`;
      a.textContent = fallbackEmail;
      a.className = 'text-link';
      linkLine.appendChild(a);
      linkLine.appendChild(document.createTextNode('.'));
      statusBox.appendChild(linkLine);
    }
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAllErrors(form);
    setStatus('idle', '');

    const fd = new FormData(form);
    const clientPayload = {
      name: String(fd.get('name') ?? ''),
      email: String(fd.get('email') ?? ''),
      phone: String(fd.get('phone') ?? ''),
      businessName: String(fd.get('businessName') ?? ''),
      service: String(fd.get('service') ?? ''),
      message: String(fd.get('message') ?? ''),
      consent: fd.get('consent') === 'on',
      website: String(fd.get('website') ?? ''),
    };

    const parsed = contactClientSchema.safeParse(clientPayload);
    if (!parsed.success) {
      let firstInvalidName = '';
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!firstInvalidName) firstInvalidName = key;
        setFieldError(form, key, issue.message);
      }
      setStatus('error', 'Please fix the highlighted fields and try again.');
      if (firstInvalidName) {
        form.querySelector<HTMLElement>(`[name="${CSS.escape(firstInvalidName)}"]`)?.focus();
      }
      return;
    }

    const tokenInput = form.querySelector<HTMLInputElement>('[name="cf-turnstile-response"]');
    const turnstileToken =
      tokenInput?.value.trim() ||
      (turnstileEl && window.turnstile ? window.turnstile.getResponse(turnstileEl) ?? '' : '');

    if (!turnstileToken) {
      setFieldError(form, 'turnstileToken', 'Please complete the verification check.');
      setStatus('error', 'Please complete the verification check before sending.');
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
    }
    setStatus('sending', 'Sending your enquiry...');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...parsed.data,
          turnstileToken,
        }),
      });

      const body = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!response.ok || !body.ok) {
        if (body.fieldErrors) {
          for (const [key, msg] of Object.entries(body.fieldErrors)) {
            setFieldError(form, key, msg);
          }
        }
        setStatus(
          'error',
          body.error || 'Could not send your enquiry right now. Please try again.',
        );
        if (turnstileEl && window.turnstile) {
          window.turnstile.reset(turnstileEl);
        }
        return;
      }

      form.reset();
      if (turnstileEl && window.turnstile) {
        window.turnstile.reset(turnstileEl);
      }
      setStatus('success', body.message || 'Thank you. Your enquiry has been sent.');
    } catch {
      setStatus('error', 'Network error while sending your enquiry.');
      if (turnstileEl && window.turnstile) {
        window.turnstile.reset(turnstileEl);
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send enquiry';
      }
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initContactForm, { once: true });
} else {
  initContactForm();
}
