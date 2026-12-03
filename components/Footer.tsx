import Link from "next/link";
import { Github, Instagram, Mail } from "lucide-react";
import { academicYears, CURRENT_YEAR } from "@/src/data/years";
import { teamHref } from "@/src/lib/looks";

export default function Footer() {
  return (
    <footer className="border-t border-ink bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <h3 className="font-serif text-xl font-semibold text-ink mb-4">
              brown open silicon
            </h3>
            <p className="text-ink/70 text-sm">
              a student-run chip design club at brown university
            </p>
            <p className="text-ink/50 text-sm mt-2">
              sundays 4–5pm · erc 125
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-mono text-xs tracking-wider text-brown-red mb-4">quick links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/bloc" className="text-ink/70 hover:text-brown-red transition-colors">
                  bloc framework
                </Link>
              </li>
              <li>
                <Link href="/team" className="text-ink/70 hover:text-brown-red transition-colors">
                  our team
                </Link>
              </li>
              <li>
                <Link href="/projects" className="text-ink/70 hover:text-brown-red transition-colors">
                  projects
                </Link>
              </li>
              <li>
                <Link href="/projects" className="text-ink/70 hover:text-brown-red transition-colors">
                  join us
                </Link>
              </li>
            </ul>
          </div>

          {/* Archive */}
          <div>
            <h3 className="font-mono text-xs tracking-wider text-brown-red mb-4">archive</h3>
            <p className="text-ink/50 text-xs mb-3">browse the team by academic year</p>
            <ul className="space-y-2 text-sm">
              {academicYears.map((year) => (
                <li key={year.slug}>
                  <Link
                    href={teamHref(year.slug)}
                    className="text-ink/70 hover:text-brown-red transition-colors"
                  >
                    {year.label}
                    {year.slug === CURRENT_YEAR && (
                      <span className="ml-2 text-xs text-brown-red">current</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect */}
          <div>
            <h3 className="font-mono text-xs tracking-wider text-brown-red mb-4">connect</h3>
            <div className="flex space-x-4">
              <a
                href="mailto:wilson_vo@brown.edu"
                className="text-ink/70 hover:text-brown-red transition-colors"
                aria-label="email"
              >
                <Mail size={24} />
              </a>
              <a
                href="https://github.com/brown-open-silicon"
                className="text-ink/70 hover:text-brown-red transition-colors"
                aria-label="github"
              >
                <Github size={24} />
              </a>
              <a
                href="https://www.instagram.com/brownopensilicon/"
                className="text-ink/70 hover:text-brown-red transition-colors"
                aria-label="instagram"
              >
                <Instagram size={24} />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-ink/15 text-center text-ink/50 text-sm">
          <p className="mb-2 text-ink/70">supported by brown university school of engineering and cadence design systems</p>
          <p>&copy; {new Date().getFullYear()} brown open silicon</p>
        </div>
      </div>
    </footer>
  );
}
