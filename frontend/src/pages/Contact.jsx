import { FaEnvelope, FaPhoneAlt, FaMapMarkerAlt } from "react-icons/fa";

export default function Contact() {
  return (
    <section className="section py-16">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold gradient-text">Contact Us</h1>

        <p className="text-slate-300 mt-4 max-w-2xl mx-auto">
          Have questions, suggestions, or need assistance? Our team is always
          here to help you stay digitally safe.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-10">
        <div className="glass rounded-3xl p-8">
          <h2 className="text-2xl font-semibold mb-6">
            Send us a Message
          </h2>

          <form className="space-y-5">
            <input
              type="text"
              placeholder="Your Name"
              className="input"
            />

            <input
              type="email"
              placeholder="Email Address"
              className="input"
            />

            <input
              type="text"
              placeholder="Subject"
              className="input"
            />

            <textarea
              rows="6"
              placeholder="Write your message..."
              className="input"
            ></textarea>

            <button className="btn-primary w-full">
              Send Message
            </button>
          </form>
        </div>

        <div className="glass rounded-3xl p-8">
          <h2 className="text-2xl font-semibold mb-8">
            Contact Information
          </h2>

          <div className="space-y-8">

            <div className="flex gap-5">
              <FaEnvelope className="text-blue-400 text-2xl mt-1" />

              <div>
                <h3 className="font-semibold">
                  Email
                </h3>

                <p className="text-slate-400">
                  support@safenetai.com
                </p>
              </div>
            </div>

            <div className="flex gap-5">
              <FaPhoneAlt className="text-green-400 text-2xl mt-1" />

              <div>
                <h3 className="font-semibold">
                  Phone
                </h3>

                <p className="text-slate-400">
                  +91 9876543210
                </p>
              </div>
            </div>

            <div className="flex gap-5">
              <FaMapMarkerAlt className="text-red-400 text-2xl mt-1" />

              <div>
                <h3 className="font-semibold">
                  Office
                </h3>

                <p className="text-slate-400">
                  Chandigarh, India
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}