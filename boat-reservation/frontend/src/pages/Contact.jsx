import { useState } from 'react';
import { toast } from 'react-hot-toast';
import api from '../utils/api';
import { FiMail, FiPhone, FiMapPin, FiSend, FiUser, FiMessageSquare, FiClock, FiChevronRight } from 'react-icons/fi';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await api.post('/contact', form);
      toast.success('Message sent! We\'ll get back to you soon.');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    } finally { setSending(false); }
  };

  const contactInfo = [
    { icon: <FiMail size={20} />, title: 'Email Us', value: 'usman.uet512@gmail.com', sub: 'We reply within 24 hours', gradient: 'from-blue-500 to-sky-400' },
    { icon: <FiPhone size={20} />, title: 'Call Us', value: '0302-7293877', sub: 'Mon-Fri, 9AM to 6PM', gradient: 'from-emerald-500 to-teal-400' },
    { icon: <FiMapPin size={20} />, title: 'Location', value: 'Lahore, Pakistan', sub: 'Visit by appointment only', gradient: 'from-purple-500 to-indigo-400' },
    { icon: <FiClock size={20} />, title: 'Office Hours', value: 'Mon-Sat, 9AM-6PM', sub: 'Sunday closed', gradient: 'from-amber-500 to-orange-400' },
  ];

  return (
    <div>
      <section className="relative bg-gradient-to-br from-secondary via-sky-950 to-secondary text-white overflow-hidden">
        <div className="absolute inset-0 opacity-5" style={{backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'}} />
        <div className="max-w-4xl mx-auto px-6 py-24 md:py-28 text-center relative">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur px-5 py-2 rounded-full text-sm font-medium mb-8 border border-white/10">
            <FiMail className="text-primary" /> Get in Touch
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-5 leading-tight">
            We'd Love to Hear<br className="md:hidden" /> <span className="text-primary">From You</span>
          </h1>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto leading-relaxed">
            Have a question about booking, need help with your reservation, or just want to say hello? 
            Our team is ready to assist you.
          </p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-gray-50 to-transparent" />
      </section>

      <section className="py-16 md:py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
            {/* Form */}
            <div className="lg:col-span-3">
              <div className="card p-8">
                <h2 className="text-xl font-bold text-gray-900 mb-1">Send a Message</h2>
                <p className="text-sm text-gray-500 mb-7">Fill out the form and we'll respond within 24 hours.</p>
                <form onSubmit={handleSend} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="relative">
                      <FiUser className="absolute left-4 top-3.5 text-gray-400" size={16} />
                      <input className="input-field pl-10" placeholder="Your Name"
                        value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
                    </div>
                    <div className="relative">
                      <FiMail className="absolute left-4 top-3.5 text-gray-400" size={16} />
                      <input type="email" className="input-field pl-10" placeholder="Your Email"
                        value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
                    </div>
                  </div>
                  <div>
                    <input className="input-field" placeholder="Subject"
                      value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))} required />
                  </div>
                  <div className="relative">
                    <FiMessageSquare className="absolute left-4 top-3.5 text-gray-400" size={16} />
                    <textarea className="input-field pl-10 pt-3" rows={5} placeholder="Your message..."
                      value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} required />
                  </div>
                  <button type="submit" disabled={sending}
                    className="btn-primary w-full py-3.5 text-base flex items-center justify-center gap-2 group">
                    {sending ? (
                      <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Sending...</>
                    ) : (
                      <><FiSend className="group-hover:translate-x-1 transition-transform" /> Send Message</>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Contact Info */}
            <div className="lg:col-span-2 space-y-5">
              {contactInfo.map(item => (
                <div key={item.title} className="card p-5 flex items-start gap-4 hover:shadow-md transition-shadow group">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.gradient} text-white flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-gray-900 text-sm">{item.title}</h3>
                    <p className="text-gray-700 font-medium truncate">{item.value}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{item.sub}</p>
                  </div>
                </div>
              ))}

              <div className="card p-5 bg-gradient-to-br from-secondary to-sky-950 text-white">
                <h3 className="font-bold mb-3">Quick Response</h3>
                <p className="text-sm text-gray-300 leading-relaxed">
                  For urgent inquiries, we recommend calling us directly. For booking-related issues, 
                  include your reservation ID in the message for faster service.
                </p>
                <div className="flex items-center gap-2 mt-4 text-sm text-primary font-medium">
                  <FiChevronRight size={14} /> Average response time: 2-4 hours
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
