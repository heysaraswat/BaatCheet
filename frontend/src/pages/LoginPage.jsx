import { useState } from "react";
import { Link } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { login } from "../lib/api.js";
import BrandLogo from "../components/BrandLogo.jsx";

const LoginPage = () => {
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const queryClient = useQueryClient();
  const { mutate: loginMutation, isPending, error } = useMutation({
    mutationFn: login,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["authUser"] }),
  });

  const handleLogin = (event) => {
    event.preventDefault();
    loginMutation(loginData);
  };
  const errorMessage = error?.response?.data?.message || error?.message;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl overflow-hidden rounded-2xl border border-primary/25 bg-base-100 shadow-lg lg:flex">
        <section className="flex w-full flex-col p-6 sm:p-10 lg:w-1/2">
          <div className="mb-8"><BrandLogo /></div>
          {errorMessage && (
            <div className="alert alert-error mb-4 rounded-xl" role="alert">
              <span>{errorMessage}</span>
            </div>
          )}
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <h1 className="text-xl font-semibold">Welcome back</h1>
              <p className="text-sm opacity-70">Sign in to pick up your conversations.</p>
            </div>
            <label className="form-control w-full">
              <span className="label-text mb-2">Email</span>
              <input
                type="email"
                autoComplete="email"
                placeholder="hello@example.com"
                className="input input-bordered w-full rounded-xl"
                value={loginData.email}
                onChange={(event) => setLoginData({ ...loginData, email: event.target.value })}
                required
              />
            </label>
            <label className="form-control w-full">
              <span className="label-text mb-2">Password</span>
              <input
                type="password"
                autoComplete="current-password"
                placeholder="Your password"
                className="input input-bordered w-full rounded-xl"
                value={loginData.password}
                onChange={(event) => setLoginData({ ...loginData, password: event.target.value })}
                required
              />
            </label>
            <button type="submit" className="btn btn-primary w-full !text-white" disabled={isPending}>
              {isPending ? <span className="loading loading-spinner loading-xs" /> : "Sign in"}
            </button>
            <p className="text-center text-sm">
              Don&apos;t have an account?{" "}
              <Link to="/signup" className="link link-primary">Create one</Link>
            </p>
          </form>
        </section>
        <aside className="hidden items-center justify-center bg-primary/10 p-10 text-center lg:flex lg:w-1/2">
          <div className="max-w-md">
            <img src="/i.png" alt="" className="mx-auto aspect-square w-full max-w-sm object-contain" />
            <h2 className="mt-6 text-xl font-semibold">Good conversations start here</h2>
            <p className="mt-2 opacity-70">Find friends, message, and connect face to face.</p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default LoginPage;
