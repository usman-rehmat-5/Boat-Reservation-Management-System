export default function Terms() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="text-center mb-10">
        <div className="text-4xl mb-3">📋</div>
        <h1 className="text-3xl font-bold text-gray-900">Terms & Conditions</h1>
        <p className="text-gray-500 mt-2">Last updated: June 2026</p>
      </div>

      <div className="card p-8 space-y-8 text-gray-600 leading-relaxed">
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-3">1. Booking Policy</h2>
          <p>All bookings are subject to availability. A booking is confirmed only after payment is successfully processed. Boat Reserve acts as a platform connecting customers with boat operators and is not responsible for the actual boat operation.</p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-3">2. Cancellation Policy</h2>
          <p>Cancellations must be made at least 24 hours before the scheduled start time. Late cancellations or no-shows may result in a partial or full charge. To cancel, visit your bookings page or contact support.</p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-3">3. Payment Terms</h2>
          <p>Payments are processed through Easypaisa, JazzCash, or cash. All prices are in Pakistani Rupees (PKR). Invoices are generated automatically upon successful payment and can be downloaded from your account.</p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-3">4. User Responsibilities</h2>
          <p>Users must provide accurate information during registration and booking. Any misuse of the platform, including fraudulent bookings or fake reviews, may result in account suspension or permanent ban.</p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-3">5. Safety</h2>
          <p>Boat operators are responsible for passenger safety. Customers should ensure they follow all safety instructions provided by the boat operator. Life jackets must be worn at all times during the trip as required.</p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-3">6. Privacy</h2>
          <p>We respect your privacy. Your personal information is used only for booking and communication purposes. We do not share your data with third parties without your consent.</p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-3">7. Changes to Terms</h2>
          <p>We reserve the right to update these terms at any time. Users will be notified of material changes via email. Continued use of the platform constitutes acceptance of the updated terms.</p>
        </section>
      </div>
    </div>
  );
}
