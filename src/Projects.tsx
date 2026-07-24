interface ProjectLink {
  label: string;
  href: string;
}

interface Project {
  title: string;
  video: string;
  poster: string;
  description: string;
  links?: ProjectLink[];
}

const projects: Project[] = [
  {
    title: 'Sunday School Rank and File',
    video: '/assets/sundayschoolDemo.mp4',
    poster: '/assets/sundayschoolDemo-poster.webp',
    description: 'Using AWS, Python, and React, I developed a full-stack, serverless web application for my brother to manage his football pool. Users submit weekly picks through a form, while an admin can upload games, update team logos, and download a final CSV of everyone\'s choices.',
  },
  {
    title: 'Minesweeper',
    video: '/assets/MinesweeperDemo.mp4',
    poster: '/assets/MinesweeperDemo-poster.webp',
    description: 'A modern take on the classic Minesweeper game, recreated using Java Swing with a focus on the simple, familiar strategy of the original.',
    links: [{ label: 'View code', href: 'https://github.com/charliethompson217/mine-sweeper' }],
  },
  {
    title: 'Community Twitter',
    video: '/assets/VikeTweetDemo.mp4',
    poster: '/assets/VikeTweetDemo-poster.webp',
    description: 'A serverless web application for anonymously sharing text and images to a communal Twitter account.',
    links: [{ label: 'View code', href: 'https://github.com/charliethompson217/tweet-commune' }],
  },
  {
    title: 'Audio Visualizer',
    video: '/assets/VisualizerDemo.mp4',
    poster: '/assets/VisualizerDemo-poster.webp',
    description: 'A React application for playing and visualizing audio, converting audio to MIDI, and interacting with a customizable synthesizer and real-time visualizations.',
    links: [
      { label: 'View code', href: 'https://github.com/charliethompson217/AudioVisualizer' },
      { label: 'Visit website', href: 'https://audiovisualizer.org' },
    ],
  },
];

export default function Projects() {
  return (
    <div className="projects-layout">
      <div className="projects-heading">
        <p className="eyebrow">Projects</p>
        <h1>A few things I&apos;ve built.</h1>
      </div>

      <div className="Projects">
        {projects.map((project) => (
          <article className="project" key={project.title}>
            <h2>{project.title}</h2>
            <video controls preload="metadata" poster={project.poster}>
              <source src={project.video} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
            <p className="description">{project.description}</p>
            {project.links && project.links.length > 0 && (
              <div className="project-links">
                {project.links.map((link) => (
                  <a key={link.href} href={link.href} target="_blank" rel="noreferrer">{link.label}</a>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
