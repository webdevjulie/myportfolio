/**
 * Send Message Function - Direct to Formspree
 * Handles contact form submission with validation and feedback
 * Works on GitHub Pages (no backend required)
 */

export async function initMessageForm() {
  const form = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');
  const submitLabel = submitBtn?.querySelector('.send-button-label');
  const successMessage = document.getElementById('success-message');
  const errorMessage = document.getElementById('error-message');

  if (!form || !submitBtn) return;
  if (form.dataset.messageFormInitialized === 'true') return;
  form.dataset.messageFormInitialized = 'true';

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Get form data
    const formData = new FormData(form);
    const data = {
      name: formData.get('name')?.trim(),
      email: formData.get('email')?.trim(),
      message: formData.get('message')?.trim(),
    };

    // Validation
    if (!validateForm(data)) {
      showError('Please fill in all fields correctly.', errorMessage, successMessage);
      return;
    }

    hideMessages(successMessage, errorMessage);

    // Without a configured form endpoint, prepare an email draft instead of
    // leaving the visitor with a non-working submit button.
    if (!getFormspreeId()) {
      const subject = `Portfolio inquiry from ${data.name}`;
      const body = `Name: ${data.name}\nEmail: ${data.email}\n\n${data.message}`;
      window.location.href = `mailto:julieannedelosreyes.work@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      showSuccess('Your email app should open with your message ready. Press Send there to deliver it.', successMessage, errorMessage);
      return;
    }

    // Show loading state
    submitBtn.disabled = true;
    submitBtn.classList.add('is-sending');
    submitBtn.setAttribute('aria-busy', 'true');
    if (submitLabel) submitLabel.textContent = 'Sending...';

    try {
      // Send directly to Formspree
      const response = await sendViaFormspree(data);

      if (response.ok) {
        // Success
        form.reset();
        resetSubmitButton(submitBtn, submitLabel);
        showSuccess('Message sent successfully! We\'ll get back to you soon.', successMessage, errorMessage);
      } else {
        throw new Error(`Formspree error: ${response.status}`);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      resetSubmitButton(submitBtn, submitLabel);
      const message = error instanceof TypeError
        ? 'Could not connect to the message service. Check your internet connection and try again.'
        : error instanceof Error && error.message
          ? error.message
          : 'Failed to send message. Please try again or contact us directly.';
      showError(message, errorMessage, successMessage);
    }
  });
}

/**
 * Validate form data
 */
function validateForm(data) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!data.name || data.name.length < 2) return false;
  if (!data.email || !emailRegex.test(data.email)) return false;
  if (!data.message || data.message.length < 10) return false;

  return true;
}

/**
 * Send message directly to Formspree
 * No backend required - works on GitHub Pages!
 */
async function sendViaFormspree(data) {
  const formspreeId = getFormspreeId();
  if (!formspreeId) {
    throw new Error('The contact form is not configured. Please email us directly.');
  }

  const response = await fetch(`https://formspree.io/f/${formspreeId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      name: data.name,
      email: data.email,
      message: data.message,
    }),
  });

  if (!response.ok) {
    let detail = '';
    try {
      const result = await response.json();
      detail = Array.isArray(result.errors)
        ? result.errors.map((item) => item.message).filter(Boolean).join(' ')
        : '';
    } catch {
      // Use a status-specific message when Formspree does not return JSON.
    }

    if (response.status === 403) {
      throw new Error(detail || 'Formspree blocked this message. Check that the form is active and your website domain is allowed in Formspree settings.');
    }

    throw new Error(detail || `The message service rejected the request (HTTP ${response.status}).`);
  }

  return response;
}

function getFormspreeId() {
  const id = import.meta.env.VITE_FORMSPREE_ID?.trim();
  return id && id !== 'your_formspree_form_id' ? id : '';
}

function resetSubmitButton(button, label) {
  button.disabled = false;
  button.classList.remove('is-sending');
  button.removeAttribute('aria-busy');
  if (label) label.textContent = 'Send message';
}

/**
 * Show success message
 */
function showSuccess(message, successEl, errorEl) {
  if (errorEl) {
    errorEl.classList.add('hidden');
    errorEl.classList.remove('block');
  }

  if (successEl) {
    successEl.textContent = message;
    successEl.classList.remove('hidden');
    successEl.classList.add('block');

    // Auto-hide after 5 seconds
    setTimeout(() => {
      if (successEl) {
        successEl.classList.add('hidden');
        successEl.classList.remove('block');
      }
    }, 5000);
  }
}

/**
 * Show error message
 */
function showError(message, errorEl, successEl) {
  if (successEl) {
    successEl.classList.add('hidden');
    successEl.classList.remove('block');
  }

  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.remove('hidden');
    errorEl.classList.add('block');

    // Auto-hide after 5 seconds
    setTimeout(() => {
      if (errorEl) {
        errorEl.classList.add('hidden');
        errorEl.classList.remove('block');
      }
    }, 5000);
  }
}

/**
 * Hide all messages
 */
function hideMessages(successEl, errorEl) {
  if (successEl) {
    successEl.classList.add('hidden');
    successEl.classList.remove('block');
  }
  if (errorEl) {
    errorEl.classList.add('hidden');
    errorEl.classList.remove('block');
  }
}
