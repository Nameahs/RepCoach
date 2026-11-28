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
    <form className="card auth" onSubmit={submit}>
      <h2>{mode === "signup" ? "Create your account" : "Welcome back"}</h2>
      <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
      <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
        minLength={8} required /></label>
      {error && <p className="error">{error}</p>}
      <button className="primary" disabled={busy}>{busy ? "..." : mode === "signup" ? "Sign up" : "Log in"}</button>
      <button type="button" className="link" onClick={() => setMode(mode === "signup" ? "login" : "signup")}>
        {mode === "signup" ? "Have an account? Log in" : "New here? Sign up"}
      </button>
    </form>
  );
}
