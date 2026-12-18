"use client";
import { useActionState, useEffect, useState } from "react";
import { loginAction } from "@/lib/actions/auth-actions";
import { Icon } from "@/components/Icons";
import { EMPTY_ACTION_STATE } from "@/lib/types";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, EMPTY_ACTION_STATE);
  const [protocol, setProtocol] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    setProtocol(window.location.protocol);
  }, []);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="clientProtocol" value={protocol} />
      {state.message && (
        <div className="alert alert-error" role="alert">
          <p className="flex gap-2">
            <Icon name="alert" size={18} className="mt-0.5 shrink-0" />
            <span>{state.message}</span>
          </p>
        </div>
      )}

      <div>
        <label htmlFor="login-email" className="label">
          Email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="username"
          required
          className="input"
          placeholder="owner@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        {state.fieldErrors?.email && <p className="field-error">{state.fieldErrors.email}</p>}
      </div>

      <div>
        <label htmlFor="login-password" className="label">
          Password
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="input"
          placeholder="••••••••"
        />
        {state.fieldErrors?.password && <p className="field-error">{state.fieldErrors.password}</p>}
      </div>

      <button type="submit" disabled={pending} className="btn-primary w-full py-2.5">
        <Icon name="lock" size={18} />
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
