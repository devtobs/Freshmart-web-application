import { db } from "./cloud";
import { passwordChecks } from "./signup";
import React, { useState } from "react";
import {
  Mail,
  Lock,
  Eye,
  Smartphone,
  User,
  MapPin,
  Truck,
  Store,
  Sparkles,
  ShoppingBag,
  ShoppingCart,
  Check,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";
import { Brand, pic, cats } from "./common";
export default function Auth({ enter }) {
  const [step, S] = useState(-1),
    [pw, P] = useState(""),
    [show, H] = useState(false),
    [busy, B] = useState(false),
    [keep, K] = useState(false),
    [profile, D] = useState({
      name: db ? "" : "Joseph Adebayo",
      role: 0,
      city: "Lagos",
      street: db ? "" : "12 Marina Road, V.I",
      interests: ["Groceries"],
    }),
    [message, M] = useState("");
  const up = step === 0,
    login = step < 0,
    setup = step > 0,
    checks = passwordChecks(pw);
  async function next(action = "email") {
    if (busy) return;
    M("");
    B(action);
    if (db && (login || step === 4)) {
      try {
        const { data, error } = login
          ? await db.auth.signInWithPassword({
              email: profile.email.trim(),
              password: pw,
            })
          : await db.auth.signUp({
              email: profile.email.trim(),
              password: pw,
              options: {
                data: { freshmart: profile },
                emailRedirectTo: location.origin,
              },
            });
        if (error) throw error;
        if (!data.session) {
          S(-1);
          P("");
          M("Check your email to confirm your account, then sign in.");
        } else await enter(data.user);
      } catch (e) {
        M(e.message);
      } finally {
        B(false);
      }
      return;
    }
    setTimeout(() => {
      B(false);
      if (setup && step < 4) {
        S(step + 1);
        window.scrollTo(0, 0);
      } else if (up) {
        S(1);
        if (!db) P("");
        window.scrollTo(0, 0);
      } else enter(login ? {} : profile, keep);
    }, 280);
  }
  function field(label, Icon, key, placeholder, type = "text") {
    return (
      <label>
        {label}
        <span className="input">
          <Icon />
          <input
            aria-label={label}
            autoComplete="off"
            type={type}
            required
            pattern={type === "text" ? ".*\\S.*" : undefined}
            placeholder={placeholder}
            {...(key
              ? {
                  value: profile[key] || "",
                  onChange: (e) => D({ ...profile, [key]: e.target.value }),
                }
              : label === "Password"
                ? { value: pw, onChange: (e) => P(e.target.value) }
                : {})}
          />
          {label === "Password" && (
            <button
              type="button"
              aria-label="Show password"
              onClick={() => H(!show)}
            >
              <Eye />
            </button>
          )}
        </span>
      </label>
    );
  }
  const title = [
    "Welcome back",
    "Create your account",
    "What should we call you?",
    "How will you use Fresh Marts?",
    "Where should we deliver?",
    "What are you interested in?",
  ][step + 1];
  return (
    <div className="auth">
      <section>
        <form
          onInvalid={(e) => M(e.target.validationMessage)}
          onInput={() => M("")}
          onSubmit={(e) => {
            e.preventDefault();
            if (up && checks.includes(false))
              return M("Complete all three password requirements.");
            next();
          }}
        >
          <fieldset
            disabled={!!busy}
            style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}
          >
            {setup && (
              <>
                Let's get you set up
                <p>
                  Step {step} of 4 —{" "}
                  {["", "Profile", "Role", "Address", "Interests"][step]}
                </p>
                <div className="bars">
                  {[1, 2, 3, 4].map((i) => (
                    <span key={i} className={step >= i ? "done" : ""} />
                  ))}
                </div>
              </>
            )}
            <h1>{title}</h1>
            <p>
              {
                [
                  "Sign in to pick up where you left off.",
                  "Shop every store in one cart, or start selling today.",
                  "Your name appears on your profile and orders.",
                  "You can always change this later.",
                  "Add your default delivery address. You can add more addresses after setup.",
                  "Pick a few categories and we’ll tailor your home page.",
                ][step + 1]
              }
            </p>
            {!setup && (
              <>
                {!db && (
                  <>
                    <div className="pair">
                      {["Google", "Apple"].map((x, i) => (
                        <button
                          type="button"
                          key={x}
                          onClick={() => next(x)}
                          aria-busy={busy === x}
                        >
                          {busy === x ? (
                            <LoaderCircle className="spin" />
                          ) : i ? (
                            <svg viewBox="0 0 24 24" fill="currentColor">
                              <path d="M17 1q0 5-5 5 0-4 5-5M21 9q-5 4 0 8-3 7-6 5-3-1-6 0C3 24-1 3 10 7c4 2 6-4 11 2" />
                            </svg>
                          ) : (
                            <strong aria-hidden="true" className="google">
                              G
                            </strong>
                          )}
                          {busy === x
                            ? up
                              ? "Creating account…"
                              : "Signing in…"
                            : (up ? "Sign up with " : "Sign in with ") + x}
                        </button>
                      ))}
                    </div>
                    <div className="or">
                      <span>Or</span>
                    </div>
                  </>
                )}
                {field(
                  "Email address",
                  Mail,
                  "email",
                  "James@example.com",
                  "email",
                )}
                {field(
                  "Password",
                  Lock,
                  null,
                  "••••••••••",
                  show ? "text" : "password",
                )}
                {up &&
                  checks.map((ok, i) => (
                    <small className={ok ? "green" : ""} key={i}>
                      {ok ? "✓" : "○"}　
                      {
                        [
                          "Minimum of 8 characters",
                          "1 uppercase letter",
                          "At least one special character",
                        ][i]
                      }
                    </small>
                  ))}
                {!db && (
                  <div className="row">
                    <label>
                      <input
                        type="checkbox"
                        checked={keep}
                        onChange={(e) => K(e.target.checked)}
                      />{" "}
                      Keep me signed in
                    </label>
                    <button
                      type="button"
                      className="push"
                      onClick={() =>
                        M(
                          "Demo only. Use any sample email and password to sign in.",
                        )
                      }
                    >
                      Forgot password?
                    </button>
                  </div>
                )}
              </>
            )}
            {step === 1 && (
              <>
                {field("Full name", User, "name")}
                {field("Phone number", Smartphone, "phone", "+234", "tel")}
              </>
            )}
            {step === 2 &&
              ["I want to sell", "I'm here to shop", "Both"].map((x, i) => {
                const Icon = [Store, ShoppingBag, ShoppingCart][i];
                return (
                  <button
                    type="button"
                    className="choice"
                    aria-pressed={profile.role === i}
                    key={x}
                    onClick={() => D({ ...profile, role: i })}
                  >
                    <Icon />
                    <span>
                      {x}
                      <small>
                        {
                          [
                            "Open a store and reach customers",
                            "Browse and buy from local vendors.",
                            "Shop and sell on the same account",
                          ][i]
                        }
                      </small>
                    </span>
                    {profile.role === i && <Check className="push" />}
                  </button>
                );
              })}
            {step === 3 && (
              <>
                {field("Street address", MapPin, "street")}
                <label>
                  City
                  <select
                    value={profile.city}
                    onChange={(e) => D({ ...profile, city: e.target.value })}
                  >
                    {[
                      "Lagos",
                      "Abuja",
                      "Ibadan",
                      "Port Harcourt",
                      "Enugu",
                      "Kano",
                    ].map((city) => (
                      <option key={city}>{city}</option>
                    ))}
                  </select>
                </label>
              </>
            )}
            {step === 4 && (
              <div className="pair">
                {cats.slice(0, 6).map((x) => {
                  const on = profile.interests.includes(x);
                  return (
                    <button
                      key={x}
                      type="button"
                      className="choice"
                      aria-pressed={on}
                      onClick={() =>
                        D({
                          ...profile,
                          interests: on
                            ? profile.interests.filter((y) => y !== x)
                            : [...profile.interests, x],
                        })
                      }
                    >
                      {x}
                      {on && <Check className="push" />}
                    </button>
                  );
                })}
              </div>
            )}
            {message && <p role="alert">{message}</p>}
            <div className="row actions">
              {setup && step > 1 && (
                <button
                  type="button"
                  disabled={!!busy}
                  onClick={() => S(step - 1)}
                >
                  Back
                </button>
              )}
              <button
                className="primary"
                aria-busy={busy === "email"}
                disabled={!!busy}
              >
                {busy === "email" ? (
                  <>
                    <LoaderCircle className="spin" />
                    {up
                      ? "Creating your account…"
                      : login
                        ? "Signing in…"
                        : step < 4
                          ? "Continuing…"
                          : "Finishing up…"}
                  </>
                ) : (
                  <>
                    {login
                      ? "Sign in"
                      : up
                        ? "Sign up"
                        : step === 4
                          ? "Start exploring"
                          : "Continue"}
                    <ArrowRight />
                  </>
                )}
              </button>
            </div>
            {!setup && (
              <center>
                {login ? "New to Fresh Marts?" : "Already have an account?"}{" "}
                <button
                  type="button"
                  className="green"
                  onClick={() => {
                    S(login ? 0 : -1);
                    M("");
                  }}
                >
                  {login ? "Create an account" : "Sign in"}
                </button>
              </center>
            )}
          </fieldset>
        </form>
        {!db && (
          <footer>
            Interactive demo · Use sample details only.
            <br />
            Sign-in and social providers are simulated.
          </footer>
        )}
      </section>
      <section
        className="poster"
        style={{
          "--photo":
            "url(" +
            pic(
              [3985066, 3985064, 264636, 3985062, 3962294, 5709661][step + 1],
            ) +
            ")",
        }}
      >
        <Brand />
        <h2>
          {setup ? (
            <>
              Every store in Lagos.
              <br />
              One cart.
            </>
          ) : (
            <>
              Everything you need,
              <br />
              from stores you trust.
            </>
          )}
        </h2>
        <p>
          {setup
            ? "Shop groceries, electronics, fashion and home goods from trusted vendors with delivery fees shown upfront."
            : "Shop groceries, electronics, fashion, and more from local vendors all in one place."}
        </p>
        {!setup && (
          <>
            <div>
              <Truck /> Reliable delivery to your door
            </div>
            <div>
              <Store /> Trusted local vendors
            </div>
            <div>
              <Sparkles /> New finds every week
            </div>
          </>
        )}
      </section>
    </div>
  );
}
