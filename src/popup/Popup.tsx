import React, { useEffect, useState } from 'react';

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    width: 320px;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    background: #0f0f13;
    color: #e8e8ed;
    -webkit-font-smoothing: antialiased;
  }

  .header {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 18px 18px 14px;
    border-bottom: 1px solid rgba(255,255,255,0.06);
  }

  .logo {
    width: 32px;
    height: 32px;
    background: linear-gradient(135deg, #d62828, #f46036);
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    flex-shrink: 0;
  }

  .header-text { flex: 1; }
  .title { font-size: 14px; font-weight: 600; color: #f5f5f7; }
  .subtitle { font-size: 11px; color: #8e8e93; margin-top: 1px; }

  .toggle-wrap {
    position: relative;
    width: 38px;
    height: 22px;
    flex-shrink: 0;
  }

  .toggle-wrap input { opacity: 0; width: 0; height: 0; }

  .track {
    position: absolute;
    inset: 0;
    background: #3a3a3c;
    border-radius: 11px;
    cursor: pointer;
    transition: background 0.2s;
  }

  .track::before {
    content: '';
    position: absolute;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: white;
    top: 2px;
    left: 2px;
    transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
    box-shadow: 0 1px 3px rgba(0,0,0,0.3);
  }

  .toggle-wrap input:checked + .track { background: #30d158; }
  .toggle-wrap input:checked + .track::before { transform: translateX(16px); }

  .body { padding: 14px 18px; display: flex; flex-direction: column; gap: 6px; }

  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 12px;
    background: rgba(255,255,255,0.04);
    border-radius: 9px;
    border: 1px solid rgba(255,255,255,0.05);
  }

  .row-label { font-size: 13px; color: #d1d1d6; }
  .row-value { font-size: 12px; color: #8e8e93; }

  .badge {
    font-size: 10px;
    font-weight: 600;
    padding: 2px 7px;
    border-radius: 20px;
    background: linear-gradient(135deg, #d62828, #f46036);
    color: white;
    letter-spacing: 0.3px;
  }

  .footer {
    padding: 10px 18px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .status {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 11px;
    color: #8e8e93;
  }

  .dot {
    width: 6px; height: 6px;
    border-radius: 50%;
    background: #30d158;
  }

  .dot.off { background: #636366; }

  a.link {
    font-size: 11px;
    color: #636366;
    text-decoration: none;
    transition: color 0.15s;
  }
  a.link:hover { color: #8e8e93; }
`;

interface Settings {
  enabled: boolean;
  locale: string;
  mode: string;
}

export function Popup() {
  const [settings, setSettings] = useState<Settings>({
    enabled: true,
    locale: 'en_US',
    mode: 'spell',
  });

  useEffect(() => {
    chrome.storage.local.get('settings', (data) => {
      if (data.settings) setSettings(data.settings as Settings);
    });
  }, []);

  const toggle = (enabled: boolean) => {
    const next = { ...settings, enabled };
    setSettings(next);
    chrome.storage.local.set({ settings: next });
    chrome.runtime.sendMessage({ type: 'SETTINGS_UPDATE', payload: next });
  };

  return (
    <>
      <style>{CSS}</style>
      <div className="header">
        <div className="logo">✓</div>
        <div className="header-text">
          <div className="title">Spell Check Pro</div>
          <div className="subtitle">Inline spell correction</div>
        </div>
        <label className="toggle-wrap">
          <input
            type="checkbox"
            checked={settings.enabled}
            onChange={(e) => toggle(e.target.checked)}
          />
          <span className="track" />
        </label>
      </div>

      <div className="body">
        <div className="row">
          <span className="row-label">Language</span>
          <span className="row-value">English (US)</span>
        </div>
        <div className="row">
          <span className="row-label">Check mode</span>
          <span className="row-value">Spell check</span>
        </div>
        <div className="row">
          <span className="row-label">AI suggestions</span>
          <span className="badge">PREMIUM</span>
        </div>
        <div className="row">
          <span className="row-label">Grammar check</span>
          <span className="badge">COMING SOON</span>
        </div>
      </div>

      <div className="footer">
        <div className="status">
          <div className={`dot${settings.enabled ? '' : ' off'}`} />
          {settings.enabled ? 'Active on this page' : 'Disabled'}
        </div>
        <a className="link" href="https://example.com" target="_blank" rel="noreferrer">
          v1.0.0
        </a>
      </div>
    </>
  );
}
