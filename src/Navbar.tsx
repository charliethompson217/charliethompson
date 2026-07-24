const links = [
  { id: 'home', label: 'Home' },
  { id: 'projects', label: 'Projects' },
  { id: 'resume', label: 'Resume' },
  { id: 'contact', label: 'Contact' },
];

interface NavbarProps {
  activeSection: string;
}

export default function Navbar({ activeSection }: NavbarProps) {
  return (
    <nav className="navbar" aria-label="Main navigation">
      {links.map(({ id, label }) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={activeSection === id ? 'location' : undefined}
        >
          {label}
        </a>
      ))}
    </nav>
  );
}
