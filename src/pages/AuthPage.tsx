import { useState } from "react";
import { FiFileText, FiMail, FiLock, FiUser, FiEye, FiEyeOff, FiLoader } from "react-icons/fi";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";

/* ── tiny reusable input ─────────────────────────────────────────────────── */
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon: React.ReactNode;
  error?: string;
  rightElement?: React.ReactNode;
}

const Field = ({ label, icon, error, rightElement, ...props }: InputProps) => (
  <div className="space-y-1.5">
    <label className="block text-sm font-medium text-foreground">{label}</label>
    <div className="relative">
      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted-foreground">
        {icon}
      </span>
      <input
        {...props}
        className={`w-full rounded-xl border bg-background py-2.5 pl-10 pr-10 text-sm text-foreground placeholder:text-muted-foreground
          outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20
          ${error ? "border-destructive focus:border-destructive focus:ring-destructive/20" : "border-input"}`}
      />
      {rightElement && (
        <span className="absolute inset-y-0 right-3 flex items-center">{rightElement}</span>
      )}
    </div>
    {error && <p className="text-xs text-destructive">{error}</p>}
  </div>
);

/* ── password field with show/hide toggle ────────────────────────────────── */
const PasswordField = ({
  label,
  error,
  ...props
}: Omit<InputProps, "icon" | "type" | "rightElement">) => {
  const [show, setShow] = useState(false);
  return (
    <Field
      label={label}
      icon={<FiLock className="h-4 w-4" />}
      type={show ? "text" : "password"}
      error={error}
      rightElement={
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="text-muted-foreground transition hover:text-foreground"
          tabIndex={-1}
        >
          {show ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
        </button>
      }
      {...props}
    />
  );
};

/* ── Login form ──────────────────────────────────────────────────────────── */
const LoginForm = ({ onSwitch }: { onSwitch: () => void }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: typeof errors = {};
    if (!email) e.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(email)) e.email = "Enter a valid email";
    if (!password) e.password = "Password is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Welcome back!");
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? "Login failed. Check your credentials.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Field
        label="Email address"
        icon={<FiMail className="h-4 w-4" />}
        type="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
        autoComplete="email"
      />
      <PasswordField
        label="Password"
        placeholder="••••••••"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={errors.password}
        autoComplete="current-password"
      />

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl gradient-primary py-2.5 text-sm font-semibold
          text-primary-foreground shadow-elev transition hover:opacity-90 active:scale-[0.98] disabled:opacity-60"
      >
        {loading && <FiLoader className="h-4 w-4 animate-spin" />}
        {loading ? "Signing in…" : "Sign in"}
      </button>

      <p className="text-center text-sm text-muted-foreground">
        Don't have an account?{" "}
        <button
          type="button"
          onClick={onSwitch}
          className="font-semibold text-primary transition hover:underline"
        >
          Create one
        </button>
      </p>
    </form>
  );
};

/* ── Register form ───────────────────────────────────────────────────────── */
const RegisterForm = ({ onSwitch }: { onSwitch: () => void }) => {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{
    name?: string; email?: string; password?: string; confirm?: string;
  }>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: typeof errors = {};
    if (!name.trim()) e.name = "Name is required";
    else if (name.trim().length < 2) e.name = "Name must be at least 2 characters";
    if (!email) e.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(email)) e.email = "Enter a valid email";
    if (!password) e.password = "Password is required";
    else if (password.length < 6) e.password = "Password must be at least 6 characters";
    if (!confirm) e.confirm = "Please confirm your password";
    else if (confirm !== password) e.confirm = "Passwords do not match";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await register(name.trim(), email, password);
      toast.success("Account created! Welcome aboard.");
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? "Registration failed. Please try again.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Field
        label="Full name"
        icon={<FiUser className="h-4 w-4" />}
        type="text"
        placeholder="Jane Smith"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={errors.name}
        autoComplete="name"
      />
      <Field
        label="Email address"
        icon={<FiMail className="h-4 w-4" />}
        type="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
        autoComplete="email"
      />
      <PasswordField
        label="Password"
        placeholder="Min. 6 characters"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={errors.password}
        autoComplete="new-password"
      />
      <PasswordField
        label="Confirm password"
        placeholder="Repeat your password"
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        error={errors.confirm}
        autoComplete="new-password"
      />

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl gradient-primary py-2.5 text-sm font-semibold
          text-primary-foreground shadow-elev transition hover:opacity-90 active:scale-[0.98] disabled:opacity-60"
      >
        {loading && <FiLoader className="h-4 w-4 animate-spin" />}
        {loading ? "Creating account…" : "Create account"}
      </button>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <button
          type="button"
          onClick={onSwitch}
          className="font-semibold text-primary transition hover:underline"
        >
          Sign in
        </button>
      </p>
    </form>
  );
};

/* ── Main AuthPage ───────────────────────────────────────────────────────── */
export const AuthPage = () => {
  const [mode, setMode] = useState<"login" | "register">("login");

  return (
    <div className="flex min-h-screen items-center justify-center gradient-subtle px-4 py-12">
      <div className="w-full max-w-md animate-fade-in">

        {/* Logo */}
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl gradient-primary text-primary-foreground shadow-elev">
            <FiFileText className="h-7 w-7" />
          </div>
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">SWS AI</p>
            <h1 className="text-2xl font-semibold text-foreground">Document Dashboard</h1>
          </div>
        </div>

        {/* Card */}
        <div className="rounded-2xl border bg-card p-8 shadow-pop">
          {/* Tab switcher */}
          <div className="mb-6 flex rounded-xl bg-muted p-1">
            {(["login", "register"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setMode(tab)}
                className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all duration-200
                  ${mode === tab
                    ? "bg-card text-foreground shadow-soft"
                    : "text-muted-foreground hover:text-foreground"}`}
              >
                {tab === "login" ? "Sign in" : "Register"}
              </button>
            ))}
          </div>

          {/* Heading */}
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-foreground">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {mode === "login"
                ? "Sign in to access your documents"
                : "Start managing your PDFs in seconds"}
            </p>
          </div>

          {mode === "login"
            ? <LoginForm onSwitch={() => setMode("register")} />
            : <RegisterForm onSwitch={() => setMode("login")} />}
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Your files are encrypted and stored securely.
        </p>
      </div>
    </div>
  );
};
