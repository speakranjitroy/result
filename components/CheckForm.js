'use client';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';

export default function CheckForm({ cardHeading, buttonText }) {
  const router = useRouter();
  const [roll, setRoll] = useState('');
  const [name, setName] = useState('');
  const [answer, setAnswer] = useState('');
  const [captcha, setCaptcha] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const loadCaptcha = useCallback(async () => {
    setAnswer('');
    try {
      const r = await fetch('/api/captcha', { cache: 'no-store' });
      setCaptcha(await r.json());
    } catch {
      setError('Could not load the security check. Please refresh the page.');
    }
  }, []);

  useEffect(() => { loadCaptcha(); }, [loadCaptcha]);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    if (!roll.trim() || !name.trim() || !answer.trim()) {
      setError('Please fill in all the fields.');
      return;
    }
    setLoading(true);
    try {
      const r = await fetch('/api/result', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roll, name, answer, token: captcha?.token }),
      });
      const data = await r.json();
      if (!r.ok) {
        setError(data.error || 'Something went wrong.');
        loadCaptcha();
        return;
      }
      sessionStorage.setItem('result', JSON.stringify(data.result));
      router.push('/result');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="check-wrap">
      <form className="check-card" onSubmit={onSubmit} noValidate>
        <div className="check-card-header">{cardHeading}</div>
        <div className="check-card-body">
          {error && <div className="alert alert-danger py-2 small" role="alert">{error}</div>}

          <div className="field">
            <label className="form-label" htmlFor="roll">Roll Number</label>
            <input id="roll" className="form-control" value={roll} onChange={(e) => setRoll(e.target.value)} autoComplete="off" />
          </div>

          <div className="field">
            <label className="form-label" htmlFor="name">Candidate Name (In CAPITAL LETTERS)</label>
            <input
              id="name"
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value.toUpperCase())}
              autoComplete="off"
            />
          </div>

          <div>
            <label className="form-label">Security Check</label>
            <div className="captcha-box" aria-live="polite">
              {captcha ? `What is ${captcha.a} + ${captcha.b} = ?` : ' '}
            </div>
            <input
              className="form-control"
              placeholder="Enter the answer"
              inputMode="numeric"
              value={answer}
              onChange={(e) => setAnswer(e.target.value.replace(/[^\d]/g, ''))}
              autoComplete="off"
            />
            <div className="captcha-help">Please solve the simple math problem to continue.</div>
          </div>

          <button type="submit" className="btn btn-primary check-btn" disabled={loading || !captcha}>
            {loading ? 'Please wait…' : buttonText}
          </button>
        </div>
      </form>
    </div>
  );
}
