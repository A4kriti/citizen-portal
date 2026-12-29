"use client";

import { useState, useEffect, type FormEvent } from "react";
import { type Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

type Citizen = {
  id: string;
  name: string;
  district: string;
  status: string;
};

export default function Home() {
  const [page, setPage] = useState("home");
  const [session, setSession] = useState<Session | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [citizens, setCitizens] = useState<Citizen[]>([]);
  const [search, setSearch] = useState("");

  const [authLoading, setAuthLoading] = useState(true);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Check authentication session
  useEffect(() => {
    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((event, session) => {
        setSession(session);
        setAuthLoading(false);

        if (
          session &&
          (event === "INITIAL_SESSION" || event === "SIGNED_IN")
        ) {
          setPage("dashboard");
        }

        if (event === "SIGNED_OUT") {
          setCitizens([]);
          setPage("login");
        }
      });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch records after authentication
  useEffect(() => {
    if (!session) return;

    let active = true;

    async function fetchCitizens() {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("demo_citizens")
        .select("id, name, district, status")
        .order("id");

      if (!active) return;

      if (error) {
        setError("Unable to load citizen records.");
      } else {
        setCitizens(data ?? []);
      }

      setLoading(false);
    }

    fetchCitizens();

    return () => {
      active = false;
    };
  }, [session]);

  // Login functionality
  async function handleLogin(e: FormEvent) {
    e.preventDefault();

    setLoginLoading(true);
    setLoginError("");

    try {
      const { error } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (error) {
        setLoginError("Invalid email or password.");
      } else {
        setPage("dashboard");
      }
    } catch {
      setLoginError("Unable to connect. Please try again.");
    } finally {
      setPassword("");
      setLoginLoading(false);
    }
  }

  // Logout functionality
  async function handleLogout() {
    const { error } = await supabase.auth.signOut({
      scope: "local",
    });

    if (error) {
      console.error("Sign-out request failed.");
    }

    setSession(null);
    setCitizens([]);
    setSearch("");
    setPage("home");
  }

  // Search functionality
  const filteredCitizens = citizens.filter((citizen) =>
    `${citizen.name} ${citizen.id} ${citizen.district}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <main className="flex min-h-screen flex-col bg-slate-100 text-slate-900">

      {/* Navbar */}
      <nav className="flex flex-wrap items-center justify-between gap-4 bg-blue-950 px-8 py-5 text-white">

        <div>
          <h1 className="text-xl font-bold">
            Citizen Service Portal
          </h1>

          <p className="text-sm text-blue-200">
            Academic Demonstration Project
          </p>
        </div>

        <div className="flex items-center gap-5">

          <button onClick={() => setPage("home")}>
            Home
          </button>

          {session ? (
            <>
              <button onClick={() => setPage("dashboard")}>
                Dashboard
              </button>

              <button onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <button onClick={() => setPage("login")}>
              Login
            </button>
          )}

        </div>
      </nav>

      {/* Homepage */}
      {page === "home" && (
        <>
          <section className="bg-blue-900 px-8 py-24 text-center text-white">

            <h2 className="text-4xl font-bold md:text-5xl">
              Digital Citizen Services
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-blue-100">
              Access citizen services, view sample records
              and track application status.
            </p>

            <button
              onClick={() =>
                setPage(session ? "dashboard" : "login")
              }
              className="mt-8 rounded-lg bg-white px-7 py-3 font-semibold text-blue-900"
            >
              Access Portal
            </button>

          </section>

          <section className="mx-auto grid max-w-6xl gap-6 px-6 py-12 md:grid-cols-3">
            {[
              {
                title: "Citizen Records",
                desc: "View and search citizen information.",
              },
              {
                title: "Application Status",
                desc: "Check the status of citizen records.",
              },
              {
                title: "Security Monitoring",
                desc: "Planned integration with ZYNX.",
              },
            ].map((service) => (
              <div
                key={service.title}
                className="rounded-xl bg-white p-6 shadow-sm"
              >
                <h3 className="text-xl font-semibold text-blue-900">
                  {service.title}
                </h3>

                <p className="mt-3 text-slate-600">
                  {service.desc}
                </p>
              </div>
            ))}
          </section>
        </>
      )}

      {/* Real Login */}
      {(page === "login" ||
        (page === "dashboard" && !session)) && (
        <section className="flex flex-1 items-center justify-center px-5 py-16">

          <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-md">

            <h2 className="text-center text-2xl font-bold text-blue-950">
              Citizen Portal Login
            </h2>

            <p className="mt-2 text-center text-slate-500">
              Sign in to access your dashboard
            </p>

            <form
              onSubmit={handleLogin}
              className="mt-8 space-y-5"
            >

              <div>
                <label className="text-sm font-medium">
                  Email Address
                </label>

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address"
                  autoComplete="email"
                  required
                  className="mt-2 w-full rounded-lg border border-slate-300 p-3"
                />
              </div>

              <div>
                <label className="text-sm font-medium">
                  Password
                </label>

                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  required
                  className="mt-2 w-full rounded-lg border border-slate-300 p-3"
                />
              </div>

              {loginError && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full rounded-lg bg-blue-950 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
              >
                {loginLoading ? "Signing in..." : "Login"}
              </button>

            </form>
          </div>
        </section>
      )}

      {/* Protected Dashboard */}
      {page === "dashboard" && session && (
        <section className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">

          <h2 className="text-3xl font-bold">
            Citizen Dashboard
          </h2>

          <p className="mt-2 text-slate-500">
            Signed in as: {session.user.email}
          </p>

          <span className="mt-4 inline-block rounded-full bg-green-100 px-4 py-2 text-sm text-green-700">
            Authenticated Session
          </span>

          {/* Statistics */}
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              {
                title: "Total Citizens",
                value: citizens.length,
              },
              {
                title: "Verified",
                value: citizens.filter(
                  (c) => c.status === "Verified"
                ).length,
              },
              {
                title: "Pending",
                value: citizens.filter(
                  (c) => c.status === "Pending"
                ).length,
              },
            ].map((stat) => (
              <div
                key={stat.title}
                className="rounded-xl bg-white p-6 shadow-sm"
              >
                <p className="text-slate-500">
                  {stat.title}
                </p>

                <h3 className="mt-2 text-3xl font-bold text-blue-900">
                  {stat.value}
                </h3>
              </div>
            ))}
          </div>

          {/* Citizen Records */}
          <div className="mt-8 rounded-xl bg-white p-6 shadow-sm">

            <h3 className="text-xl font-semibold">
              Citizen Records
            </h3>

            <input
              type="search"
              value={search}
              maxLength={100}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, ID or district..."
              className="my-6 w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
            />

            {loading && (
              <p className="text-center text-slate-500">
                Loading records...
              </p>
            )}

            {error && (
              <p className="rounded-lg bg-red-50 p-4 text-red-600">
                {error}
              </p>
            )}

            {!loading && !error && (
              <div className="overflow-x-auto">

                <table className="w-full text-left">

                  <thead className="bg-blue-950 text-white">
                    <tr>
                      <th className="p-4">Citizen ID</th>
                      <th className="p-4">Name</th>
                      <th className="p-4">District</th>
                      <th className="p-4">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredCitizens.map((citizen) => (
                      <tr
                        key={citizen.id}
                        className="border-b hover:bg-slate-50"
                      >
                        <td className="p-4">{citizen.id}</td>
                        <td className="p-4">{citizen.name}</td>
                        <td className="p-4">{citizen.district}</td>

                        <td className="p-4">
                          <span
                            className={`rounded-full px-3 py-1 text-sm ${
                              citizen.status === "Verified"
                                ? "bg-green-100 text-green-700"
                                : "bg-yellow-100 text-yellow-700"
                            }`}
                          >
                            {citizen.status}
                          </span>
                        </td>
                      </tr>
                    ))}

                    {filteredCitizens.length === 0 && (
                      <tr>
                        <td
                          colSpan={4}
                          className="p-6 text-center text-slate-500"
                        >
                          No records found.
                        </td>
                      </tr>
                    )}
                  </tbody>

                </table>
              </div>
            )}

          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="mt-auto bg-blue-950 p-5 text-center text-sm text-white">
        Citizen Service Portal | ZYNX Thesis Demonstration
      </footer>

    </main>
  );
}