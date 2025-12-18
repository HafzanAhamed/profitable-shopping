export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-mist/70 bg-white/80 w-full">
      <div className="max-w-6xl mx-auto px-4 py-10 grid gap-8 md:grid-cols-4">
        <div className="space-y-3">
          <p className="font-display text-lg">Profitable Shopping</p>
          <p className="text-sm text-ink/70">
            Premium mens clothing and watches with reliable delivery and secure payments.
          </p>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="pill flex items-center gap-2">
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
                <path d="M12 2l7 3v6c0 5-3 9-7 11-4-2-7-6-7-11V5l7-3zm0 4a4 4 0 0 0-4 4c0 2.4 2 4.7 4 6 2-1.3 4-3.6 4-6a4 4 0 0 0-4-4z" />
              </svg>
              PayHere Secure
            </span>
            <span className="pill flex items-center gap-2">
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
                <path d="M3 6h18v12H3V6zm2 3h6v2H5V9zm0 4h4v2H5v-2zm10-4h4v2h-4V9zm0 4h6v2h-6v-2z" />
              </svg>
              Visa
            </span>
            <span className="pill flex items-center gap-2">
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
                <path d="M4 6h16a2 2 0 0 1 2 2v2H2V8a2 2 0 0 1 2-2zm-2 6h20v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4zm3 2v2h6v-2H5z" />
              </svg>
              Mastercard
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold text-ink/80">Contact</p>
          <p className="text-sm text-ink/70 flex items-center gap-2">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
              <path d="M6.6 10.8a12.6 12.6 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.2 11.6 11.6 0 0 0 3.6.6 1 1 0 0 1 1 1v3.6a1 1 0 0 1-1 1C9.8 21.2 2.8 14.2 2.8 5a1 1 0 0 1 1-1h3.6a1 1 0 0 1 1 1 11.6 11.6 0 0 0 .6 3.6 1 1 0 0 1-.2 1l-2.2 2.2z" />
            </svg>
            0765535846
          </p>
          <p className="text-sm text-ink/70 flex items-center gap-2">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
              <path d="M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zm0 2l8 5 8-5H4z" />
            </svg>
            hafzanahamed28@gmail.com
          </p>
          <p className="text-sm text-ink/70 flex items-center gap-2">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
              <path d="M12 2a7 7 0 0 1 7 7c0 5.3-7 13-7 13S5 14.3 5 9a7 7 0 0 1 7-7zm0 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />
            </svg>
            Kollanawe, Colombo
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold text-ink/80">Policies</p>
          <div className="flex flex-col gap-2">
            <a href="#shipping" className="text-sm text-ink/70 hover:text-ink">Shipping & Delivery</a>
            <a href="#returns" className="text-sm text-ink/70 hover:text-ink">Returns & Refunds</a>
            <a href="#privacy" className="text-sm text-ink/70 hover:text-ink">Privacy Policy</a>
            <a href="#terms" className="text-sm text-ink/70 hover:text-ink">Terms & Conditions</a>
            <a href="#faq" className="text-sm text-ink/70 hover:text-ink">FAQ</a>
            <a href="#support" className="text-sm text-ink/70 hover:text-ink">Support</a>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-ink/80">Follow us</p>
          <div className="flex flex-col gap-2 text-sm text-ink/70">
            <a
              href="https://www.facebook.com/share/17dtmLaPv3/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 hover:text-ink"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
                <path d="M13 9h3V6h-3c-2.2 0-4 1.8-4 4v2H7v3h2v6h3v-6h3l1-3h-4v-2a1 1 0 0 1 1-1z" />
              </svg>
              Facebook
            </a>
            <a
              href="https://www.instagram.com/profitable__shopping01?igsh=OHpvNnQza3lqNTY4"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 hover:text-ink"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
                <path d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm10 2H7a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm-5 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8zm6-1a1 1 0 1 1-2 0 1 1 0 0 1 2 0z" />
              </svg>
              Instagram
            </a>
            <a
              href="https://wa.me/94750426298"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 hover:text-ink"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
                <path d="M12 3a9 9 0 0 1 7.6 13.7L21 22l-5.5-1.4A9 9 0 1 1 12 3zm-1.2 5.5c-.2-.4-.4-.5-.8-.5h-.7c-.2 0-.5.1-.7.4-.2.3-.9.9-.9 2.2 0 1.3.9 2.6 1 2.8.1.2 1.8 2.9 4.4 3.9 2.2.9 2.6.7 3 .6.4-.1 1.2-.5 1.4-1 .2-.5.2-.9.1-1-.1-.1-.2-.1-.4-.2-.2-.1-1.2-.6-1.4-.6-.2 0-.3-.1-.5.1-.2.2-.6.6-.7.8-.1.1-.2.2-.5.1-.2-.1-1-.4-1.9-1.2-.7-.6-1.2-1.4-1.3-1.6-.1-.2 0-.3.1-.4.1-.1.2-.2.3-.3.1-.1.1-.2.2-.3.1-.1.1-.2 0-.4-.1-.1-.4-1.1-.6-1.5z" />
              </svg>
              WhatsApp: 0750426298
            </a>
          </div>
          <p className="text-xs text-ink/50">All rights reserved. Profitable Shopping.</p>
        </div>
      </div>
    </footer>
  );
}
