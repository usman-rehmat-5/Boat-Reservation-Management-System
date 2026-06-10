import { useState } from 'react';
import { FiChevronDown, FiChevronUp } from 'react-icons/fi';

const faqs = [
  {
    q: 'How do I book a boat?',
    a: 'Browse available boats on our platform, select your desired boat, choose your date and time, enter the number of passengers, and confirm your booking. After booking, proceed to payment to secure your reservation.',
  },
  {
    q: 'What payment methods are accepted?',
    a: 'We accept Easypaisa, JazzCash, and Cash payments. Simply choose your preferred method during checkout.',
  },
  {
    q: 'Can I cancel my booking?',
    a: 'Yes, you can cancel your booking up to 24 hours before the scheduled start time. Visit your reservations page and click the cancel button.',
  },
  {
    q: 'How do I get a refund?',
    a: 'Refunds are processed for cancellations made within the policy window. Contact our support team to initiate a refund request.',
  },
  {
    q: 'How do I leave a review?',
    a: 'After your trip is completed, you can leave a review with a star rating and comment. Reviews help other customers make informed decisions.',
  },
  {
    q: 'How do I download an invoice?',
    a: 'Once your payment is confirmed, you can download the invoice from your payments page or booking detail page in PDF format.',
  },
  {
    q: 'Is my personal information safe?',
    a: 'Yes, we take data security seriously. Your personal information is encrypted and never shared with third parties without your consent.',
  },
  {
    q: 'What if the boat is not available?',
    a: 'Our system checks availability in real-time. If a boat is not available for your selected time slot, you will be notified immediately and can choose another time or boat.',
  },
  {
    q: 'Can I modify my booking?',
    a: 'Currently, modifications are not supported directly. Please cancel your existing booking and create a new one with your preferred details.',
  },
  {
    q: 'How do I contact support?',
    a: 'You can reach us via email at usman.uet512@gmail.com or call 0302-7293877. Our team is available Monday to Friday, 9AM to 6PM.',
  },
];

export default function FAQ() {
  const [open, setOpen] = useState(null);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="text-center mb-10">
        <div className="text-4xl mb-3">❓</div>
        <h1 className="text-3xl font-bold text-gray-900">Frequently Asked Questions</h1>
        <p className="text-gray-500 mt-2">Everything you need to know about Boat Reserve</p>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, i) => (
          <div key={i} className="card overflow-hidden">
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="w-full flex items-center justify-between p-5 text-left font-medium text-gray-900 hover:bg-gray-50 transition-colors"
            >
              <span>{faq.q}</span>
              {open === i ? <FiChevronUp className="text-primary shrink-0" /> : <FiChevronDown className="text-gray-400 shrink-0" />}
            </button>
            {open === i && (
              <div className="px-5 pb-5 text-gray-600 text-sm leading-relaxed border-t border-gray-100 pt-4">
                {faq.a}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="text-center mt-10 p-6 card">
        <p className="text-gray-600">Still have questions?</p>
        <a href="/contact" className="btn-primary inline-block mt-3">Contact Us</a>
      </div>
    </div>
  );
}
