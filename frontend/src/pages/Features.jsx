import { FaRobot, FaShieldAlt, FaMapMarkedAlt, FaMoneyBillWave, FaBell, FaUserShield } from "react-icons/fa";
import FeatureCard from "../components/FeatureCard";

export default function Features() {
  const features = [
    {
      icon: <FaRobot />,
      title: "AI Scam Detection",
      description:
        "Analyze scam calls, SMS, and suspicious messages using AI-powered detection.",
    },
    {
      icon: <FaMoneyBillWave />,
      title: "Fake Currency Detection",
      description:
        "Upload currency images and identify suspicious or counterfeit notes.",
    },
    {
      icon: <FaMapMarkedAlt />,
      title: "Crime Heat Map",
      description:
        "Visualize reported cyber crimes and fraud hotspots on an interactive map.",
    },
    {
      icon: <FaBell />,
      title: "Citizen Alerts",
      description:
        "Receive real-time cyber fraud and public safety alerts.",
    },
    {
      icon: <FaUserShield />,
      title: "Admin Dashboard",
      description:
        "Manage reports, users, alerts, and analytics from one place.",
    },
    {
      icon: <FaShieldAlt />,
      title: "Secure Reporting",
      description:
        "Citizens can safely submit fraud reports with images and audio evidence.",
    },
  ];

  return (
    <section className="section py-16">
      <div className="text-center">
        <h1 className="gradient-text text-5xl font-bold">
          Platform Features
        </h1>

        <p className="mx-auto mt-6 max-w-3xl text-lg text-slate-300">
          SafeNet AI combines Artificial Intelligence, Cyber Security, Crime
          Analytics and Public Awareness into one powerful platform.
        </p>
      </div>

      <div className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {features.map((feature, index) => (
          <FeatureCard
            key={index}
            icon={feature.icon}
            title={feature.title}
            description={feature.description}
          />
        ))}
      </div>
    </section>
  );
}