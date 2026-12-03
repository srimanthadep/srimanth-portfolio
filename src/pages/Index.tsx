import { useEffect, useState } from "react";
import { ArrowDown, ArrowUpRight, AudioLines, Braces, ChartNoAxesCombined, ChevronDown, Clapperboard, Github, GraduationCap, Layers3, Linkedin, Mail, Menu, School, X } from "lucide-react";
import { usePortfolioData } from "@/hooks/usePortfolioData";
import "./portfolio.css";

const github = "https://github.com/srimanthadep";
const linkedin = "https://www.linkedin.com/in/srimanthadep";
const email = "mail@srimanth.me";
const nav = [["projects", "Work"], ["experience", "Experience"], ["skills", "Toolbox"], ["contact", "Contact"]];
const filters = ["All work", "Applied AI", "Production apps"] as const;
type Filter = typeof filters[number];

const projects = [
  { title: "Text-to-video pipeline", type: "Applied AI", label: "PUBLIC PROTOTYPE", icon: Clapperboard, theme: "heat", text: "Turns a shot description into a playable clip with structured generation metadata.", detail: "I owned the text-to-video module: validated shot settings, separated mock and cloud generation, and checked the output container before handing it downstream.", stack: ["Wan 2.2", "Python", "FFprobe"], source: github + "/ai-video-t2v-poc" },
  { title: "Character Identity Studio", type: "Applied AI", label: "PUBLIC PROTOTYPE", icon: AudioLines, theme: "violet", text: "Keeps reference assets and character versions consistent across generated scenes.", detail: "A persistent character registry pins the assets used for each generation. A clearly labeled simulation mode makes it possible to try the workflow without running paid inference.", stack: ["FastAPI", "Next.js", "Wan 2.2"], source: github + "/Identity-Pipeline" },
  { title: "SmartCare", type: "Production apps", label: "LIVE IN 5+ CLINICS", icon: Layers3, theme: "mint", text: "A dental practice platform for patient records, appointments, charting, and billing.", detail: "I built FDI dental charting, partial payments, role-based access, and queued WhatsApp communication as part of a single clinic workflow.", stack: ["TypeScript", "PostgreSQL", "WhatsApp"] },
  { title: "SmartSchool", type: "Production apps", label: "LIVE IN 4+ SCHOOLS", icon: School, theme: "gold", text: "A management system for student records, fees, staff payroll, and attendance.", detail: "I built the core school administration workflows and automated backup rotation so administrators have a recent recovery copy.", stack: ["React", "Node.js", "MongoDB"] },
  { title: "DashboardAI", type: "Applied AI", label: "PUBLIC REPOSITORY", icon: ChartNoAxesCombined, theme: "blue", text: "Ask questions about an uploaded CSV and explore the results in interactive charts.", detail: "The app connects Gemini to a CSV-based analysis workflow with customizable charts and export options.", stack: ["Gemini", "React", "Recharts"], source: github + "/dashbordAi" },
] as const;

const experience = [
  { role: "AI Developer", dates: "NOV 2025 / PRESENT", body: "Built a diffusion and lip-sync video pipeline, an agentic RAG copilot for an enterprise learning platform, and GPU inference services with dynamic LoRA routing and INT8 quantization.", tags: ["Diffusion", "Agentic RAG", "GPU inference"] },
  { role: "AI Developer Intern", dates: "MAY 2025 / NOV 2025", body: "Built multi-agent document extraction with structured JSON output, developed hybrid retrieval with reranking, and fine-tuned open models using QLoRA.", tags: ["Document AI", "Reranking", "Fine-tuning"] },
];
const groups = [
  ["Retrieval & agents", "RAG · LangGraph · LangChain · Reranking"],
  ["Models & media", "PyTorch · Hugging Face · PEFT · Diffusion"],
  ["Inference & APIs", "Python · FastAPI · vLLM · Docker"],
  ["Data & products", "SQL · PostgreSQL · MongoDB · TypeScript"],
];

