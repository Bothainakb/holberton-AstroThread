import { useEffect } from "react";
import "./HomeInfo.css";

interface FaqItem {
  question: string;
  answer: string;
}

const TEAM_EMAIL = "bothainaalaadana@gmail.com";
const GITHUB_URL = "https://github.com/Bothainakb/holberton-AstroThread";
const GITHUB_LABEL = "Bothainakb/holberton-AstroThread";

function MailIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

function CodeIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m8 7-5 5 5 5" />
      <path d="m16 7 5 5-5 5" />
      <path d="m14 4-4 16" />
    </svg>
  );
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "What is AstroThread?",
    answer:
      "A research discovery platform for astronomy and physics. Search a topic, explore related topics and research papers, read short summaries, and keep track of what you learn.",
  },
  {
    question: "Do I need an account?",
    answer:
      "No. Anyone can search and open paper pages. Create a free account to use the AI Research Assistant and to save topics in My Thread.",
  },
  {
    question: "Where do the papers and images come from?",
    answer:
      "Papers come from open scholarly databases, and every result links to the original paper. Images come from NASA's public image library.",
  },
  {
    question: "How does the AI Research Assistant work?",
    answer:
      "Open any paper and use the assistant panel beside it. It can summarize the paper, explain the methodology, show the key findings and limitations, or answer your own questions. Answers can be wrong, so check them against the paper.",
  },
  {
    question: "What is My Thread?",
    answer:
      "Your personal learning space. Save topics, see where to start, follow a path from beginner to advanced, track the papers you've read and keep notes. Only you can see it.",
  },
  {
    question: "How do I log in? Is there a password?",
    answer:
      "There's no password. Enter your email and we send you a one-time code to log in.",
  },
  {
    question: "Is AstroThread free?",
    answer:
      "Yes. Search, paper pages and the Research Assistant are free. A Premium plan with higher assistant limits is planned for the future.",
  },
];

export function HomeInfo() {
  useEffect(() => {
    const id = window.location.hash.slice(1);

    if (id) {
      document.getElementById(id)?.scrollIntoView();
    }
  }, []);

  return (
    <div className="home-info">
      <section id="faq" className="home-info__section" aria-labelledby="faq-title">
        <div className="home-info__inner home-info__faq">
          <div>
            <h2 id="faq-title" className="home-info__title">
              Frequently asked questions
            </h2>
            <p className="home-info__text">
              Quick answers about using AstroThread. Can't find yours?{" "}
              <a className="home-info__link" href="#contact">
                Contact us
              </a>
              .
            </p>
          </div>

          <div className="home-info__faq-list">
            {FAQ_ITEMS.map((item) => (
              <details key={item.question} className="home-info__faq-item">
                <summary className="home-info__faq-question">
                  {item.question}
                </summary>
                <p className="home-info__faq-answer">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section
        id="contact"
        className="home-info__section home-info__section--contact"
        aria-labelledby="contact-title"
      >
        <div className="home-info__inner home-info__contact">
          <h2 id="contact-title" className="home-info__title">
            Contact Us
          </h2>
          <p className="home-info__contact-question">
            Have a question, suggestion, or feedback?
          </p>
          <p className="home-info__text">
            We would love to hear from you! Feel free to reach out to our team
            through our contact channels.
          </p>

          <ul className="home-info__channels" aria-label="Contact channels">
            <li className="home-info__channel">
              <span className="home-info__channel-icon">
                <MailIcon />
              </span>
              <span className="home-info__channel-body">
                <span className="home-info__channel-label">Email</span>
                <a
                  className="home-info__channel-value"
                  href={`mailto:${TEAM_EMAIL}`}
                >
                  {TEAM_EMAIL}
                </a>
              </span>
            </li>

            <li className="home-info__channel">
              <span className="home-info__channel-icon">
                <CodeIcon />
              </span>
              <span className="home-info__channel-body">
                <span className="home-info__channel-label">GitHub</span>
                <a
                  className="home-info__channel-value"
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noreferrer"
                >
                  {GITHUB_LABEL}
                </a>
              </span>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
