import React, { useState } from 'react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';

export default function ContactUs() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const handleSubmit = (event) => {
    event.preventDefault();

    const subject = encodeURIComponent(form.subject || 'Message from website');
    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`
    );

    window.location.href =
      `mailto:concierge@ouyy.com?subject=${subject}&body=${body}`;
  };

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  return (
    <main className="min-h-screen bg-[#f3f6f8] px-4 py-16 text-[#18364a] sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#547b96]">
            WE’RE HERE TO HELP
          </p>
          <h1 className="font-serif-display mt-3 text-5xl font-normal tracking-tight sm:text-6xl">
            Contact us
          </h1>
          <p className="mt-5 text-base leading-relaxed text-[#46545a]">
            Questions about your stay? Send a message to our concierge team.
          </p>
        </header>

        <div className="mt-12 grid gap-10 lg:grid-cols-3">
          <section className="space-y-5">
            <div className="rounded-xl border border-[#d6dbdf] bg-[#ffffff] p-6">
              <Mail className="h-5 w-5 text-[#547b96]" />
              <h2 className="mt-4 font-medium">Email</h2>
              <a
                href="mailto:concierge@ouyy.com"
                className="mt-1 block text-sm text-[#69757a] hover:text-[#547b96]"
              >
                concierge@ouyy.com
              </a>
            </div>

            <div className="rounded-xl border border-[#d6dbdf] bg-[#ffffff] p-6">
              <MapPin className="h-5 w-5 text-[#547b96]" />
              <h2 className="mt-4 font-medium">Visit</h2>
              <p className="mt-1 text-sm text-[#69757a]">
                14 Rue des Oliviers · Courtyard Quarter
              </p>
            </div>

            <div className="rounded-xl border border-[#d6dbdf] bg-[#ffffff] p-6">
              <Phone className="h-5 w-5 text-[#547b96]" />
              <h2 className="mt-4 font-medium">Phone</h2>
              <p className="mt-1 text-sm text-[#69757a]">
                Contact the concierge by email.
              </p>
            </div>
          </section>

          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-xl border border-[#d6dbdf] bg-[#ffffff] p-6 sm:p-8 lg:col-span-2"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-medium">
                Your name
                <input
                  required
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-md border border-[#cad1d7] bg-[#f3f6f8] px-3.5 py-3 text-sm outline-none focus:border-[#18364a]"
                  placeholder="Your full name"
                />
              </label>

              <label className="block text-sm font-medium">
                Email address
                <input
                  required
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-md border border-[#cad1d7] bg-[#f3f6f8] px-3.5 py-3 text-sm outline-none focus:border-[#18364a]"
                  placeholder="you@example.com"
                />
              </label>
            </div>

            <label className="block text-sm font-medium">
              Subject
              <input
                required
                name="subject"
                value={form.subject}
                onChange={handleChange}
                className="mt-2 w-full rounded-md border border-[#cad1d7] bg-[#f3f6f8] px-3.5 py-3 text-sm outline-none focus:border-[#18364a]"
                placeholder="How can we help?"
              />
            </label>

            <label className="block text-sm font-medium">
              Message
              <textarea
                required
                name="message"
                value={form.message}
                onChange={handleChange}
                rows={6}
                className="mt-2 w-full resize-y rounded-md border border-[#cad1d7] bg-[#f3f6f8] px-3.5 py-3 text-sm outline-none focus:border-[#18364a]"
                placeholder="Write your message..."
              />
            </label>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-md bg-[#18364a] px-6 py-3 text-sm font-medium text-[#f3f6f8] hover:bg-[#547b96]"
            >
              <Send className="h-4 w-4" />
              Send message
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}