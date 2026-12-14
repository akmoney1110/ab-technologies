import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowRightLeft,
  CheckCircle2,
  Clock3,
  Globe2,
  Landmark,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  Wallet,
  AlertCircle,
  Loader2,
} from 'lucide-react';

import { financeRequest } from './financeApi';
import './wallet-conversion.css';

const formatMoney = (value, currency) =>
  new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value));

const formatRate = value =>
  Number(value).toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  });

function Currency({ code }) {
  return (
    <span className="fta-fx-currency">
      <span className="fta-fx-flag" aria-hidden="true">
        {code === 'USD' ? '🇺🇸' : '🇳🇬'}
      </span>
      <span>{code}</span>
    </span>
  );
}

export default function WalletConversion({ wallet, onRefresh }) {
  const [amount, setAmount] = useState('');
  const [pin, setPin] = useState('');
  const [quote, setQuote] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [remaining, setRemaining] = useState(0);
  const [reviewing, setReviewing] = useState(false);
  const [quoting, setQuoting] = useState(false);
  const [quoteRevision, setQuoteRevision] = useState(0);

  const requestLock = useRef(false);

  const amountValid =
    /^\d+(\.\d{1,2})?$/.test(amount) &&
    Number.isFinite(Number(amount)) &&
    Number(amount) > 0;

  useEffect(() => {
    if (!quote) return;

    function tick() {
      setRemaining(
        Math.max(
          0,
          Math.ceil((quote.expiresAt - Date.now()) / 1000)
        )
      );
    }

    tick();

    const timer = window.setInterval(tick, 500);

    return () => window.clearInterval(timer);
  }, [quote]);

  // FTA_AUTOMATIC_CONVERSION_PREVIEW_V1
  useEffect(() => {
    if (!amountValid || reviewing || receipt || busy) {
      setQuoting(false);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    setQuote(null);
    setRemaining(0);
    setError('');
    setQuoting(true);

    const timer = window.setTimeout(async () => {
      try {
        const startedAt = Date.now();

        const result = await financeRequest(
          `conversion/${wallet.id}/quote/`,
          {
            method: 'POST',
            signal: controller.signal,
            body: JSON.stringify({ amount }),
          }
        );

        if (cancelled) return;

        const validity = Number(result.expires_in || 120);
        const expiresAt = startedAt + validity * 1000;

        setQuote({
          ...result,
          id: crypto.randomUUID(),
          inputAmount: amount,
          expiresAt,
        });

        setRemaining(
          Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000))
        );
      } catch (e) {
        if (!cancelled && e.name !== 'AbortError') {
          setError(e.message || 'Unable to retrieve exchange rate.');
        }
      } finally {
        if (!cancelled) setQuoting(false);
      }
    }, 500);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [amount, amountValid, wallet.id, reviewing, receipt, busy, quoteRevision]);

  const currentQuote =
    quote &&
    quote.inputAmount === amount &&
    remaining > 0 &&
    Date.now() < quote.expiresAt;

  async function submit(execute = false) {
    if (requestLock.current || !execute || !reviewing) return;

    if (execute) {
      if (
        !quote ||
        quote.inputAmount !== amount ||
        !/^\d{6}$/.test(pin) ||
        Date.now() >= quote.expiresAt
      ) return;
    } else if (!amountValid) {
      return;
    }

    requestLock.current = true;
    setBusy(true);
    setError('');

    try {
      const startedAt = Date.now();

      const result = await financeRequest(
        `conversion/${wallet.id}/${execute ? 'execute' : 'quote'}/`,
        {
          method: 'POST',
          body: JSON.stringify(
            execute
              ? {
                  token: quote.token,
                  request_id: quote.id,
                  pin,
                }
              : { amount }
          ),
        }
      );

      if (execute) {
        setReceipt(result);
        setReviewing(false);
        setQuote(null);
        setAmount('');
        setPin('');

        try {
          await onRefresh?.();
        } catch {
          // Conversion succeeded even if wallet refresh failed.
        }
      } else {
        const validity = Number(result.expires_in || 120);

        setQuote({
          ...result,
          id: crypto.randomUUID(),
          expiresAt: startedAt + validity * 1000,
        });

        setRemaining(validity);
      }
    } catch (e) {
      setError(e.message || 'Unable to complete the request.');
    } finally {
      setBusy(false);
      setPin('');
      requestLock.current = false;
    }
  }

  function reset() {
    setReviewing(false);
    setQuoting(false);
    setAmount('');
    setQuote(null);
    setReceipt(null);
    setPin('');
    setError('');
  }

  const minutes = Math.floor(remaining / 60);
  const seconds = String(remaining % 60).padStart(2, '0');

  return (
    <section className="fta-fx-card">
      <header className="fta-fx-header">
        <div className="fta-fx-brand">
          <span>FIRST TECH ACADEMY</span>
          <Landmark size={23} strokeWidth={1.5} />
        </div>

        <div className="fta-fx-header-content">
          <div>
            <span className="fta-fx-eyebrow">
              FINANCIAL SERVICES
            </span>
            <h2>Currency Exchange</h2>
            <p>
              Convert your dollar earnings into Nigerian Naira.
            </p>
          </div>

          <div className="fta-fx-header-icon">
            <ArrowRightLeft size={27} strokeWidth={1.6} />
          </div>
        </div>

        <div className="fta-fx-rate">
          <div>
            <span className="fta-fx-rate-label">
              {quote || receipt
                ? 'APPLIED EXCHANGE RATE'
                : 'EXCHANGE RATE'}
            </span>

            <strong>
              {quote || receipt
                ? `$1 = ₦${formatRate((quote || receipt).rate)}`
                : 'Automatic market rate'}
            </strong>
          </div>

          <span className="fta-fx-auto">
            <RefreshCw size={13} />
            Automatic
          </span>
        </div>

        {quote?.rate_updated_at && (
          <div className="fta-fx-updated">
            <Clock3 size={12} />
            Rate updated{' '}
            {new Date(
              Number(quote.rate_updated_at) * 1000
            ).toLocaleString()}
          </div>
        )}
      </header>

      <div className="fta-fx-body">
        {receipt ? (
          <div className="fta-fx-receipt">
            <div className="fta-fx-success-icon">
              <CheckCircle2 size={36} strokeWidth={1.6} />
            </div>

            <h3>Conversion successful</h3>
            <p>Your NGN wallet has been credited.</p>

            <div className="fta-fx-receipt-amount">
              {formatMoney(receipt.ngn, 'NGN')}
            </div>

            <div className="fta-fx-summary">
              <div>
                <span>Amount converted</span>
                <strong>
                  {formatMoney(receipt.usd, 'USD')}
                </strong>
              </div>

              <div>
                <span>Amount received</span>
                <strong>
                  {formatMoney(receipt.ngn, 'NGN')}
                </strong>
              </div>

              <div>
                <span>Status</span>
                <strong className="fta-fx-success-text">
                  Completed
                </strong>
              </div>

              {receipt.reference && (
                <div className="fta-fx-reference">
                  <span>Transaction reference</span>
                  <strong>{receipt.reference}</strong>
                </div>
              )}
            </div>

            <p className="fta-fx-receipt-note">
              Select your NGN wallet to make a bank withdrawal.
            </p>

            <button
              type="button"
              className="fta-fx-primary"
              onClick={reset}
            >
              <ArrowRightLeft size={17} />
              New conversion
            </button>
          </div>
        ) : (
          <>
            <div className="fta-fx-stepper">
              <span className={!reviewing ? 'active' : 'complete'}>
                <i>{reviewing ? '✓' : '1'}</i>
                Enter amount
              </span>

              <b />

              <span className={reviewing ? 'active' : ''}>
                <i>2</i>
                Review & confirm
              </span>
            </div>

            <div className="fta-fx-money-box">
              <div className="fta-fx-field-heading">
                <label htmlFor={`fx-amount-${wallet.id}`}>
                  You convert
                </label>

                <span>
                  <Wallet size={13} />
                  USD wallet
                </span>
              </div>

              <div className="fta-fx-money-row">
                <div className="fta-fx-input-wrap">
                  <span>$</span>

                  <input
                    id={`fx-amount-${wallet.id}`}
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="0.00"
                    value={amount}
                    disabled={busy || reviewing}
                    onChange={e => {
                      const value = e.target.value;

                      if (/^\d*(\.\d{0,2})?$/.test(value)) {
                        setQuote(null);
                        setRemaining(0);
                        setAmount(value);
                        setError('');
                      }
                    }}
                  />
                </div>

                <Currency code="USD" />
              </div>

              <div className="fta-fx-available">
                <span>Available to convert</span>
                <strong>
                  {formatMoney(wallet.withdrawable || 0, 'USD')}
                </strong>
              </div>
            </div>

            <div className="fta-fx-direction">
              <span>
                <ArrowDown size={19} />
              </span>
            </div>

            <div className="fta-fx-money-box fta-fx-destination">
              <div className="fta-fx-field-heading">
                <label>You receive</label>

                <span>
                  <Wallet size={13} />
                  NGN wallet
                </span>
              </div>

              <div className="fta-fx-money-row">
                <strong className="fta-fx-output">
                  {quoting
                    ? 'Calculating…'
                    : currentQuote
                      ? formatMoney(quote.ngn, 'NGN')
                      : '₦ —'}
                </strong>

                <Currency code="NGN" />
              </div>

              {!currentQuote && (
                <small role="status">
                  {quoting
                    ? 'Retrieving the current exchange rate…'
                    : quote && remaining === 0
                      ? 'Exchange quote expired. Refresh to continue.'
                      : 'Enter a USD amount to calculate automatically.'}
                </small>
              )}
            </div>

            {reviewing && quote ? (
              <>
                <div
                  className={
                    'fta-fx-countdown' +
                    (remaining === 0 ? ' expired' : '')
                  }
                >
                  <Clock3 size={17} />

                  <span>
                    {remaining > 0
                      ? 'Your exchange quote expires in'
                      : 'Your exchange quote has expired'}
                  </span>

                  <strong>
                    {remaining > 0
                      ? `${minutes}:${seconds}`
                      : 'Expired'}
                  </strong>
                </div>

                <div className="fta-fx-summary">
                  <h4>Transaction summary</h4>

                  <div>
                    <span>Amount converted</span>
                    <strong>
                      {formatMoney(quote.usd, 'USD')}
                    </strong>
                  </div>

                  <div>
                    <span>Conversion fee</span>
                    <strong className="fta-fx-success-text">
                      ₦0.00
                    </strong>
                  </div>

                  <div>
                    <span>Destination</span>
                    <strong>NGN wallet</strong>
                  </div>

                  <div className="fta-fx-total">
                    <span>Total to receive</span>
                    <strong>
                      {formatMoney(quote.ngn, 'NGN')}
                    </strong>
                  </div>
                </div>

                <div className="fta-fx-pin">
                  <label htmlFor={`fx-pin-${wallet.id}`}>
                    <LockKeyhole size={16} />
                    Transaction PIN
                  </label>

                  <p>
                    Authorize this conversion using your
                    six-digit security PIN.
                  </p>

                  <input
                    id={`fx-pin-${wallet.id}`}
                    type="password"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={6}
                    placeholder="••••••"
                    value={pin}
                    disabled={busy || remaining === 0}
                    onChange={e =>
                      setPin(
                        e.target.value.replace(/\D/g, '').slice(0, 6)
                      )
                    }
                  />
                </div>
              </>
            ) : (
              <div className="fta-fx-information">
                <Globe2 size={19} />

                <div>
                  <strong>Automatically updated rates</strong>
                  <p>
                    Your quote uses the latest available
                    provider rate. Review the exact amount
                    before confirming.
                  </p>
                </div>
              </div>
            )}

            {amountValid &&
              Number(amount) > Number(wallet.withdrawable || 0) && (
                <div className="fta-fx-error" role="status">
                  <AlertCircle size={18} />
                  <span>
                    Amount exceeds your available USD earnings.
                  </span>
                </div>
            )}

            {error && (
              <div className="fta-fx-error" role="alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            {!reviewing ? (
              <button
                type="button"
                className="fta-fx-primary"
                disabled={
                  busy || quoting || !amountValid ||
                  Number(amount) > Number(wallet.withdrawable || 0)
                }
                onClick={() => {
                  if (currentQuote) {
                    setReviewing(true);
                    setError('');
                  } else {
                    setQuoteRevision(v => v + 1);
                  }
                }}
              >
                {quoting ? (
                  <Loader2 className="fta-fx-spin" size={19} />
                ) : (
                  <ArrowRightLeft size={18} />
                )}

                {quoting
                  ? 'Calculating exchange…'
                  : currentQuote
                    ? 'Continue to confirmation'
                    : 'Refresh exchange quote'}

                {!quoting && <ArrowRight size={17} />}
              </button>
            ) : (
              <div className="fta-fx-actions">
                {remaining > 0 ? (
                  <button
                    type="button"
                    className="fta-fx-primary"
                    disabled={busy || pin.length !== 6}
                    onClick={() => submit(true)}
                  >
                    {busy ? (
                      <Loader2 className="fta-fx-spin" size={19} />
                    ) : (
                      <ShieldCheck size={19} />
                    )}

                    {busy
                      ? 'Processing conversion...'
                      : 'Confirm conversion'}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="fta-fx-primary"
                    disabled={busy}
                    onClick={() => {
                      setQuote(null);
                      setPin('');
                      setReviewing(false);
                      setQuoteRevision(v => v + 1);
                    }}
                  >
                    <RefreshCw size={17} />
                    Refresh exchange quote
                  </button>
                )}

                <button
                  type="button"
                  className="fta-fx-secondary"
                  disabled={busy}
                  onClick={reset}
                >
                  Cancel conversion
                </button>
              </div>
            )}
          </>
        )}

        <footer className="fta-fx-footer">
          <div>
            <ShieldCheck size={15} />
            <span>Secured by your transaction PIN</span>
          </div>

          <a
            href="https://www.exchangerate-api.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Rates by ExchangeRate-API
          </a>
        </footer>
      </div>
    </section>
  );
}
