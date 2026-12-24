import { useEffect, useRef, useState } from 'react';
import {
  Link2, Upload, Check, AlertCircle, Loader2, Trash2,
} from 'lucide-react';
import { getBrandingSettings, resolveAssetUrl, setBrandingSettings } from '../../services/branding';

const LOGO_KEY = 'branding.logo_url';
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/svg+xml', 'image/gif'];

const tabClass = (active) =>
  `inline-flex items-center justify-center gap-1.5 flex-1 px-3 py-2 rounded-lg text-xs font-semibold transition ${
    active
      ? 'bg-white dark:bg-slate-700 text-sky-700 dark:text-sky-300 shadow-sm'
      : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
  }`;

/**
 * Super-admin control for setting the public website logo in two ways:
 *  1. Paste an existing image link (URL).
 *  2. Upload an image from the local device.
 */
export default function LogoManager({ value, base, headers, onSaved }) {
  const [mode, setMode] = useState('link');
  const [url, setUrl] = useState(value || '');
  const [previousValue, setPreviousValue] = useState(value || '');
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const fileRef = useRef(null);
  const previewRef = useRef('');

  // Keep the URL field in sync when the saved value changes elsewhere (adjust state during render).
  if (value !== previousValue) {
    setPreviousValue(value || '');
    setUrl(value || '');
  }

  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    },
    []
  );

  const clearFile = () => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = '';
    setFilePreview('');
    setFile(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleFileChange = (e) => {
    const next = e.target.files?.[0] || null;
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = next ? URL.createObjectURL(next) : '';
    setFilePreview(previewRef.current);
    setFile(next);
    setError('');
    setNotice('');
  };

  const currentUrl = resolveAssetUrl(value);
  const previewUrl = filePreview || currentUrl;

  const applyResult = async (newValue, message) => {
    onSaved(LOGO_KEY, newValue);
    // Publish the new value to the shared cache first, then tell every mounted
    // logo slot (header, footer, login, admin sidebar) to re-render immediately.
    setBrandingSettings({ ...(await getBrandingSettings()), [LOGO_KEY]: newValue });
    window.dispatchEvent(
      new CustomEvent('ytgi-branding-updated', { detail: { [LOGO_KEY]: newValue } })
    );
    setNotice(message);
    setError('');
    clearFile();
  };

  const saveLink = async () => {
    const trimmed = url.trim();
    if (!trimmed) {
      setError('Enter an image link first.');
      return;
    }
    if (!/^(https?:\/\/|data:image\/|blob:|\/)/i.test(trimmed)) {
      setError('Use a valid http(s), data, blob, or relative image URL.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const res = await fetch(`${base}/admin/settings/${encodeURIComponent(LOGO_KEY)}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ value: trimmed }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not save the image link.');
      await applyResult(trimmed, 'Logo updated from the image link.');
    } catch (e) {
      setError(e.message || 'Network error. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const uploadLogo = async () => {
    if (!file) {
      setError('Choose an image from your device first.');
      return;
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Only PNG, JPG, WEBP, SVG, or GIF images are allowed.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError('The image must be 5 MB or smaller.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const form = new FormData();
      form.append('logo', file);
      const res = await fetch(`${base}/admin/settings/logo/upload`, {
        method: 'POST',
        headers: { Authorization: headers.Authorization },
        body: form,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      await applyResult(data.value, 'Logo uploaded and published.');
    } catch (e) {
      setError(e.message || 'Network error. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const removeLogo = async () => {
    if (!window.confirm('Remove the custom logo and use the default YTGI logo?')) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const res = await fetch(`${base}/admin/settings/${encodeURIComponent(LOGO_KEY)}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ value: '' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not remove the logo.');
      await applyResult('', 'Custom logo removed. Default logo is now in use.');
    } catch (e) {
      setError(e.message || 'Network error. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-3 space-y-3">
      {/* Preview */}
      <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700">
        <div className="w-20 h-20 rounded-2xl bg-white p-1.5 shadow-md ring-1 ring-sky-200 dark:ring-sky-800 flex items-center justify-center shrink-0">
          {previewUrl ? (
            <img src={previewUrl} alt="Website logo preview" className="w-full h-full object-contain" />
          ) : (
            <span className="text-sky-600 dark:text-sky-400 font-bold text-2xl">Y</span>
          )}
        </div>
        <div className="min-w-0">
          <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Website logo preview
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
            {file ? file.name : value || 'Using the default YTGI logo'}
          </div>
        </div>
      </div>

      {/* Option switch */}
      <div className="flex gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700">
        <button type="button" onClick={() => { setMode('link'); setError(''); setNotice(''); }} className={tabClass(mode === 'link')}>
          <Link2 className="w-4 h-4" />
          Image link
        </button>
        <button type="button" onClick={() => { setMode('upload'); setError(''); setNotice(''); }} className={tabClass(mode === 'upload')}>
          <Upload className="w-4 h-4" />
          Upload from device
        </button>
      </div>

      {mode === 'link' ? (
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Image URL
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/logo.png"
              className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="button"
              onClick={saveLink}
              disabled={busy}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-sm font-semibold hover:shadow-lg disabled:opacity-60"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              Save link
            </button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Paste a direct link to a PNG, JPG, SVG, WEBP, or GIF image.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Choose an image file
          </label>
          <div className="flex flex-col sm:flex-row items-start gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml,image/gif"
              onChange={handleFileChange}
              className="flex-1 w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:px-3 file:py-2 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 dark:file:bg-slate-700 dark:file:text-slate-100 hover:file:bg-slate-200"
            />
            <button
              type="button"
              onClick={uploadLogo}
              disabled={busy}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-sm font-semibold hover:shadow-lg disabled:opacity-60"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              Upload logo
            </button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            PNG, JPG, WEBP, SVG, or GIF only, up to 5 MB. The uploaded image is published to the public site.
          </p>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-900/40 rounded-lg px-3 py-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="flex items-start gap-2 text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-900/40 rounded-lg px-3 py-2">
          <Check className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{notice}</span>
        </div>
      )}

      {value && (
        <button
          type="button"
          onClick={removeLogo}
          disabled={busy}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:text-rose-700 px-2 py-1 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/20 disabled:opacity-60"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Remove custom logo
        </button>
      )}
    </div>
  );
}
