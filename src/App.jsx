import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Glass, Input, SegmentedControl, TabBar, Toolbar } from "glisse";
import { EDUCATION, EXPERIENCE, PHRASES, PROFILE, SECTIONS, SKILLS, STATS } from "./data.js";
import {
  ArrowUpRightIcon,
  BriefcaseIcon,
  CapIcon,
  CheckIcon,
  CopyIcon,
  GitHubIcon,
  HomeIcon,
  LinkedInIcon,
  MailIcon,
  MapPinIcon,
  SendIcon,
  SKILL_ICONS,
  SparklesIcon,
  ThemeIcon,
  UserIcon,
} from "./icons.jsx";

const SPY_IDS = ["home", ...SECTIONS.map((s) => s.id)];

/* ------------------------------------------------------------------ */
/* Hooks                                                               */
/* ------------------------------------------------------------------ */

function useScrollSpy() {
  const [active, setActive] = useState("home");
  const lockUntil = useRef(0);

  useEffect(() => {
    const visible = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible.set(entry.target.id, entry.isIntersecting);
        if (Date.now() < lockUntil.current) return;
        // The last section crossing the reading line wins; near the end of
        // the page the contact section always does.
        const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        if (atEnd) return setActive("contact");
        const current = SPY_IDS.filter((id) => visible.get(id)).pop();
        if (current) setActive(current);
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 },
    );
    for (const id of SPY_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    const onEnd = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) setActive("contact");
    };
    window.addEventListener("scrollend", onEnd);
    return () => {
      observer.disconnect();
      window.removeEventListener("scrollend", onEnd);
    };
  }, []);

  const navigate = useCallback((id, { scroll = true } = {}) => {
    setActive(id);
    lockUntil.current = Date.now() + 900;
    if (!scroll) return;
    const target = id === "home" ? document.body : document.getElementById(id);
    if (id === "home") window.scrollTo({ top: 0, behavior: "smooth" });
    else target?.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", id === "home" ? "#" : `#${id}`);
  }, []);

  return [active, navigate];
}

function useTheme() {
  const toggle = useCallback(() => {
    const html = document.documentElement;
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    html.classList.add("theme-switching");
    html.setAttribute("data-theme", next);
    html.style.colorScheme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
    window.setTimeout(() => html.classList.remove("theme-switching"), 450);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const follow = (event) => {
      let saved = null;
      try {
        saved = localStorage.getItem("theme");
      } catch {}
      if (saved) return;
      const theme = event.matches ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", theme);
      document.documentElement.style.colorScheme = theme;
    };
    media.addEventListener("change", follow);
    return () => media.removeEventListener("change", follow);
  }, []);

  return toggle;
}

