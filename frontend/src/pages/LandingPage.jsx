import { ArrowRight, MessageCircle, Search, Video } from "lucide-react";
import { Link } from "react-router";
import BrandLogo from "../components/BrandLogo.jsx";
import { DEFAULT_THEME } from "../lib/themes.js";

const features = [
  {
    icon: Search,
    title: "Discover people",
    description: "Explore onboarded members, find people you would like to know, and send a friend request.",
  },
  {
    icon: MessageCircle,
    title: "Keep the conversation going",
    description: "Chat directly with friends, share replies and reactions, and follow conversations in real time.",
  },
  {
    icon: Video,
    title: "Connect face to face",
    description: "Start a video call from your conversation when you are ready to talk face to face.",
  },
];

const steps = [
  {
    number: "01",
    title: "Create your account",
    description: "Sign up for BaatCheet and set up your profile.",
  },
  {
    number: "02",
    title: "Find your people",
    description: "Discover members and send friend requests to start connecting.",
  },
  {
    number: "03",
    title: "Chat and call",
    description: "Message your friends and join a video call from the chat.",
  },
];

const LandingPage = () => (
  <div data-theme={DEFAULT_THEME} className="min-h-screen overflow-hidden bg-base-100 text-base-content">
    <header className="border-b border-base-300/70">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8"
      >
        <BrandLogo iconClassName="size-5" textClassName="text-xl sm:text-2xl" />
        <div className="flex items-center gap-2 sm:gap-3">
          <Link to="/login" className="btn btn-ghost btn-sm sm:btn-md">Sign in</Link>
          <Link to="/signup" className="btn btn-primary btn-sm !text-white sm:btn-md">
            Get started
          </Link>
        </div>
      </nav>
    </header>

    <main>
      <section
        aria-labelledby="landing-title"
        className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:px-8 lg:py-20"
      >
        <div className="max-w-2xl">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-sm font-medium text-primary">
            A friendlier place to connect
          </p>
          <h1 id="landing-title" className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Meet people. Chat in real time. Stay connected.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-base-content/70 sm:text-lg">
            BaatCheet is a social chat app for discovering people, building friendships, and keeping conversations going with direct messages and video calls.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/signup" className="btn btn-primary gap-2 !text-white">
              Create your account <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <a href="#how-it-works" className="btn btn-outline">How BaatCheet works</a>
          </div>
          <p className="mt-4 text-sm text-base-content/60">
            Already a member? <Link to="/login" className="link link-primary font-medium">Sign in to BaatCheet</Link>
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-lg">
          <div aria-hidden="true" className="absolute -inset-4 rounded-[2.5rem] bg-primary/10 blur-2xl" />
          <div className="relative overflow-hidden rounded-3xl border border-base-300 bg-base-200 p-4 shadow-xl sm:p-6">
            <img
              src="/i.png"
              alt="Illustration of people connecting through a video call"
              width="2000"
              height="2000"
              fetchPriority="high"
              className="mx-auto aspect-square w-full rounded-2xl object-contain"
            />
            <div className="mt-4 rounded-2xl bg-base-100 p-4 shadow-sm sm:p-5">
              <p className="text-sm font-semibold">Good conversations start with a hello.</p>
              <p className="mt-1 text-sm text-base-content/65">Find friends, send a message, and take the conversation to video.</p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="features-title" className="bg-base-200/60 px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">Made for conversations</p>
            <h2 id="features-title" className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Everything you need to stay in touch
            </h2>
            <p className="mt-4 leading-7 text-base-content/70">
              BaatCheet brings people discovery, direct chat, and video calls together in one responsive web app.
            </p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {features.map(({ icon: Icon, title, description }) => (
              <article key={title} className="card border border-base-300 bg-base-100 shadow-sm">
                <div className="card-body">
                  <span className="mb-2 grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
                    <Icon aria-hidden="true" className="size-6" />
                  </span>
                  <h3 className="card-title text-lg">{title}</h3>
                  <p className="leading-6 text-base-content/70">{description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" aria-labelledby="steps-title" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">Get started</p>
          <h2 id="steps-title" className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            How to use BaatCheet
          </h2>
        </div>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map(({ number, title, description }) => (
            <li key={number} className="rounded-2xl border border-base-300 bg-base-100 p-6">
              <span className="text-sm font-bold tracking-widest text-primary">{number}</span>
              <h3 className="mt-3 text-lg font-semibold">{title}</h3>
              <p className="mt-2 leading-6 text-base-content/70">{description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="px-4 pb-14 sm:px-6 sm:pb-16 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-3xl bg-primary px-6 py-9 text-primary-content sm:px-10 sm:py-12 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Start a conversation with BaatCheet</h2>
            <p className="mt-2 max-w-2xl text-primary-content/80">Create your profile, find people to connect with, and keep in touch.</p>
          </div>
          <Link to="/signup" className="btn shrink-0 border-0 bg-base-100 text-primary hover:bg-base-200">
            Join BaatCheet <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>
    </main>

    <footer className="border-t border-base-300 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-sm text-base-content/65 sm:flex-row">
        <BrandLogo iconClassName="size-4" textClassName="text-lg" />
        <div className="text-center">
          <p>BaatCheet — discover people, chat, and connect.</p>
          <p className="mt-1 text-xs">© {new Date().getFullYear()} BaatCheet. All rights reserved.</p>
        </div>
        <div className="flex gap-4">
          <Link to="/login" className="link-hover">Sign in</Link>
          <Link to="/signup" className="link-hover">Create account</Link>
        </div>
      </div>
    </footer>
  </div>
);

export default LandingPage;
