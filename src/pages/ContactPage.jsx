import { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { api, getErrorMessage } from '../api/client.js';
import { SectionHeader } from '../components/ui/SectionHeader.jsx';
import { useToast } from '../context/ToastContext.jsx';

export function ContactPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.message.trim().length < 10) {
      showToast('Please write at least 10 characters in your message.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/contact', {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      setSent(true);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      showToast('Message sent! Our crew will reply shortly.');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#06070A] pb-24 pt-24">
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
                title: 'Call or Text',
                line1: '8607603050',
                line2: 'Front desk answered during operating hours',
                href: 'tel:8607603050',
              },
              {
                icon: Mail,
                title: 'Email Us',
                line1: 'aryansinger435@gmail.com',
                line2: 'Average response time under 6 hours',
                href: 'mailto:aryansinger435@gmail.com',
              },
              {
                icon: Clock,
                title: 'Operating Hours',
                line1: 'Mon – Fri: 5:00 AM – 11:00 PM',
                line2: 'Sat – Sun: 6:30 AM – 9:00 PM',
              },
            ].map(({ icon: Icon, title, line1, line2, href }) => (
              <div key={title} className="arena-card arena-card-hover flex items-start gap-4 rounded-2xl p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#FF5420]/25 bg-[#FF5420]/10 text-[#FF7A45]">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-xl font-bold uppercase text-white">{title}</h3>
                  {href ? (
                    <a
                      href={href}
                      className="mt-1 block break-all text-sm font-medium text-[#E4E7EC] transition hover:text-[#FF8252]"
                    >
                      {line1}
                    </a>
                  ) : (
                    <p className="mt-1 text-sm font-medium text-[#E4E7EC]">{line1}</p>
                  )}
                  <p className="text-xs text-[#848E9E]">{line2}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="arena-card rounded-2xl p-6 sm:p-8 lg:col-span-3">
            {sent ? (
              <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FF5420]/15 text-[#FF6B35]">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h3 className="font-display text-3xl font-extrabold uppercase text-white">
                  Message Received!
                </h3>
                <p className="mt-2 max-w-md text-sm text-[#848E9E]">
                  Your inquiry has been securely saved and routed directly to our team inside the Admin Dashboard inbox.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="btn-primary mt-6 px-6 py-2.5 text-xs"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <h3 className="font-display text-3xl font-extrabold uppercase text-white">
                    Send An Inquiry
                  </h3>
                  <p className="mt-1 text-sm text-[#848E9E]">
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
