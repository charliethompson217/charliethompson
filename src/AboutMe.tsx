export default function AboutMe() {
  return (
    <div className="AboutMe">
      <section className="about-panel">
        <div className="about-copy">
          <p className="eyebrow">About me</p>
          <h1>Hello, world.</h1>
          <p className="about-lede">
            I&apos;m a full-stack web developer. My name is Charlie Thompson, and I love coffee and coding.
          </p>
        </div>

        <figure className="about-photo">
          <img src="/assets/me.jpg" alt="Charlie Thompson" />
        </figure>

        <div className="about-details">
          <p>
            Find me on{' '}
            <a href="https://github.com/charliethompson217" target="_blank" rel="noreferrer">GitHub</a>, or{' '}
            <a href="https://www.linkedin.com/in/charles-thompson-36735b1ab/" target="_blank" rel="noreferrer">LinkedIn</a>.
          </p>
          <p>
            Email me at <a href="mailto:charlie@charliethompson.dev">charlie@charliethompson.dev</a>.
          </p>
          <p>
            Download my <a href="/assets/resume.pdf" download="Charlie_Thompson_Resume.pdf">resume</a> (63 KB).
          </p>
        </div>
      </section>
    </div>
  );
}
