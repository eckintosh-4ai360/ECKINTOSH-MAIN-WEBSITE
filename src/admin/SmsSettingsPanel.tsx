import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, KeyRound, MessageSquareText, Save, Send, Smartphone } from 'lucide-react';
import { formatPhone, loadSmsSettings, saveSmsSettings, sendTestSms, type SmsSettings } from '../lib/smsSettings';

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-800 outline-none transition-shadow placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50';
const labelClass = 'mb-1 block text-xs font-semibold text-slate-700';

const SENDER_ID_MAX = 11;

export const SmsSettingsPanel: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [senderId, setSenderId] = useState('');
  const [adminPhones, setAdminPhones] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [apiKeySet, setApiKeySet] = useState(false);
  const [saved, setSaved] = useState<SmsSettings | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const apply = (settings: SmsSettings) => {
    setSaved(settings);
    setEnabled(settings.enabled);
    setSenderId(settings.senderId);
    setAdminPhones(settings.adminPhones.map(formatPhone).join(', '));
    setApiKeySet(settings.apiKeySet);
    setApiKey('');
  };

  useEffect(() => {
    let active = true;
    loadSmsSettings()
      .then((settings) => {
        if (active) apply(settings);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load SMS settings.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const settings = await saveSmsSettings({
        enabled,
        senderId: senderId.trim(),
        adminPhones: adminPhones
          .split(/[,\n;]/)
          .map((entry) => entry.trim())
          .filter(Boolean),
        // Blank means "keep the stored key".
        apiKey: apiKey.trim() || undefined,
      });
      apply(settings);
      setNotice('SMS settings saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save SMS settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    setError(null);
    setNotice(null);
    try {
      const { recipients, enabled: liveNow, creditLeft } = await sendTestSms();
      const credit = creditLeft === undefined ? '' : ` ${creditLeft.toLocaleString()} mNotify credits left.`;
      const where = `Test SMS sent to ${recipients.map(formatPhone).join(', ')}.${credit}`;
      if (liveNow) {
        setNotice(`${where} It should arrive within a minute.`);
      } else {
        // The key works, but real inquiries still go unsent.
        setError(
          `${where} The account works — but "Send SMS alerts" is off, so real demo requests and ` +
            'project inquiries are not being texted. Tick it above and save.'
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send the test SMS.');
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return <p className="text-xs text-slate-500">Loading SMS settings...</p>;
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-bold text-slate-950">SMS alerts</h2>
        <p className="mt-1 text-xs text-slate-500">
          Get a text the moment a client requests a demo or sends a project inquiry, so you can call them back quickly.
        </p>
      </div>

      {saved && !saved.enabled && (
        <p className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            SMS alerts are <strong>off</strong>. Inquiries are still saved to the inbox, but no text is sent —
            including when the test below succeeds.
          </span>
        </p>
      )}
      {saved?.enabled && saved.adminPhones.length > 0 && (
        <p className="flex items-start gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-xs text-emerald-700">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Active — demo requests and project inquiries are texted to{' '}
            <strong>{saved.adminPhones.map(formatPhone).join(', ')}</strong> from <strong>{saved.senderId}</strong>.
          </span>
        </p>
      )}

      {error && <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs text-red-600">{error}</p>}
      {notice && (
        <p className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-xs text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {notice}
        </p>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          <span>
            <span className="block text-xs font-semibold text-slate-900">Send SMS alerts</span>
            <span className="mt-0.5 block text-xs text-slate-500">
              When off, inquiries are still saved to the inbox — you just will not get a text.
            </span>
          </span>
        </label>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-2">
          <MessageSquareText className="h-4 w-4 text-blue-500" />
          <h3 className="text-sm font-bold text-slate-950">mNotify account</h3>
        </div>

        <div>
          <label className={labelClass} htmlFor="sms-sender-id">
            Sender ID
          </label>
          <input
            id="sms-sender-id"
            className={inputClass}
            value={senderId}
            onChange={(e) => setSenderId(e.target.value)}
            placeholder="Eckintosh"
            maxLength={SENDER_ID_MAX}
            autoComplete="off"
          />
          <p className="mt-1.5 text-[11px] text-slate-500">
            The name the text comes from. Up to {SENDER_ID_MAX} letters or numbers, and it must already be approved on
            your mNotify account. {senderId.length}/{SENDER_ID_MAX}
          </p>
        </div>

        <div>
          <label className={labelClass} htmlFor="sms-api-key">
            mNotify API key
          </label>
          <input
            id="sms-api-key"
            type="password"
            className={inputClass}
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder={apiKeySet ? 'Stored — type a new one to replace it' : 'Paste your API key'}
            autoComplete="new-password"
          />
          <p className="mt-1.5 flex items-start gap-1.5 text-[11px] text-slate-500">
            <KeyRound className="mt-0.5 h-3 w-3 shrink-0" />
            <span>
              Copy it from your mNotify dashboard. It is stored on the server and never shown again.
              {apiKeySet && ' A key is already stored; leave this blank to keep it.'}
            </span>
          </p>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-2">
          <Smartphone className="h-4 w-4 text-blue-500" />
          <h3 className="text-sm font-bold text-slate-950">Who gets the alert</h3>
        </div>

        <div>
          <label className={labelClass} htmlFor="sms-admin-phones">
            Admin phone number
          </label>
          <input
            id="sms-admin-phones"
            type="tel"
            className={inputClass}
            value={adminPhones}
            onChange={(e) => setAdminPhones(e.target.value)}
            placeholder="0531152121"
          />
          <p className="mt-1.5 text-[11px] text-slate-500">
            Ghana numbers like 0531152121 or +233531152121. To alert more than one person, separate numbers with commas
            — each number is charged as a separate SMS.
          </p>
        </div>

        <div className="rounded-xl bg-slate-50 px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Example alert</p>
          <pre className="mt-1.5 whitespace-pre-wrap font-sans text-xs leading-5 text-slate-700">
            {'New demo request\nAma Mensah (Kumasi Pharmacy)\nPharmacy Management\nTimeline: 1-3 months\nCall: 0241234567\nama@example.com'}
          </pre>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 hover:bg-blue-700 disabled:opacity-60"
        >
          <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save SMS settings'}
        </button>
        <button
          onClick={handleTest}
          disabled={testing || saving}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <Send className="h-4 w-4" /> {testing ? 'Sending...' : 'Send test SMS'}
        </button>
        <span className="text-[11px] text-slate-400">Save before testing. A test uses one SMS credit.</span>
      </div>
    </div>
  );
};
