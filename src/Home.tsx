import AboutMe from './AboutMe';
import ContactMe from './ContactMe';
import Projects from './Projects';
import Resume from './Resume';

export default function Home() {
  return (
    <main className="one-page">
      <section id="home" className="page-section" aria-label="Home">
        <AboutMe />
      </section>
      <section id="projects" className="page-section page-section-projects" aria-label="Projects">
        <Projects />
      </section>
      <section id="resume" className="page-section" aria-label="Resume">
        <Resume />
      </section>
      <section id="contact" className="page-section page-section-contact" aria-label="Contact">
        <ContactMe />
      </section>
    </main>
  );
}