const Index = () => {
  const [filter, setFilter] = useState<Filter>("All work");
  const [menu, setMenu] = useState(false);
  const { data } = usePortfolioData();
  const resume = data?.settings?.resume_url;
  const resumeHref = resume && (/^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//i.test(resume) || /^\/[\w.-]+\.pdf$/i.test(resume))
    ? resume : `mailto:${email}?subject=R%C3%A9sum%C3%A9%20request`;
  const hasResume = !resumeHref.startsWith("mailto:");
  useEffect(() => {
    if (!menu) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false);
        document.getElementById("menu-toggle")?.focus();
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [menu]);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({target, isIntersecting}) => {
        if (isIntersecting) {
          target.classList.add("entered");
          observer.unobserve(target);
        }
      });
    }, {threshold: 0.12});
    document.querySelectorAll("#main-content [data-enter]").forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  const selected = filter === "All work" ? projects : projects.filter((p) => p.type === filter);

  return (
    <div className="pf" id="hero">
      <header className="pf-header">
        <div className="pf-wrap pf-nav-row">
          <a className="pf-brand" href="#hero" aria-label="Srimanth Adep, home"><span>SA<span className="pf-brand-period">.</span></span> Srimanth Adep</a>
          <button className="pf-menu" type="button" id="menu-toggle" aria-controls="primary-navigation" aria-expanded={menu} aria-label={menu ? "Close navigation" : "Open navigation"} onClick={() => setMenu(!menu)}>{menu ? <X size={21}/> : <Menu size={21}/>}</button>
          <nav id="primary-navigation" aria-label="Main navigation" className={menu ? "pf-nav open" : "pf-nav"}>
            {nav.map(([id, label]) => <a href={`#${id}`} key={id} onClick={() => setMenu(false)}>{label}</a>)}
          </nav>
          <a className="pf-nav-git" href={github} aria-label="GitHub profile"><Github size={17}/> GitHub</a>
        </div>
      </header>
      <main id="main-content" tabIndex={-1}>
        <section className="pf-wrap pf-hero" id="about" aria-labelledby="hero-title">
          <div className="pf-intro">
            <div className="pf-kicker"><i/> AI ENGINEER <b>/</b> HYDERABAD, INDIA</div>
            <h1 id="hero-title">I build AI systems<br className="pf-break"/> <em>that ship.</em></h1>
            <p>From retrieval and fine-tuning to generative video and GPU serving. I turn models into products people can use.</p>
            <div className="pf-actions">
              <a className="pf-btn solid" href="#projects">Explore my work<ArrowDown size={17}/></a>
              <a className="pf-btn" href={resumeHref}>{hasResume ? "View résumé" : "Request résumé"}<ArrowUpRight size={16}/></a>
            </div>
          </div>
          <figure className="pf-console" aria-label="Illustration: AI pipeline from input through retrieval and generation to deployment">
            <figcaption><span><i/> SYSTEM PIPELINE</span><span>FIG / 01</span></figcaption>
            <div className="pf-console-body" aria-hidden="true">
              <div className="pf-orbit outer"/><div className="pf-orbit inner"/>
              <div className="pf-beam horizontal"/><div className="pf-beam vertical"/>
              <div className="pf-core"><Braces size={36} strokeWidth={1.5}/></div>
              <div className="pf-node top"><span/> RETRIEVE</div>
              <div className="pf-node right"><span/> GENERATE</div>
              <div className="pf-node bottom"><span/> DEPLOY</div>
              <div className="pf-node left"><span/> INPUT</div>
            </div>
            <div className="pf-console-foot"><span>DATA <b>→</b> MODELS <b>→</b> PRODUCTS</span><span>✦</span></div>
          </figure>
        </section>
        <div className="pf-wrap">
          <div className="pf-strip" aria-label="Selected highlights">
            <div><strong>5+</strong><span>clinics using SmartCare</span></div>
            <div><strong>4+</strong><span>schools using SmartSchool</span></div>
            <div><strong>2026</strong><span>B.Tech · Data Science</span></div>
          </div>
        </div>

        <section id="projects" className="pf-wrap pf-section" aria-labelledby="work-title">
          <div className="pf-heading" data-enter><p className="pf-kicker"><i/> PROJECTS</p><h2 id="work-title">Selected work<span>.</span></h2><p>Production software and public AI prototypes.</p></div>
          <div className="pf-filters" role="group" aria-label="Filter projects">
            {filters.map((item) => <button type="button" key={item} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}
          </div>
          <p className="sr-only" role="status">{selected.length} projects shown</p>
          <div className="pf-projects">
            {selected.map((p) => (
              <article key={p.title} className={`pf-card ${p.theme}`}>
                <div className="pf-card-visual" aria-hidden="true"><div className="pf-card-icon"><p.icon size={34} strokeWidth={1.5}/></div><div className="pf-card-glyph">+</div></div>
                <div className="pf-card-body">
                  <span className="pf-project-label">{p.label}</span>
                  <h3>{p.title}</h3><p>{p.text}</p>
                  <ul className="pf-chips" aria-label="Technologies">{p.stack.map((tag) => <li key={tag}>{tag}</li>)}</ul>
                  <details><summary>Project notes <ChevronDown size={16}/></summary><p>{p.detail}</p></details>
                  <div className="pf-card-links">
                    {"source" in p && <a href={p.source}><Github size={16}/> Source code <span className="sr-only">for {p.title}</span></a>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="experience" className="pf-wrap pf-section pf-split" aria-labelledby="experience-title">
          <div className="pf-heading" data-enter><p className="pf-kicker"><i/> CAREER</p><h2 id="experience-title">Experience<span>.</span></h2><p>Synycs Enterprises · Applied AI</p></div>
          <div className="pf-history" data-enter>
            {experience.map((item) => <article key={item.role}><div className="pf-date">{item.dates}</div><h3>{item.role}</h3><p>{item.body}</p><ul className="pf-chips">{item.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul></article>)}
            <article id="education"><div className="pf-date"><GraduationCap size={16}/> APR 2026</div><h3>B.Tech, CSE (Data Science)</h3><p>Anurag University, Hyderabad</p></article>
          </div>
        </section>

        <section id="skills" className="pf-wrap pf-section" aria-labelledby="skills-title">
          <div className="pf-heading" data-enter><p className="pf-kicker"><i/> TECH STACK</p><h2 id="skills-title">Toolbox<span>.</span></h2></div>
          <dl className="pf-toolbox">{groups.map(([title, list]) => <div key={title} data-enter><dt>{title}</dt><dd>{list}</dd></div>)}</dl>
        </section>

        <section id="contact" className="pf-wrap pf-section pf-contact" aria-labelledby="contact-title">
          <div className="pf-contact-panel">
            <div className="pf-heading" data-enter>
              <p className="pf-kicker"><i/> CONTACT</p><h2 id="contact-title">Let’s talk<span>.</span></h2>
              <p>Reach out about AI engineering roles, product work, or a project you’d like to build together.</p>
              <a className="pf-contact-email" href={`mailto:${email}`}><Mail size={18}/> {email}</a>
              <div className="pf-social"><a href={linkedin}><Linkedin size={17}/> LinkedIn</a><a href={github}><Github size={17}/> GitHub</a><a href="https://calendly.com/srimanthadep/30min">Schedule a call <ArrowUpRight size={15}/></a></div>
            </div>
            <form action="https://formspree.io/f/xpwlawer" method="POST" className="pf-form">
              <label>Name<input name="name" autoComplete="name" required maxLength={120}/></label>
              <label>Email<input type="email" name="email" autoComplete="email" required maxLength={254}/></label>
              <label>Message<textarea name="message" rows={3} required maxLength={4000}/></label>
              <button className="pf-btn solid" type="submit">Send message<ArrowUpRight size={16}/></button>
            </form>
          </div>
        </section>
      </main>
      <footer className="pf-wrap pf-footer"><span>© {new Date().getFullYear()} Srimanth Adep</span><a href="#hero">Back to top <ArrowUpRight size={14}/></a></footer>
    </div>
  );
};

export default Index;
