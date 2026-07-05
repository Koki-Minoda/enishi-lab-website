"use client";

import { useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const API_URL = process.env.NEXT_PUBLIC_CONTACT_API_URL;

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

type SubmitStatus = "idle" | "sending" | "success" | "error";

export function ContactForm() {
  const [form, setForm] = useState<FormState>({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [token, setToken] = useState<string | null>(null);
  const [tokenError, setTokenError] = useState<string | null>(null);

  function validate(): FormErrors {
    const errs: FormErrors = {};
    if (!form.name.trim()) errs.name = "お名前を入力してください";
    if (!form.email.trim()) {
      errs.email = "メールアドレスを入力してください";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errs.email = "有効なメールアドレスを入力してください";
    }
    if (!form.subject.trim()) errs.subject = "件名を入力してください";
    if (!form.message.trim()) {
      errs.message = "お問い合わせ内容を入力してください";
    } else if (form.message.trim().length < 10) {
      errs.message = "10文字以上で入力してください";
    }
    return errs;
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      const firstErrorId = Object.keys(errs)[0];
      document.getElementById(`field-${firstErrorId}`)?.focus();
      return;
    }

    // Turnstile check (only enforced when a site key is configured)
    if (SITE_KEY && !token) {
      setTokenError("スパムチェックを完了してください");
      return;
    }
    setTokenError(null);

    setStatus("sending");
    try {
      if (!API_URL) {
        // Development fallback: no worker endpoint configured
        console.warn(
          "NEXT_PUBLIC_CONTACT_API_URL is not set — simulating successful submission."
        );
        await new Promise((r) => setTimeout(r, 500));
        setStatus("success");
        return;
      }

      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, token: token ?? "" }),
      });
      if (res.ok) {
        setStatus("success");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  const hasErrors = Object.keys(errors).length > 0;

  if (status === "success") {
    return (
      <div
        role="status"
        aria-live="polite"
        style={{
          textAlign: "center",
          padding: "var(--space-12)",
        }}
      >
        <div
          style={{
            fontSize: "48px",
            marginBottom: "var(--space-4)",
            lineHeight: 1,
          }}
        >
          ✓
        </div>
        <h2
          style={{
            fontSize: "var(--font-size-2xl)",
            fontWeight: "var(--font-weight-bold)",
            marginBottom: "var(--space-3)",
          }}
        >
          送信完了
        </h2>
        <p style={{ color: "var(--color-text-secondary)" }}>
          お問い合わせを受け付けました。3営業日以内にご返信します。
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="お問い合わせフォーム"
      style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}
    >
      {/* Error Summary (AP-004 Form Layout: Top Summary Alert) */}
      {hasErrors && (
        <div
          className="alert alert--error"
          role="alert"
          aria-live="assertive"
          id="form-error-summary"
          tabIndex={-1}
        >
          <div>
            <p className="alert__title">入力内容を確認してください</p>
            <ul className="alert__body" style={{ paddingLeft: "var(--space-4)", marginTop: "var(--space-2)" }}>
              {Object.entries(errors).map(([field, msg]) => (
                <li key={field}>
                  <a
                    href={`#field-${field}`}
                    style={{ color: "inherit", textDecoration: "underline" }}
                  >
                    {msg}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {status === "error" && (
        <div className="alert alert--error" role="alert">
          <div>
            <p className="alert__title">送信に失敗しました</p>
            <p className="alert__body">しばらく後でもう一度お試しください。</p>
          </div>
        </div>
      )}

      {/* Single Column layout (UCL §8-8) */}
      <div className="form-group">
        <label htmlFor="field-name" className="form-label form-label--required">
          お名前
        </label>
        <input
          id="field-name"
          name="name"
          type="text"
          value={form.name}
          onChange={handleChange}
          className={`form-input${errors.name ? " form-input--error" : ""}`}
          placeholder="山田 花子"
          autoComplete="name"
          aria-required="true"
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "error-name" : undefined}
        />
        {errors.name && (
          <p id="error-name" className="form-error" role="alert">
            {errors.name}
          </p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="field-email" className="form-label form-label--required">
          メールアドレス
        </label>
        <input
          id="field-email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          className={`form-input${errors.email ? " form-input--error" : ""}`}
          placeholder="hello@example.com"
          autoComplete="email"
          inputMode="email"
          aria-required="true"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "error-email" : undefined}
        />
        {errors.email && (
          <p id="error-email" className="form-error" role="alert">
            {errors.email}
          </p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="field-subject" className="form-label form-label--required">
          件名
        </label>
        <input
          id="field-subject"
          name="subject"
          type="text"
          value={form.subject}
          onChange={handleChange}
          className={`form-input${errors.subject ? " form-input--error" : ""}`}
          placeholder="プロダクトについてのご質問"
          aria-required="true"
          aria-invalid={!!errors.subject}
          aria-describedby={errors.subject ? "error-subject" : undefined}
        />
        {errors.subject && (
          <p id="error-subject" className="form-error" role="alert">
            {errors.subject}
          </p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="field-message" className="form-label form-label--required">
          お問い合わせ内容
        </label>
        <textarea
          id="field-message"
          name="message"
          value={form.message}
          onChange={handleChange}
          className={`form-textarea${errors.message ? " form-textarea--error" : ""}`}
          placeholder="ご質問・ご要望をご記入ください"
          rows={6}
          aria-required="true"
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "error-message" : "hint-message"}
        />
        {errors.message ? (
          <p id="error-message" className="form-error" role="alert">
            {errors.message}
          </p>
        ) : (
          <p id="hint-message" className="form-hint">
            10文字以上でご記入ください
          </p>
        )}
      </div>

      {/* Turnstile spam check (rendered only when site key is configured) */}
      {SITE_KEY && (
        <div className="form-group">
          <Turnstile
            siteKey={SITE_KEY}
            onSuccess={setToken}
            onError={() => setToken(null)}
          />
          {tokenError && (
            <p className="form-error" role="alert">
              {tokenError}
            </p>
          )}
        </div>
      )}

      {/* Submit — always last, full width on mobile (UCL §8-8) */}
      <div style={{ marginTop: "var(--space-2)" }}>
        <button
          type="submit"
          disabled={status === "sending"}
          className="btn btn--primary btn--full"
          aria-busy={status === "sending"}
          style={{ fontSize: "var(--font-size-lg)", padding: "var(--space-4) var(--space-8)" }}
        >
          {status === "sending" ? "送信中..." : "送信する"}
        </button>
      </div>
    </form>
  );
}
