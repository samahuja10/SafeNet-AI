import { useState, useEffect } from "react";
import { useTheme } from "../context/ThemeContext";
import {
  FaBell,
  FaMoon,
  FaLock,
  FaLanguage,
  FaSave,
} from "react-icons/fa";
import { useLanguage } from "../context/LanguageContext";
import DarkSelect from "../components/DarkSelect";


export default function Settings() {
  const { darkMode, setDarkMode } = useTheme();
  const { language, setLanguage } = useLanguage();
  const [settings, setSettings] = useState({
    darkMode: true,
    emailAlerts: true,
    smsAlerts: false,
    aiAlerts: true,
    language: "English",
  });


  const handleChange = (field) => {
    setSettings((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  useEffect(() => {
    setSettings((prev) => ({
      ...prev,
      language: language === 'hi' ? 'Hindi' : 'English',
    }))
  }, [language])

  const { t } = useLanguage()

  return (
    <section className="section py-10">
      <h1 className="text-4xl font-bold gradient-text mb-10">
        {t('settings.title')}
      </h1>

      <div className="grid lg:grid-cols-2 gap-8">

        {/* Appearance */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <FaMoon className="text-blue-400 text-xl" />
            <h2 className="text-2xl font-semibold">
              {t('settings.appearance')}
            </h2>
          </div>

          <label className="flex justify-between items-center py-3">
            <span>{t('settings.darkMode')}</span>


            <input
  type="checkbox"
  checked={darkMode}
  onChange={() => setDarkMode(!darkMode)}
/>
          </label>
        </div>

        {/* Notifications */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <FaBell className="text-yellow-400 text-xl" />
            <h2 className="text-2xl font-semibold">
              {t('settings.notifications')}
            </h2>
          </div>

          <label className="flex justify-between py-3">
            <span>{t('settings.emailAlerts')}</span>


            <input
              type="checkbox"
              checked={settings.emailAlerts}
              onChange={() => handleChange("emailAlerts")}
            />
          </label>

          <label className="flex justify-between py-3">
            <span>{t('settings.smsAlerts')}</span>


            <input
              type="checkbox"
              checked={settings.smsAlerts}
              onChange={() => handleChange("smsAlerts")}
            />
          </label>

          <label className="flex justify-between py-3">
            <span>{t('settings.aiRiskAlerts')}</span>


            <input
              type="checkbox"
              checked={settings.aiAlerts}
              onChange={() => handleChange("aiAlerts")}
            />
          </label>
        </div>

        {/* Language */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <FaLanguage className="text-green-400 text-xl" />
            <h2 className="text-2xl font-semibold">
              {t('settings.language')}
            </h2>
          </div>


          <DarkSelect
            className=""
            value={settings.language}
            onChange={(e) => {
              const next = e.target.value === 'Hindi' ? 'hi' : 'en'
              setLanguage(next)
            }}
            options={[
              { label: 'English', value: 'English' },
              { label: 'Hindi', value: 'Hindi' },
            ]}
            placeholder={''}
          />


        </div>

        {/* Security */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <FaLock className="text-red-400 text-xl" />
            <h2 className="text-2xl font-semibold">
              {t('settings.security')}
            </h2>
          </div>


          <input
            className="input mb-4"
            type="password"
            placeholder={t('settings.currentPassword')}
          />

          <input
            className="input mb-4"
            type="password"
            placeholder={t('settings.newPassword')}
          />

          <input
            className="input"
            type="password"
            placeholder={t('settings.confirmPassword')}
          />

        </div>

      </div>

      <div className="mt-10">
        <button className="btn-primary flex items-center gap-3">
          <FaSave />
          {t('settings.saveChanges')}
        </button>
      </div>
    </section>
  );
}
