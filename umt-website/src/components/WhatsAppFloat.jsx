export default function WhatsAppFloat() {
  const phoneDigits = '918380096690';
  const defaultMessage = encodeURIComponent(
    'Hello UMT Packaging Team, I would like to inquire about packaging machinery.'
  );
  const href = `https://wa.me/${phoneDigits}?text=${defaultMessage}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp-float"
      aria-label="Chat on WhatsApp"
      title="Chat on WhatsApp"
    >
      <span className="whatsapp-float__icon" aria-hidden="true">
        <svg viewBox="0 0 32 32" width="26" height="26" fill="currentColor">
          <path d="M16.04 2.67c-7.35 0-13.33 5.95-13.33 13.27 0 2.34.62 4.63 1.79 6.64L2.6 29.33l6.94-1.81a13.37 13.37 0 0 0 6.5 1.68h.01c7.34 0 13.32-5.96 13.32-13.28S23.38 2.67 16.04 2.67Zm7.75 18.87c-.33.92-1.92 1.76-2.66 1.87-.68.1-1.54.15-2.49-.16-.58-.19-1.32-.43-2.26-.84-3.98-1.71-6.58-5.73-6.78-6-.2-.26-1.62-2.15-1.62-4.1s1.02-2.91 1.38-3.31c.36-.4.79-.5 1.05-.5.27 0 .53 0 .76.01.24.01.57-.09.89.68.33.8 1.12 2.75 1.22 2.95.1.2.17.43.03.69-.13.27-.2.43-.4.66-.2.23-.41.52-.59.7-.2.2-.4.41-.17.81.23.4 1.03 1.7 2.22 2.75 1.52 1.35 2.81 1.77 3.21 1.97.4.2.63.17.87-.1.23-.27 1-1.16 1.26-1.56.27-.4.53-.33.9-.2.36.13 2.31 1.09 2.71 1.29.4.2.66.3.76.46.1.17.1.96-.23 1.88Z" />
        </svg>
      </span>
    </a>
  );
}
