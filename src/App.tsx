
import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";

type UserHousehold = {
  household_id: string;
  role: string;
};

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("Together at Home");
  const [inviteCode, setInviteCode] = useState("");
  const [household, setHousehold] =
    useState<UserHousehold | null>(null);
  const [invite, setInvite] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session);
        setLoading(false);
      }
    });

    const { data: listener } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
      });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session?.user) {
      setHousehold(null);
      return;
    }

    let active = true;

    async function loadHousehold() {
      const { data, error } = await supabase
        .from("household_members")
        .select("household_id,role")
        .eq("user_id", session.user.id)
        .maybeSingle();

      if (!active) return;

      if (error) {
        setMessage(error.message);
        return;
      }

      setHousehold(data);
    }

    loadHousehold();

    return () => {
      active = false;
    };
  }, [session]);

  async function authenticate(register: boolean) {
    setBusy(true);
    setMessage("");

    try {
      const result = register
        ? await supabase.auth.signUp({
            email: email.trim(),
            password
          })
        : await supabase.auth.signInWithPassword({
            email: email.trim(),
            password
          });

      if (result.error) throw result.error;

      if (register && !result.data.session) {
        setMessage(
          "Account created! Please check your email and confirm your address before signing in."
        );
      } else {
        setMessage("Welcome to Together at Home!");
      }
    } catch (error: any) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  async function createHousehold() {
    setBusy(true);
    setMessage("");

    try {
      const { data, error } = await supabase.rpc(
        "create_household",
        { p_name: name.trim() || "Together at Home" }
      );

      if (error) throw error;

      setInvite(data.invite_code);

      const { data: membership } = await supabase
        .from("household_members")
        .select("household_id,role")
        .eq("user_id", session.user.id)
        .maybeSingle();

      setHousehold(membership);
      setMessage("Your household has been created!");
    } catch (error: any) {
      setMessage(error.message || "Could not create household.");
    } finally {
      setBusy(false);
    }
  }

  async function joinHousehold() {
    setBusy(true);
    setMessage("");

    try {
      const { error } = await supabase.rpc("join_household", {
        p_invite_code: inviteCode.trim()
      });

      if (error) throw error;

      const { data } = await supabase
        .from("household_members")
        .select("household_id,role")
        .eq("user_id", session.user.id)
        .maybeSingle();

      setHousehold(data);
      setMessage("You've joined your shared household!");
    } catch (error: any) {
      setMessage(error.message || "Could not join household.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <main className="content-card">Loading Together at Home...</main>;
  }

  if (!session) {
    return (
      <main className="app">
        <header className="header">
          <div>
            <div className="brand">TOGETHER AT HOME</div>
            <h1>Our Home ❤️</h1>
            <p>Two people. One shared plan.</p>
          </div>
          <div className="home-icon">🏡</div>
        </header>

        <section className="content-card">
          <h2>Welcome home!</h2>
          <p className="muted">
            Sign in or create your personal household account.
          </p>

          <label>Email address</label>
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@example.com"
          />

          <label>Password</label>
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="At least 8 characters"
          />

          <button
            className="primary-button"
            disabled={busy || !email.trim() || password.length < 8}
            onClick={() => authenticate(false)}
          >
            {busy ? "Please wait..." : "Sign in"}
          </button>

          <button
            className="secondary-button"
            disabled={busy || !email.trim() || password.length < 8}
            onClick={() => authenticate(true)}
          >
            Create my account
          </button>

          <p className="muted">
            Your account is private. Your partner will have their own login.
          </p>
          {message && <p role="status">{message}</p>}
        </section>
      </main>
    );
  }

  if (!household) {
    return (
      <main className="app">
        <header className="header">
          <div>
            <div className="brand">TOGETHER AT HOME</div>
            <h1>Welcome home ❤️</h1>
            <p>Let's set up your shared household.</p>
          </div>
          <div className="home-icon">🏡</div>
        </header>

        <section className="content-card">
          <h2>Create your household</h2>
          <p className="muted">
            Start your household and invite your husband.
          </p>

          <label>Household name</label>
          <input
            value={name}
            onChange={e => setName(e.target.value)}
          />

          <button
            className="primary-button"
            disabled={busy}
            onClick={createHousehold}
          >
            Create our household
          </button>
        </section>

        <section className="content-card">
          <h2>Already have an invitation?</h2>
          <p className="muted">
            Enter the invitation code your partner shared with you.
          </p>

          <input
            value={inviteCode}
            onChange={e => setInviteCode(e.target.value)}
            placeholder="Invitation code"
          />

          <button
            className="primary-button"
            disabled={busy || !inviteCode.trim()}
            onClick={joinHousehold}
          >
            Join household
          </button>

          {message && <p role="status">{message}</p>}
        </section>

        <button
          className="secondary-button"
          onClick={() => supabase.auth.signOut()}
        >
          Sign out
        </button>
      </main>
    );
  }

  return (
    <main className="app">
      <header className="header">
        <div>
          <div className="brand">TOGETHER AT HOME</div>
          <h1>Our Home ❤️</h1>
          <p>Your shared household is connected!</p>
        </div>
        <div className="home-icon">🏡</div>
      </header>

      <section className="content-card">
        <h2>Household successfully created!</h2>
        <p>
          Your account is connected to your shared household.
        </p>
        <p className="muted">
          Household role: {household.role}
        </p>

        {invite && (
          <>
            <h3>Invite your husband</h3>
            <p>Share this private invitation code with him:</p>
            <strong className="invite-code">{invite}</strong>
            <button
              className="primary-button"
              onClick={() =>
                navigator.clipboard.writeText(invite)
              }
            >
              Copy invitation code
            </button>
          </>
        )}
      </section>

      <button
        className="secondary-button"
        onClick={() => supabase.auth.signOut()}
      >
        Sign out
      </button>
    </main>
  );
}

