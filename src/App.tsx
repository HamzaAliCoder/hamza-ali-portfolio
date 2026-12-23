import type { ReactNode } from "react";
import { COURSES, EDUCATION, EMAIL, JOBS, LINKS, SKILLS } from "./content";
import { Heading, StatusBar } from "./Chrome";
import { Editor } from "./Editor";
import { CodeField, Portrait } from "./Hero";
import { AgentsFigure, LeakageFigure } from "./Research";
import { Terminal } from "./Terminal";

const Ext = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {children}
  </a>
);

const SYSTEM = [
  ["React PWA", "TypeScript, Vite, maps"],
  ["Nginx", "HTTPS on AWS Lightsail"],
  ["Express API", "40+ modules, Socket.IO, Stripe"],
  ["MongoDB Atlas", "Accounts, requests, matches"],
];

const Entries = ({ items }: { items: typeof JOBS }) => (
  <ol className="entries">
    {items.map((e) => (
      <li key={e.role + e.org}>
        <p className="dates">{e.dates}</p>
        <div>
          <h3>{e.role}</h3>
          <p className="org">{e.org}</p>
          {e.points.length > 0 && (
            <ul>
              {e.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          )}
        </div>
      </li>
    ))}
  </ol>
);

export default function App() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="top">
        <a className="name" href="#main">
          Hamza Ali
        </a>
        <nav aria-label="Main">
          <a href="#work">Work</a>
          <a href="#research">Research</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="main">
        <div className="hero">
          <CodeField />
          <div className="hero-text">
            <h1>I build software, and research how to make AI reliable.</h1>
            <p className="lead">
              I’m Hamza Ali, a software engineer and AI researcher in Manchester. I have three years of commercial
              full-stack experience, an MSc with Distinction, and two first-author papers published by Springer in 2026.
            </p>
            <p className="actions">
              <a className="button" href={`mailto:${EMAIL}`}>
                Email me
              </a>
              <a className="button quiet" href="/Hamza_Ali_CV.pdf">
                Read my CV (PDF)
              </a>
            </p>
          </div>
          <Portrait />
          <Terminal />
        </div>

        <section id="work">
          <Heading>Work</Heading>

          <article className="wide">
            <div className="intro">
              <h3>Muslims Help Muslims</h3>
              <div>
                <p>
                  A UK community support platform that connects people who need help with volunteers, mosques and
                  charities. I founded it, built every part of it and look after it in production. It has more than 1,000
                  registered users.
                </p>
                <p>
                  Requests are matched on category, distance, urgency and availability, and each match explains why it was
                  suggested. The API covers more than 40 feature modules, including live chat, payments, moderation and
                  admin tools.
                </p>
                <p className="stack">TypeScript, React, Node.js, Express, MongoDB, Socket.IO, Stripe, AWS Lightsail</p>
                <p className="links">
                  <Ext href={LINKS.mhm}>Visit muslimshelpmuslims.co.uk</Ext>
                </p>
              </div>
            </div>
            <ol className="system" aria-label="How the platform is put together">
              {SYSTEM.map(([name, detail]) => (
                <li key={name}>
                  <strong>{name}</strong>
                  <span>{detail}</span>
                </li>
              ))}
            </ol>
            <img
              className="shot"
              src="/mhm.webp"
              width="1440"
              height="900"
              loading="lazy"
              alt="Home page of the Muslims Help Muslims website"
            />
          </article>

          <article className="verileak">
            <div>
              <h3>VeriLeak</h3>
              <p>
                An open-source Python tool that checks whether sensitive text is really gone from a file after redaction.
                It looks where viewers don’t: earlier PDF revisions, metadata, comments, tracked changes and JSON keys.
              </p>
              <p>
                Anything it could not inspect is reported, so a partly checked file is never called clean. It runs from
                the command line, in pytest, as a pre-commit hook and as a GitHub Action. It is an early alpha release.
              </p>
              <p className="stack">Python, Docker, GitHub Actions, SARIF, Apache-2.0</p>
              <p className="links">
                <Ext href={LINKS.verileak}>Documentation</Ext>
                <Ext href={LINKS.verileakCode}>Source code</Ext>
                <Ext href={LINKS.verileakPypi}>PyPI</Ext>
              </p>
            </div>
            <Editor />
          </article>

          <div className="minor">
            <article>
              <h3>AI operations for property lettings</h3>
              <p>
                In development. It sorts incoming enquiries, drafts replies and books viewings. A member of staff reviews
                each reply before it is sent.
              </p>
              <p className="stack">TypeScript, Fastify, PostgreSQL, React, Claude API</p>
            </article>
            <article>
              <h3>Video-sharing platform</h3>
              <p>
                A smaller public project with creator and viewer accounts, uploads, comments and ratings. The front end is
                built for Azure Static Web Apps.
              </p>
              <p className="stack">React, Express, MongoDB, JWT</p>
              <p className="links">
                <Ext href={LINKS.videoApi}>API code</Ext>
                <Ext href={LINKS.videoWeb}>Front-end code</Ext>
              </p>
            </article>
          </div>
        </section>

        <section id="research">
          <Heading>Research</Heading>
          <p className="section-lead">
            I work on multi-agent systems, trustworthy and explainable AI, and the engineering around them.
          </p>

          <article className="pair">
            <div>
              <h3 className="paper-title">
                A Conversational Multi-agent Architecture for Constraint-Aware Event Planning
              </h3>
              <p className="cite">
                Hamza Ali, Nasir Iqbal. Intelligent Computing, Lecture Notes in Networks and Systems, Springer, 2026, pp.
                262–280.
              </p>
              <p>
                Each LLM agent has one job, and a central orchestrator decides which one runs next. They all update the
                same conversation state, so nothing gets lost between steps.
              </p>
              <p>
                Slot extraction was over 91% accurate, and the system completed 30 full sessions with no state conflicts.
              </p>
              <p className="links">
                <Ext href={LINKS.agentsPaper}>Read on Springer</Ext>
              </p>
            </div>
            <AgentsFigure />
          </article>

          <article className="pair">
            <div>
              <h3 className="paper-title">
                REX-ASD: A Robust and Explainable Evaluation Protocol for Autism Spectrum Disorder Screening
              </h3>
              <p className="cite">
                Hamza Ali, Najm Us Sama, Muhammad Ibrahim. Intelligent Computing, Lecture Notes in Networks and Systems,
                Springer, 2026, pp. 429–448.
              </p>
              <p>
                Autism screening models can score almost perfectly on public data. We checked why, and found inputs that
                gave the answer away.
              </p>
              <p>
                The protocol also tests transfer to other datasets, noise, class imbalance and whether the explanations
                stay stable.
              </p>
              <p className="links">
                <Ext href={LINKS.rexPaper}>Read on Springer</Ext>
              </p>
            </div>
            <LeakageFigure />
          </article>
        </section>

        <section id="experience">
          <Heading>Experience</Heading>
          <Entries items={JOBS} />
        </section>

        <section id="education">
          <Heading>Education</Heading>
          <Entries items={EDUCATION} />
        </section>

        <section id="skills">
          <Heading>Skills</Heading>
          <dl className="skills window">
            {SKILLS.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <h3 className="courses-title">Online courses</h3>
          <ul className="courses">
            {COURSES.map(([title, by, url]) => (
              <li key={url}>
                <Ext href={url}>{title}</Ext>
                <span>{by}, 2025</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="contact" className="contact">
          <Heading>Contact</Heading>
          <p>
            I’m interested in software, AI and research engineering roles in the UK, and in funded PhD opportunities.
          </p>
          <p className="email">
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </p>
          <p className="links">
            <Ext href={LINKS.linkedin}>LinkedIn</Ext>
            <Ext href={LINKS.github}>GitHub</Ext>
            <Ext href={LINKS.scholar}>Google Scholar</Ext>
            <a href="/Hamza_Ali_CV.pdf">CV (PDF)</a>
          </p>
        </section>
      </main>
      <StatusBar />
    </>
  );
}
