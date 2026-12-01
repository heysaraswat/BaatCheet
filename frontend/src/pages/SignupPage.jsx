import { useState } from "react";
import { Link } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { signup } from "../lib/api.js";
import BrandLogo from "../components/BrandLogo.jsx";

const SignupPage = () => {
  const [signupData, setSignupData] = useState({
    fullName: "",
    email: "",
    password: "",
  });
  const queryClient = useQueryClient();

  const { mutate: signupMutation, isPending, error } = useMutation({
    mutationFn: signup,

    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["authUser"] })
  })

  const handleSignup = (e) => {
    e.preventDefault();
    signupMutation(signupData);
  };
  const errorMessage = error?.response?.data?.message || error?.message;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 md:p-8">
      <div className="border border-primary/25 flex flex-col lg:flex-row w-full max-w-5xl mx-auto bg-base-100 rounded-2xl shadow-lg overflow-hidden">

        {/* Left side */}
        <div className="w-full lg:w-1/2 p-4 sm:p-8 flex flex-col">
          {/* Logo */}
          <div className="mb-4"><BrandLogo /></div>

          {/* Error Message */}
          {errorMessage && (
            <div className="alert alert-error mb-4 rounded-xl" role="alert">
              <span>{errorMessage}</span>
            </div>
          )}
          <div className="w-full">
            <form onSubmit={handleSignup}>
              <div className="space-y-4">
                <div>
                  <h2 className="text-xl font-semibold">Create an Account</h2>
                  <p className="text-sm opacity-70">
                    Create your account and start a conversation.
                  </p>
                </div>
                <div className="space-y-3">
                  {/* Full Name Input */}
                  <div className="form-control w-full">
                    <label className="label">
                      <span className="label-text">Full Name</span>
                    </label>
                    <input
                      type="text" placeholder="John Doe" className="input input-bordered w-full rounded-xl"
                      value={signupData.fullName}
                      onChange={(e) => setSignupData({ ...signupData, fullName: e.target.value })}
                      required
                    />
                  </div>
                  {/* Email Input */}
                  <div className="form-control w-full">
                    <label className="label">
                      <span className="label-text">Email</span>
                    </label>
                    <input
                      type="email"
                      autoComplete="email"
                      placeholder="john@example.com"
                      className="input input-bordered w-full rounded-xl"
                      value={signupData.email}
                      onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                      required
                    />
                  </div>
                  {/* Password Input */}
                  <div className="form-control w-full">
                    <label className="label">
                      <span className="label-text">Password</span>
                    </label>
                    <input
                      type="password" autoComplete="new-password" minLength={6} placeholder="At least 6 characters"
                      className="input input-bordered w-full rounded-xl"
                      value={signupData.password}
                      onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
                      required
                    />
                    <p className="text-xs opacity-70 mt-1">
                      Password must be at least 6 characters long
                    </p>
                  </div>
                  {/*Terms and Conditions */}
                  <div className="form-control">
                    <label className="label cursor-pointer justify-start gap-2">
                      <input type="checkbox" className="checkbox checkbox-sm checkbox-success rounded-md" required />
                      <span className="text-xs leading-tight">
                        I agree to the {" "}
                        <span className="text-primary hover:underline">terms of service</span> and {" "}
                        <span className="text-primary hover:underline">privacy policy</span>
                      </span>
                    </label>
                  </div>
                </div>
                <button className="btn btn-primary w-full !text-white" type="submit">
                  {isPending ? "Creating account..." : "Create Account"}
                </button>

                <div className="text-center mt-4">
                  <p className="text-sm">
                    Already have an account? {" "}
                    <Link to="/login" className="text-primary hover:underline">
                      Sign in
                    </Link>
                  </p>
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* Right side */}
        <div className="hidden lg:flex w-full lg:w-1/2 bg-primary/10 items-center justify-center">
          <div className="max-w-md p-8">
            {/*Illustration*/}
            <div className="relative aspect-square max-w-sm mx-auto">
              <img src="/i.png" alt="" className="w-full h-full object-contain" />
            </div>

            <div className="text-center space-y-3 mt-6">
              <h2 className="text-xl font-semibold">Connect with friends anywhere</h2>
              <p className="opacity-70">
                Send a message or start a face-to-face conversation.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SignupPage