import { FiAnchor, FiShield, FiUsers, FiStar, FiTarget, FiAward, FiMapPin, FiMail, FiGithub, FiLinkedin } from 'react-icons/fi';

const team = [
  {
    name: 'Usman Rehmat',
    role: 'Web Developer',
    lead: true,
    img: '/images/usman bro.jpeg',
    color: 'from-blue-500 to-sky-400',
    bio: 'Team Lead — handles web development, backend & architecture.',
    social: { email: 'usman.uet512@gmail.com', github: '#', linkedin: '#' },
  },
  {
    name: 'Saad Noor',
    role: 'Cyber Security Analyst',
    img: '/images/saad.jpeg',
    color: 'from-purple-500 to-indigo-400',
    bio: 'Team Member — works on security, APIs & database.',
    social: { email: '#', github: '#', linkedin: '#' },
  },
  {
    name: 'Ali Hamza',
    role: 'Cyber Security Engineer',
    img: '/images/hamza.jpeg',
    color: 'from-emerald-500 to-teal-400',
    bio: 'Team Member — focuses on UI design & frontend development.',
    social: { email: '#', github: '#', linkedin: '#' },
  },
  {
    name: 'Abdulrehman',
    role: 'AI Developer',
    img: '/images/abdulrehman.jpg',
    color: 'from-rose-500 to-pink-400',
    bio: 'Team Member — handles AI features, testing & UX.',
    social: { email: '#', github: '#', linkedin: '#' },
  },
];

export default function About() {
  return (
    <div>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-secondary via-sky-950 to-secondary text-white overflow-hidden">
        <div className="absolute inset-0 opacity-5" style={{backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'}} />
        <div className="max-w-4xl mx-auto px-6 py-24 md:py-28 text-center relative">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur px-5 py-2 rounded-full text-sm font-medium mb-8 border border-white/10">
            <FiAnchor className="text-primary" /> About Boat Reserve
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight mb-5">
            Making Boat Booking <span className="text-primary">Simple & Secure</span>
          </h1>
          <p className="text-lg text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Boat Reserve is Pakistan's boat booking platform — connecting you with the best boats across 
            Karachi, Gwadar, Manchar Lake, and beyond. Built by a team passionate about maritime tourism.
          </p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-gray-50 to-transparent" />
      </section>

      {/* Mission + Why Choose Us */}
      <section className="py-16 md:py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900">What We're About</h2>
          <p className="text-gray-500 mt-3 max-w-2xl mx-auto">
            We believe everyone deserves to experience Pakistan's beautiful waterways — safely, easily, and affordably.
          </p>
        </div>

        <div className="card p-8 mb-10 flex items-start gap-5 bg-gradient-to-br from-sky-50 to-blue-50 border-sky-100">
          <div className="w-12 h-12 rounded-xl bg-primary text-white flex items-center justify-center text-xl shrink-0">
            <FiTarget />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-lg mb-2">Our Mission</h3>
            <p className="text-gray-600 leading-relaxed">
              To revolutionize Pakistan's maritime tourism by providing a seamless platform for booking boat experiences. 
              We handle everything from booking and payment to reviews and support — so you can focus on enjoying the water.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { icon: <FiShield size={22} />, title: 'Verified Boats', desc: 'All boats are inspected and certified for safety.', color: 'from-blue-500 to-sky-400' },
            { icon: <FiStar size={22} />, title: 'Top Rated', desc: 'Average 4.8★ rating from verified customer reviews.', color: 'from-amber-500 to-orange-400' },
            { icon: <FiUsers size={22} />, title: 'Trusted by Many', desc: 'Join hundreds of happy customers nationwide.', color: 'from-emerald-500 to-teal-400' },
            { icon: <FiMapPin size={22} />, title: 'Nationwide', desc: 'From Karachi to Gwadar, Manchar Lake to Islamabad.', color: 'from-purple-500 to-indigo-400' },
            { icon: <FiAnchor size={22} />, title: 'Easy Booking', desc: 'Book in minutes. Get instant confirmation via email.', color: 'from-rose-500 to-pink-400' },
            { icon: <FiAward size={22} />, title: 'Reliable Support', desc: 'Our team is here to help with any questions.', color: 'from-cyan-500 to-blue-400' },
          ].map(item => (
            <div key={item.title} className="card p-6 hover:shadow-md transition-all group">
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${item.color} text-white flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                {item.icon}
              </div>
              <h3 className="font-bold text-gray-900 mb-1.5">{item.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="py-16 px-6 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Meet the Team</h2>
            <p className="text-gray-500 mt-3">The people behind Boat Reserve.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map(m => (
              <div key={m.name} className={`card overflow-hidden group hover:shadow-md transition-all relative ${m.lead ? 'ring-2 ring-primary shadow-lg scale-[1.02] sm:scale-105 lg:scale-110' : ''}`}>
                {m.lead && (
                  <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow">
                    Team Lead
                  </div>
                )}
                <div className={`h-44 bg-gradient-to-br ${m.color} flex items-end justify-center pb-4 ${m.lead ? 'pt-6' : ''}`}>
                  {m.img ? (
                    <img src={m.img} alt={m.name} className="w-28 h-28 rounded-full object-cover ring-4 ring-white/30 group-hover:scale-110 transition-transform" />
                  ) : (
                    <div className="w-28 h-28 rounded-full bg-white/20 backdrop-blur flex items-center justify-center text-4xl font-bold text-white ring-4 ring-white/30 group-hover:scale-110 transition-transform">
                      {m.name.split(' ').map(w => w[0]).join('')}
                    </div>
                  )}
                </div>
                <div className="p-5 text-center">
                  <h3 className="font-bold text-gray-900">{m.name}</h3>
                  <p className="text-xs font-medium text-primary uppercase tracking-wide mt-1">{m.role}</p>
                  <p className="text-sm text-gray-500 mt-2 leading-relaxed">{m.bio}</p>
                  <div className="flex items-center justify-center gap-3 mt-3 pt-3 border-t border-gray-100">
                    <a href={`mailto:${m.social.email}`} className="text-gray-400 hover:text-primary transition-colors"><FiMail size={15} /></a>
                    <a href={m.social.github} className="text-gray-400 hover:text-primary transition-colors"><FiGithub size={15} /></a>
                    <a href={m.social.linkedin} className="text-gray-400 hover:text-primary transition-colors"><FiLinkedin size={15} /></a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-primary to-sky-600 text-white py-14 px-6 text-center">
        <h2 className="text-2xl md:text-3xl font-bold mb-3">Ready for your next adventure?</h2>
        <p className="text-sky-100 mb-6">Browse our boats and book your experience today.</p>
        <a href="/boats" className="bg-white text-primary font-bold px-8 py-3.5 rounded-2xl hover:bg-sky-50 transition-all text-lg inline-block">
          Browse Boats
        </a>
      </section>
    </div>
  );
}