function useTyped(phrases) {
  const [text, setText] = useState(phrases[0]);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let phrase = 0;
    let chars = phrases[0].length;
    let deleting = true;
    let timer = window.setTimeout(function tick() {
      const current = phrases[phrase];
      chars += deleting ? -1 : 1;
      setText(current.slice(0, chars));
      let delay = deleting ? 38 : 85;
      if (!deleting && chars === current.length) {
        deleting = true;
        delay = 2200;
      } else if (deleting && chars === 0) {
        deleting = false;
        phrase = (phrase + 1) % phrases.length;
        delay = 350;
      }
      timer = window.setTimeout(tick, delay);
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [phrases]);
  return text;
}

function useReveal() {
  useEffect(() => {
    const items = document.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

/* ------------------------------------------------------------------ */
/* Chrome: backdrop, bars, toast                                       */
/* ------------------------------------------------------------------ */

// The wallpaper is a CSS background, so only the current theme's image is downloaded.
function Wallpaper() {
  return <div className="wallpaper" aria-hidden="true" />;
}

// A large content card. Plain CSS glass (blur, tint, lit rim): Glisse surfaces cost
// JavaScript for each one, which the big static cards don't need.
function Pane({ className = "", ...props }) {
  return <div className={`pane ${className}`} {...props} />;
}

const socialItems = [
  { label: "GitHub", icon: <GitHubIcon />, href: PROFILE.github, target: "_blank" },
  { label: "LinkedIn", icon: <LinkedInIcon />, href: PROFILE.linkedin, target: "_blank" },
];

function TopBar({ active, onNavigate, onToggleTheme }) {
  return (
    <header className="topbar">
      <Toolbar
        aria-label="Site"
        className="topbar-inner"
        items={[
          [{ label: PROFILE.name, href: "#top" }],
          "spacer",
          <div key="sections" className="topbar-sections">
            <SegmentedControl
              aria-label="Sections"
              items={SECTIONS.map(({ id, label }) => ({ value: id, label }))}
              value={SECTIONS.some((s) => s.id === active) ? active : null}
              onValueChange={(id) => onNavigate(id)}
            />
          </div>,
          "spacer",
          [{ label: "Toggle light and dark appearance", icon: <ThemeIcon />, onSelect: onToggleTheme }],
        ]}
      />
    </header>
  );
}

const TAB_FOR = { home: "home", about: "about", experience: "experience", education: "experience", skills: "skills", contact: "contact" };

function MobileTabBar({ active, onNavigate }) {
  return (
    <nav className="tabbar" aria-label="Sections">
      <TabBar
        items={[
          { value: "home", label: "Home", icon: <HomeIcon />, href: "#top" },
          { value: "about", label: "About", icon: <UserIcon />, href: "#about" },
          { value: "experience", label: "Work", icon: <BriefcaseIcon />, href: "#experience" },
          { value: "skills", label: "Skills", icon: <SparklesIcon />, href: "#skills" },
          { value: "contact", label: "Contact", icon: <MailIcon />, href: "#contact" },
        ]}
        value={TAB_FOR[active] ?? "home"}
        onValueChange={(id) => onNavigate(id, { scroll: false })}
      />
    </nav>
  );
}

function Toast({ toast }) {
  return (
    <div className={`toast${toast.show ? " is-shown" : ""}${toast.type ? ` toast-${toast.type}` : ""}`} role="status" aria-live="polite">
      <Glass className="toast-glass">
        <span className="toast-dot" aria-hidden="true" />
        {toast.message}
      </Glass>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sections                                                            */
/* ------------------------------------------------------------------ */

function SectionHeader({ eyebrow, title, lead }) {
  return (
    <div className="section-header" data-reveal="">
      <span className="eyebrow">{eyebrow}</span>
      <h2 className="section-title">{title}</h2>
      {lead ? <p className="section-lead">{lead}</p> : null}
    </div>
  );
}

function Hero({ onNavigate }) {
  const typed = useTyped(PHRASES);
  return (
    <section className="hero" id="home" aria-label="Introduction">
      <div className="hero-copy">
        <Glass className="status-pill">
          <span className="status-dot" aria-hidden="true" />
          Available for new projects
        </Glass>
        <p className="hero-hello">Hello, I'm</p>
        <h1 className="hero-name">
          {PROFILE.firstName} <span className="hero-name-accent">{PROFILE.lastName}</span>
        </h1>
        <p className="hero-role">
          {/* Every phrase sits invisibly in the same spot, so the line is always as tall as the
              longest one and typing never moves what's above or below it. CSS draws the phrase
              from data-text, so search engines don't read the copies as page text. */}
          {PHRASES.map((phrase) => (
            <span key={phrase} className="hero-role-sizer" data-text={phrase} aria-hidden="true">
              <span className="caret-gap" />
            </span>
          ))}
          <span className="hero-role-text">
            <span className="typed">{typed}</span>
            <span className="caret" aria-hidden="true" />
          </span>
        </p>
        <p className="hero-lead">
          {PROFILE.years} years of frontend engineering. {PROFILE.headline} From a gold trading platform to tools used by
          Hollywood studios.
        </p>
        <div className="hero-actions">
          <Button variant="filled" size="lg" icon={<SendIcon />} onClick={() => onNavigate("contact")}>
            Get in touch
          </Button>
          <Button size="lg" icon={<BriefcaseIcon />} onClick={() => onNavigate("experience")}>
            View experience
          </Button>
          <Toolbar aria-label="Social profiles" className="hero-social" items={[socialItems]} />
        </div>
      </div>

      <div className="hero-visual">
        <div className="portrait">
          <div className="portrait-glow" aria-hidden="true" />
          <img
            className="portrait-img"
            src={PROFILE.photo.src}
            width={PROFILE.photo.width}
            height={PROFILE.photo.height}
            alt="Portrait of Esmaeil Pahang"
            fetchPriority="high"
          />
          <Glass className="portrait-card" variant="regular">
            <span className="portrait-card-title">{PROFILE.role}</span>
            <span className="portrait-card-sub">React.js · Next.js · TypeScript</span>
          </Glass>
          <Glass className="portrait-lens" variant="clear">
            <strong>{PROFILE.years}</strong>
            <span>years</span>
          </Glass>
        </div>
      </div>
    </section>
  );
}

function Stats() {
  return (
    <section className="stats" aria-label="Highlights">
      {STATS.map((stat, index) => (
        <Pane key={stat.label} className="stat" data-reveal="" style={{ "--delay": `${index * 70}ms` }}>
          <span className="stat-value">{stat.value}</span>
          <span className="stat-label">{stat.label}</span>
        </Pane>
      ))}
    </section>
  );
}

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };
  return (
    <Button size="sm" icon={copied ? <CheckIcon /> : <CopyIcon />} aria-label={copied ? "Email copied" : "Copy email address"} onClick={copy} />
  );
}

function About() {
  return (
    <section className="section" id="about">
      <SectionHeader eyebrow="About me" title="Interfaces that feel effortless." />
      <Pane className="card about-card" data-reveal="">
        <div className="about-text">
          <p>
            I'm a <strong>Senior Frontend Engineer</strong> with <strong>{PROFILE.years} years of experience</strong> in
            frontend development and a Computer Engineering graduate from <strong>Sharif University of Technology</strong>.
            Throughout, I've mainly worked with Next.js and React.js and the technologies around them, building scalable and
            user-friendly web applications.
          </p>
          <p>
            I care about the details people feel but rarely notice — fast loads, smooth motion and interfaces that stay out of
            the way.
          </p>
        </div>
        <dl className="about-facts">
          <div className="fact">
            <dt>
              <UserIcon className="fact-icon" /> Also known as
            </dt>
            {/* The name as people also write it, so searches with those spellings find this page. */}
            <dd className="fact-names">
              <span lang="fa" dir="rtl" className="fact-persian">
                {PROFILE.persianName}
              </span>
              <span className="fact-spellings">
                {PROFILE.otherSpellings.join(", ")} {PROFILE.lastName} ·{" "}
                <a href={PROFILE.github} target="_blank" rel="me noopener noreferrer">
                  @{PROFILE.handle}
                </a>
              </span>
            </dd>
          </div>
          <div className="fact">
            <dt>
              <MailIcon className="fact-icon" /> Email
            </dt>
            <dd>
              <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
              <CopyEmail />
            </dd>
          </div>
          <div className="fact">
            <dt>
              <MapPinIcon className="fact-icon" /> Location
            </dt>
            <dd>{PROFILE.location}</dd>
          </div>
          <div className="fact">
            <dt>
              <span className="status-dot" aria-hidden="true" /> Status
            </dt>
            <dd>Available for work</dd>
          </div>
        </dl>
      </Pane>
    </section>
  );
}

function RichText({ text }) {
  if (typeof text === "string") return text;
  return text.map((part, index) =>
    typeof part === "string" ? (
      part
    ) : (
      <a key={index} href={part.url} target="_blank" rel="noopener noreferrer">
        {part.text}
      </a>
    ),
  );
}

function Experience() {
  return (
    <section className="section" id="experience">
      <SectionHeader eyebrow="Work experience" title="Where I've been building." />
      <ol className="timeline">
        {EXPERIENCE.map((job) => (
          <li key={job.company} className={`timeline-item${job.current ? " is-current" : ""}`}>
            <span className="timeline-dot" aria-hidden="true" />
            <Pane className="card job" data-reveal="">
              <div className="job-head">
                <div>
                  <h3 className="job-company">
                    <a href={job.url} target="_blank" rel="noopener noreferrer">
                      {job.company}
                      <ArrowUpRightIcon className="job-link-icon" />
                    </a>
                  </h3>
                  <p className="job-meta">
                    <MapPinIcon className="job-meta-icon" />
                    {job.location} · {job.total}
                  </p>
                </div>
                {job.current ? <span className="badge-current">Current</span> : null}
              </div>
              <ul className={`job-roles${job.roles.length > 1 ? " is-promoted" : ""}`}>
                {job.roles.map((role) => (
                  <li key={role.title} className="job-role">
                    <span className="job-role-title">{role.title}</span>
                    <span className="job-period">{role.period}</span>
                  </li>
                ))}
              </ul>
              <p className="job-summary">
                <RichText text={job.intro} />
              </p>
              <ul className="job-highlights">
                {job.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <ul className="chips" aria-label={`${job.company} stack`}>
                {job.stack.map((tech) => (
                  <li key={tech} className="chip">
                    {tech}
                  </li>
                ))}
              </ul>
            </Pane>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Education() {
  return (
    <section className="section section-tight" id="education">
      <SectionHeader eyebrow="Education" title="Where it started." />
      <Pane className="card edu" data-reveal="">
        <span className="edu-icon" aria-hidden="true">
          <CapIcon />
        </span>
        <div className="edu-body">
          <h3 className="edu-school">{EDUCATION.school}</h3>
          <p className="edu-degree">{EDUCATION.degree}</p>
        </div>
        <span className="job-period edu-period">{EDUCATION.period}</span>
      </Pane>
    </section>
  );
}

function Skills() {
  return (
    <section className="section" id="skills">
      <SectionHeader eyebrow="Skills" title="My toolkit." lead="Technologies and tools I work with every day." />
      <div className="skills-grid">
        {SKILLS.map((group, index) => {
          const IconFor = SKILL_ICONS[group.icon];
          return (
            <Pane
              key={group.key}
              className={`card skill skill-${group.key}`}
              data-reveal=""
              style={{ "--delay": `${index * 60}ms` }}
            >
              <div className="skill-head">
                <span className="skill-icon" aria-hidden="true">
                  <IconFor />
                </span>
                <h3 className="skill-title">{group.title}</h3>
              </div>
              <ul className="chips">
                {group.items.map((item) => (
                  <li key={item} className="chip chip-lg">
                    {item}
                  </li>
                ))}
              </ul>
            </Pane>
          );
        })}
      </div>
    </section>
  );
}

const validators = {
  name: (v) => (!v.trim() ? "Please enter your name." : v.trim().length < 2 ? "Name must be at least 2 characters." : ""),
  email: (v) =>
    !v.trim() ? "Please enter your email." : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "Please enter a valid email address." : "",
  message: (v) =>
    !v.trim() ? "Please enter a message." : v.trim().length < 10 ? "Message must be at least 10 characters." : "",
};

function Contact({ onToast }) {
  const [values, setValues] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  const set = (field) => (value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: validators[field](value) }));
  };
  const check = (field) => () => setErrors((prev) => ({ ...prev, [field]: validators[field](values[field]) }));

  const submit = async (event) => {
    event.preventDefault();
    const found = Object.fromEntries(Object.keys(validators).map((key) => [key, validators[key](values[key])]));
    setErrors(found);
    const firstBad = Object.keys(found).find((key) => found[key]);
    if (firstBad) {
      document.getElementById(`contact-${firstBad}`)?.focus();
      return;
    }
    setSending(true);
    try {
      const body = new FormData();
      body.append("name", values.name.trim());
      body.append("_replyto", values.email.trim());
      body.append("message", values.message.trim());
      const response = await fetch(PROFILE.formAction, { method: "POST", body, headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(String(response.status));
      setValues({ name: "", email: "", message: "" });
      setErrors({});
      onToast("Message sent — I'll get back to you soon.", "success");
    } catch {
      onToast("Something went wrong. Please try again.", "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="section" id="contact">
      <SectionHeader eyebrow="Contact" title="Let's work together." lead="Have a project in mind? I'd love to hear about it." />
      <div className="contact-grid">
        <Pane className="card contact-info" data-reveal="">
          <h3 className="contact-title">Say hello 👋</h3>
          <p className="contact-text">
            Whether you'd like to work together or just want to say hi, reach out through the form or any of the channels below.
          </p>
          <ul className="contact-list">
            <li>
              <span className="contact-icon" aria-hidden="true">
                <MailIcon />
              </span>
              <span>
                <span className="contact-label">Email</span>
                <a className="contact-value" href={`mailto:${PROFILE.email}`}>
                  {PROFILE.email}
                </a>
              </span>
            </li>
            <li>
              <span className="contact-icon" aria-hidden="true">
                <MapPinIcon />
              </span>
              <span>
                <span className="contact-label">Location</span>
                <span className="contact-value">{PROFILE.location}</span>
              </span>
            </li>
          </ul>
          <Toolbar aria-label="Social profiles" className="contact-social" items={[socialItems]} />
        </Pane>

        <Pane className="card contact-form-card" data-reveal="" style={{ "--delay": "80ms" }}>
          <form className="contact-form" action={PROFILE.formAction} method="POST" noValidate onSubmit={submit}>
            <div className="field">
              <label htmlFor="contact-name">Name</label>
              <Input
                id="contact-name"
                name="name"
                size="lg"
                style={{ maxWidth: "none" }}
                autoComplete="name"
                placeholder="Your name"
                value={values.name}
                onValueChange={set("name")}
                onBlur={check("name")}
                aria-invalid={errors.name ? true : undefined}
                aria-describedby="contact-name-error"
              />
              <p className="field-error" id="contact-name-error">
                {errors.name}
              </p>
            </div>
            <div className="field">
              <label htmlFor="contact-email">Email</label>
              <Input
                id="contact-email"
                name="_replyto"
                type="email"
                size="lg"
                style={{ maxWidth: "none" }}
                autoComplete="email"
                inputMode="email"
                placeholder="you@example.com"
                value={values.email}
                onValueChange={set("email")}
                onBlur={check("email")}
                aria-invalid={errors.email ? true : undefined}
                aria-describedby="contact-email-error"
              />
              <p className="field-error" id="contact-email-error">
                {errors.email}
              </p>
            </div>
            <div className="field">
              <label htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                name="message"
                className="textarea"
                rows={5}
                placeholder="Tell me about your project…"
                value={values.message}
                onChange={(e) => set("message")(e.target.value)}
                onBlur={check("message")}
                aria-invalid={errors.message ? true : undefined}
                aria-describedby="contact-message-error"
              />
              <p className="field-error" id="contact-message-error">
                {errors.message}
              </p>
            </div>
            <Button type="submit" variant="filled" size="lg" loading={sending} icon={<SendIcon />} className="contact-submit">
              {sending ? "Sending…" : "Send message"}
            </Button>
          </form>
        </Pane>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <Toolbar aria-label="Social profiles" className="footer-social" items={[socialItems]} />
      <p className="footer-name">{PROFILE.name}</p>
      <p className="footer-meta">
        {PROFILE.role} · {PROFILE.location}
      </p>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/* App                                                                 */
/* ------------------------------------------------------------------ */

export function App() {
  const [active, navigate] = useScrollSpy();
  const toggleTheme = useTheme();
  const [toast, setToast] = useState({ show: false, message: "", type: "" });
  const toastTimer = useRef(0);
  useReveal();

  const showToast = useCallback((message, type) => {
    window.clearTimeout(toastTimer.current);
    setToast({ show: true, message, type });
    toastTimer.current = window.setTimeout(() => setToast((t) => ({ ...t, show: false })), 4000);
  }, []);

  return (
    <>
      <a href="#content" className="skip-link">
        Skip to main content
      </a>
      <Wallpaper />
      <TopBar active={active} onNavigate={navigate} onToggleTheme={toggleTheme} />
      <main id="content" className="page">
        <Hero onNavigate={navigate} />
        <Stats />
        <About />
        <Experience />
        <Education />
        <Skills />
        <Contact onToast={showToast} />
      </main>
      <Footer />
      <MobileTabBar active={active} onNavigate={navigate} />
      <Toast toast={toast} />
    </>
  );
}
