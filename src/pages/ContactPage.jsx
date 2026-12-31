import { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { api, getErrorMessage } from '../api/client.js';
import { SectionHeader } from '../components/ui/SectionHeader.jsx';
import { useToast } from '../context/ToastContext.jsx';

const CONTACT_PHONE_DISPLAY = '8607603050';
const CONTACT_PHONE_E164 = '+918607603050';
const CONTACT_WHATSAPP_NUMBER = '918607603050';
const CONTACT_EMAIL = 'aryansinger435@gmail.com';

function buildWhatsAppUrl(text) {
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${CONTACT_WHATSAPP_NUMBER}${query}`;
}

export function ContactPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [lastInquiry, setLastInquiry] = useState(null);
  const [emailNotified, setEmailNotified] = useState(false);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.message.trim().length < 10) {
      showToast('Please write at least 10 characters in your message.', 'error');
      return;
    }
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
    };
    setSubmitting(true);
    try {
      const { data } = await api.post('/contact', payload);
      setLastInquiry(payload);
      setEmailNotified(Boolean(data?.emailNotified));
      setSent(true);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      showToast(
        data?.emailNotified
          ? 'Message sent to our email! We will reply shortly.'
          : 'Message saved! You can also send it directly on WhatsApp.'
      );
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappInquiryText = lastInquiry
    ? `Hi HomieArena!\nSubject: ${lastInquiry.subject}\nName: ${lastInquiry.name}\nEmail: ${lastInquiry.email}${lastInquiry.phone ? `\nPhone: ${lastInquiry.phone}` : ''}\nMessage: ${lastInquiry.message}`
    : 'Hi HomieArena! I have an inquiry.';

  return (
    <div className="bg-[#000000] pb-24 pt-24">
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <SectionHeader
          as="h1"
          eyebrow="Contact Us"
          title="Let’s Get You On The Floor"
          subtitle="Questions about memberships, corporate team rates, personal coaching, or booking a free facility tour? Drop us a line."
        />
        <div className="mt-12 grid gap-10 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            {[
              {
                icon: MapPin,
                title: 'Visit The Arena',
                line1: '418 Foundry District Blvd, Suite 2B',
                line2: 'Austin, TX 78702 · Free Member Parking',
              },
              {
                icon: Phone,
                title: 'Call, SMS or WhatsApp',
                line1: CONTACT_PHONE_DISPLAY,
                line2: 'Front desk answered during operating hours',
                href: `tel:${CONTACT_PHONE_DISPLAY}`,
                actions: [
                  { label: 'WhatsApp', href: buildWhatsAppUrl('Hi HomieArena! I have a question.'), external: true },
                  { label: 'Send SMS', href: `sms:${CONTACT_PHONE_E164}` },
                ],
              },
              {
                icon: Mail,
                title: 'Email Us',
                line1: CONTACT_EMAIL,
                line2: 'Average response time under 6 hours',
                href: `mailto:${CONTACT_EMAIL}`,
              },
              {
                icon: Clock,
                title: 'Operating Hours',
                line1: 'Mon – Fri: 5:00 AM – 11:00 PM',
                line2: 'Sat – Sun: 6:30 AM – 9:00 PM',
              },
            ].map(({ icon: Icon, title, line1, line2, href, actions }) => (
              <div key={title} className="arena-card arena-card-hover flex items-start gap-4 rounded-2xl p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E50914]/25 bg-[#E50914]/10 text-[#FF3B45]">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-xl font-bold uppercase text-white">{title}</h3>
                  {href ? (
                    <a
                      href={href}
                      className="mt-1 block break-all text-sm font-medium text-[#F4F4F5] transition hover:text-[#FF5C64]"
                    >
                      {line1}
                    </a>
                  ) : (
                    <p className="mt-1 text-sm font-medium text-[#F4F4F5]">{line1}</p>
                  )}
                  <p className="text-xs text-[#A1A1AA]">{line2}</p>
                  {actions && (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {actions.map((action) => (
                        <a
                          key={action.label}
                          href={action.href}
                          target={action.external ? '_blank' : undefined}
                          rel={action.external ? 'noopener noreferrer' : undefined}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E50914]/30 bg-[#E50914]/10 px-2.5 py-1 text-[11px] font-semibold text-[#FF7A80] transition hover:border-[#E50914]/60 hover:bg-[#E50914]/20"
                        >
                          {action.label === 'WhatsApp' && <MessageCircle className="h-3.5 w-3.5" />}
                          {action.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="arena-card rounded-2xl p-6 sm:p-8 lg:col-span-3">
            {sent ? (
              <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E50914]/15 text-[#F22630]">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h3 className="font-display text-3xl font-extrabold uppercase text-white">
                  Message Received!
                </h3>
                <p className="mt-2 max-w-md text-sm text-[#A1A1AA]">
                  {emailNotified
                    ? `Your inquiry has been saved and emailed directly to ${CONTACT_EMAIL}.`
                    : 'Your inquiry has been saved to our Admin Dashboard inbox. For an instant reply, send it on WhatsApp too.'}
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={buildWhatsAppUrl(whatsappInquiryText)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-emerald-300 transition hover:bg-emerald-500/25"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Send on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="btn-primary px-6 py-2.5 text-xs"
                  >
                    Send Another Message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <h3 className="font-display text-3xl font-extrabold uppercase text-white">
                    Send An Inquiry
                  </h3>
                  <p className="mt-1 text-sm text-[#A1A1AA]">
                    Protected with server-side validation and rate limiting.
                  </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="arena-label">Full Name *</label>
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      required
                      minLength={2}
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Alex Carter"
                      className="arena-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="arena-label">Email Address *</label>
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      required
                      value={form.email}
                      onChange={handleChange}
                      placeholder="alex@example.com"
                      className="arena-input"
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-phone" className="arena-label">Phone (Optional)</label>
                    <input
                      id="contact-phone"
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="+1 (555) 234-5678"
                      className="arena-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-subject" className="arena-label">Subject *</label>
                    <input
                      id="contact-subject"
                      type="text"
                      name="subject"
                      required
                      minLength={2}
                      value={form.subject}
                      onChange={handleChange}
                      placeholder="Tour booking or corporate rates"
                      className="arena-input"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="contact-message" className="arena-label">Message *</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    minLength={10}
                    rows={5}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Tell us about your training goals or preferred tour date..."
                    className="arena-input resize-y"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary w-full py-3.5 text-xs sm:text-sm"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
