import { useState } from "react";
import { login, signup } from "../api.js";

// Sign up or log in. On success, hands the token up to App.
export default function AuthForm({ onAuthed }) {
  const [mode, setMode] = useState("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = mode === "signup" ? await signup(email, password) : await login(email, password);
      onAuthed(data.token, data.email);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section className="auth-hero">
        <h1 className="display">Run the<br />session<span>.</span></h1>
        <p>A coach in your ear for the mile, the 800, the 100, and the Longhorn Run.</p>
      </section>
      <form onSubmit={submit}>
        <label className="field"><span className="label">Email</span>
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="field"><span className="label">Password (8+ characters)</span>
          <input type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"}
            value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn btn-block" disabled={busy}>{busy ? "..." : mode === "signup" ? "Start training" : "Log in"}</button>
        <button type="button" className="link" style={{ marginTop: 12 }} onClick={() => setMode(mode === "signup" ? "login" : "signup")}>
          {mode === "signup" ? "Have an account? Log in" : "New here? Sign up"}
        </button>
      </form>
    </>
  );
}
