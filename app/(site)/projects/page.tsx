"use client";

import { useState } from "react";
import Image from "next/image";
import { Cpu, Brain, Zap, Trophy, Boxes, Sparkles, Calendar, Users, Target, Mail, User, MessageSquare } from "lucide-react";
import { submitInterestForm } from "@/src/lib/firebase";
import { academicYears } from "@/src/data/years";
import { teamHref } from "@/src/lib/looks";

// Image loading wrapper component
const ImageWithLoader = ({ src, alt, className = "" }: { src: string, alt: string, className?: string }) => {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <div className="relative w-full h-full">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-paper/60">
          <div className="relative">
            <div className="w-12 h-12 border-4 border-ink/15 border-t-brown-red rounded-full animate-spin" />
          </div>
        </div>
      )}
      <Image
        src={src}
        alt={alt}
        fill
        className={className}
        onLoad={() => setIsLoading(false)}
      />
    </div>
  );
};

type Project = {
  title: string;
  category: string;
  description: string;
  image?: string;
  tech: string[];
  status: string;
  highlights: string[];
  link?: string;
  lead?: string;
};

const ORG = "https://github.com/brown-open-silicon";

// from the nov 8 and nov 14, 2026 general meeting slides and the org repos
const currentProjects: Project[] = [
  {
    title: "ternary ai accelerator",
    category: "flagship · 3 years",
    description: "a neural-network chip whose weights are only -1, 0 or +1, so it adds instead of multiplying, built to survive radiation bit flips",
    tech: ["systemverilog", "cocotb", "sky130", "librelane", "risc-v"],
    status: "active",
    lead: "bruno + sam (integration)",
    highlights: [
      "16×16 array, accumulator and bus: rtl done, all tests pass",
      "96.7% on mnist, rtl matches python bit-for-bit",
      "placed and routed on sky130: 1.79 × 1.81 mm"
    ],
    link: `${ORG}/8-bit-quant`
  },
  {
    title: "pvt sensor",
    category: "on-chip monitor · 1 year",
    description: "ring oscillators and a temperature sensor that track process, voltage and temperature so the chip can tune its own power",
    tech: ["analog", "xschem", "ngspice", "sky130"],
    status: "active",
    lead: "emily + luc",
    highlights: [
      "ring oscillator simulated",
      "frequency vs supply, temperature and corner",
      "next: ptat temperature sensor"
    ]
  },
  {
    title: "custom sram",
    category: "memory · 1 year",
    description: "1 kb of on-chip memory (256 × 32), measured on the monitor chip, then reused inside the accelerator",
    tech: ["6t bitcell", "openram", "cocotb", "sky130"],
    status: "active",
    lead: "zeke",
    highlights: [
      "spec and behavioral model done",
      "8 cocotb tests passing",
      "next: sense amp, decoder and a small array"
    ],
    link: `${ORG}/bos-sram-sky130`
  },
  {
    title: "software and model",
    category: "accelerator software",
    description: "quantize a reference model and build the golden simulator the hardware teams test against",
    tech: ["python", "quantization", "c firmware"],
    status: "active",
    lead: "sam",
    highlights: [
      "ternary matches int8 accuracy (96.7% vs 96.6%)",
      "accuracy holds at 1% bit flips (96.4%)",
      "next: a larger reference model"
    ]
  }
];

const startHere = [
  { step: "01", label: "set up the tools", href: `${ORG}/8-bit-quant/blob/main/docs/setup.md` },
  { step: "02", label: "first task: run make sim", href: `${ORG}/8-bit-quant/issues/1` },
  { step: "03", label: "pick an issue and contribute", href: `${ORG}/8-bit-quant/blob/main/CONTRIBUTING.md` },
];

const pastProjects: Project[] = [
  {
    title: "hungry chippos: 8-bit sar adc",
    category: "ieee sscs chipathon 2026",
    description: "six of us designed an 8-bit sar adc in gf180mcu, end to end, with open-source tools",
    image: "/images/hungry_chippos_sar_adc.png",
    tech: ["gf180mcu", "xschem", "ngspice", "klayout", "magic"],
    status: "tapeout-ready",
    highlights: [
      "833 ks/s, 7.2 enob (simulated)",
      "strongarm comparator, 8-bit cap-dac, sar logic",
      "drc clean, lvs 862/862 netlists match"
    ],
    link: "https://github.com/brubru6707/hungry-chippos-chipathon-2026"
  }
];

const ProjectCard = ({ project }: { project: Project }) => (
  <div className="border border-ink/15 rounded-xl overflow-hidden hover:border-brown-red/50 transition-all bg-gradient-to-br from-white to-transparent group">
    {project.image && (
      <div className="relative w-full h-48 bg-paper/60">
        <ImageWithLoader
          src={project.image}
          alt={project.title}
          className="object-contain p-4"
        />
      </div>
    )}

    <div className="p-6">
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-xl font-bold text-ink group-hover:text-brown-red transition-colors">
            {project.title}
          </h4>
          <span className="px-2 py-0.5 bg-green-500/20 text-green-700 border border-green-500/30 rounded text-xs font-semibold">
            {project.status}
          </span>
        </div>
        <span className="px-2 py-0.5 bg-white border border-ink/15 rounded text-ink/70 text-xs font-semibold">
          {project.category}
        </span>
        {project.lead && (
          <span className="ml-2 text-xs text-ink/60">lead: {project.lead}</span>
        )}
      </div>

      <p className="text-ink/70 mb-4 text-sm">
        {project.description}
      </p>

      <div className="space-y-2 mb-4">
        {project.highlights.map((highlight, idx) => (
          <div key={idx} className="flex items-center space-x-2 text-sm">
            <div className="w-1.5 h-1.5 rounded-full bg-brown-red flex-shrink-0" />
            <span className="text-ink/80">{highlight}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 pt-4 border-t border-ink/15">
        {project.tech.map((tech, idx) => (
          <span
            key={idx}
            className="px-2 py-1 bg-paper/60 border border-ink/15 rounded text-ink/60 text-xs"
          >
            {tech}
          </span>
        ))}
      </div>

      {project.link && (
        <a
          href={project.link}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block mt-4 text-brown-red hover:text-brown-red/80 text-sm font-semibold transition-colors"
        >
          view on github →
        </a>
      )}
    </div>
  </div>
);

const entryLevelProjects = [
  {
    title: "risc-v soc",
    category: "digital design",
    description: "an ibex demo soc with the essential peripherals",
    image: "/images/RISC-V_SoC.png",
    tech: ["risc-v", "verilog", "digital design"],
    status: "active",
    highlights: [
      "ram and gpio integration",
      "uart and spi interfaces",
      "debug module with jtag support"
    ]
  },
  {
    title: "systolic array",
    category: "digital design",
    description: "edge transformer accelerators with hardware/software co-design",
    image: "/images/systolic_array.png",
    tech: ["hardware acceleration", "co-design", "ml"],
    status: "active",
    highlights: [
      "embedding vector processing",
      "multi-layer architecture",
      "attention head optimization"
    ]
  },
  {
    title: "design space exploration",
    category: "digital design",
    description: "mapping the transformer design space with ppa analysis",
    image: "/images/design_space_exploration.png",
    tech: ["ppa analysis", "optimization", "architecture"],
    status: "active",
    highlights: [
      "power-performance-area analysis",
      "hardware-efficient design mapping",
      "energy vs token delay balance"
    ]
  },
  {
    title: "pll (phase-locked loop)",
    category: "custom design",
    description: "multiplies a 240 mhz input up to 2.4 ghz",
    image: "/images/PLL(Phased-locked_Loop).png",
    tech: ["analog design", "rf", "clock generation"],
    status: "active",
    highlights: [
      "dac and pfd components",
      "vco & output buffer",
      "10x frequency multiplication"
    ]
  }
];

const advancedProjects = [
  {
    title: "5ghz trx",
    category: "rf design",
    description: "rf transceiver with a stacked class-e power amplifier and a dual-issue risc-v core",
    image: "/images/5GHz_TRX.png",
    tech: ["rf design", "power amplifier", "risc-v"],
    status: "active",
    highlights: [
      "stacked class-e pa architecture",
      "5ghz operating frequency",
      "dual-issue risc-v integration"
    ]
  }
];


const competitions = [
  {
    name: "ieee code-a-chip travel grants",
    years: "2021-2025",
    description: "competitive travel grants for chip design projects",
    status: "ongoing"
  },
  {
    name: "chipathons",
    years: "2021-2025",
    description: "intensive chip design competitions and hackathons",
    status: "ongoing"
  },
  {
    name: "blocks & bots chipathon",
    years: "2025",
    description: "specialized chipathon focusing on robotics and chip integration",
    status: "upcoming",
    highlight: true
  }
];

const benefits = [
  {
    icon: Calendar,
    title: "weekly meetings",
    description: "regular sessions covering chip design topics, project updates, and skill development"
  },
  {
    icon: Users,
    title: "mentoring",
    description: "get guidance from experienced members and faculty advisors"
  },
  {
    icon: Target,
    title: "team projects",
    description: "collaborate on real chip design projects from concept to tapeout"
  }
];

const upcomingGoals = [
  {
    title: "ieee code-a-chip 2026",
    description: "form and train a competitive team for the prestigious chip design competition",
    status: "recruiting"
  },
  {
    title: "sscs distinguished speakers",
    description: "host industry leaders and researchers for talks and workshops",
    status: "planning"
  },
  {
    title: "bos hackathon",
    description: "organize a chip design hackathon for students across the university",
    status: "upcoming"
  }
];

export default function ProjectsPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    year: "",
    interests: "",
    message: ""
  });

  const [showModal, setShowModal] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Process interests: split by comma and trim
    const interestsArray = formData.interests
      ? formData.interests.split(',').map(i => i.trim()).filter(i => i)
      : [];
    
    // Map year to full description
    const yearMapping: Record<string, string> = {
      freshman: "1st year undergraduate",
      sophomore: "2nd year undergraduate", 
      junior: "3rd year undergraduate",
      senior: "4th year undergraduate",
      graduate: "graduate student"
    };
    
    const submissionData = {
      name: formData.name,
      email: formData.email,
      year: yearMapping[formData.year] || formData.year,
      interests: interestsArray,
      message: formData.message,
      source: "projects_page_form"
    };
    
    try {
      const result = await submitInterestForm(submissionData);
      if (result.success) {
        setShowModal(true);
        // Reset form
        setFormData({
          name: "",
          email: "",
          year: "",
          interests: "",
          message: ""
        });
      } else {
        alert("something went wrong, please try again");
        console.error("Submission error:", result.error);
      }
    } catch (error) {
      alert("something went wrong, please try again");
      console.error("Submission error:", error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="pt-16 min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 grid-bg border-b border-ink/15">
        <div className="absolute inset-0 bg-gradient-to-b from-paper via-transparent to-paper pointer-events-none" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-7xl font-bold text-ink mb-6">
            projects & <span className="text-brown-red">join us</span>
          </h1>
          <p className="text-xl md:text-2xl text-ink/70 max-w-3xl mx-auto">
            what we're building this year and how to jump in
          </p>
          <div className="w-24 h-1 bg-brown-red mx-auto mt-8" />
        </div>
      </section>

      {/* Current Projects */}
      <section className="py-20 bg-paper">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-ink mb-4">current projects</h2>
            <p className="text-ink/70">four teams, one chip: every block plugs into the accelerator</p>
          </div>

          {/* 2026-2027 Projects */}
          <div className="mb-16">
            <h3 className="text-2xl font-bold text-brown-red mb-6">2026-2027 projects</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {currentProjects.map((project) => (
                <ProjectCard key={project.title} project={project} />
              ))}
            </div>

            <div className="mt-8 border border-ink/15 rounded-xl p-6 bg-white">
              <h4 className="text-lg font-bold text-ink mb-4">
                new here? <span className="text-brown-red">start here</span>
              </h4>
              <ol className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {startHere.map((s) => (
                  <li key={s.step}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-baseline gap-3 text-ink/80 hover:text-brown-red transition-colors"
                    >
                      <span className="font-mono text-xs text-brown-red">{s.step}</span>
                      <span>{s.label} →</span>
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Completed Projects */}
          <div className="mb-16">
            <h3 className="text-2xl font-bold text-brown-red mb-6">completed projects</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {pastProjects.map((project) => (
                <ProjectCard key={project.title} project={project} />
              ))}
            </div>
          </div>

          {/* Entry-Level Projects */}
          <div className="mb-16">
            <h3 className="text-2xl font-bold text-brown-red mb-6">2025-2026 entry-level projects</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {entryLevelProjects.map((project, index) => (
                <div 
                  key={project.title}
                  className="border border-ink/15 rounded-xl overflow-hidden hover:border-brown-red/50 transition-all bg-gradient-to-br from-white to-transparent group"
                >
                  {/* Project Image */}
                  <div className="relative w-full h-48 bg-paper/60">
                    <ImageWithLoader
                      src={project.image}
                      alt={project.title}
                      className="object-contain p-4"
                    />
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    {/* Header */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-xl font-bold text-ink group-hover:text-brown-red transition-colors">
                          {project.title}
                        </h4>
                        <span className="px-2 py-0.5 bg-green-500/20 text-green-700 border border-green-500/30 rounded text-xs font-semibold">
                          {project.status}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 bg-white border border-ink/15 rounded text-ink/70 text-xs font-semibold">
                        {project.category}
                      </span>
                    </div>

                    {/* Description */}
                    <p className="text-ink/70 mb-4 text-sm">
                      {project.description}
                    </p>

                    {/* Highlights */}
                    <div className="space-y-2 mb-4">
                      {project.highlights.map((highlight, idx) => (
                        <div key={idx} className="flex items-center space-x-2 text-sm">
                          <div className="w-1.5 h-1.5 rounded-full bg-brown-red flex-shrink-0" />
                          <span className="text-ink/80">{highlight}</span>
                        </div>
                      ))}
                    </div>

                    {/* Tech Stack */}
                    <div className="flex flex-wrap gap-2 pt-4 border-t border-ink/15">
                      {project.tech.map((tech, idx) => (
                        <span 
                          key={idx}
                          className="px-2 py-1 bg-paper/60 border border-ink/15 rounded text-ink/60 text-xs"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Advanced Projects */}
          <div>
            <h3 className="text-2xl font-bold text-brown-red mb-6">2025-2026 advanced projects</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {advancedProjects.map((project, index) => (
                <div 
                  key={project.title}
                  className="border-2 border-brown-red/50 rounded-xl overflow-hidden hover:border-brown-red transition-all bg-gradient-to-br from-brown-red/10 to-transparent group"
                >
                  {/* Project Image */}
                  <div className="relative w-full h-48 bg-paper/60">
                    <ImageWithLoader
                      src={project.image}
                      alt={project.title}
                      className="object-contain p-4"
                    />
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    {/* Header */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-xl font-bold text-ink group-hover:text-brown-red transition-colors">
                          {project.title}
                        </h4>
                        <span className="px-2 py-0.5 bg-green-500/20 text-green-700 border border-green-500/30 rounded text-xs font-semibold">
                          {project.status}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-0.5 bg-brown-red/30 border border-brown-red rounded text-brown-red text-xs font-semibold">
                          {project.category}
                        </span>
                        <span className="px-2 py-0.5 bg-brown-red rounded text-white text-xs font-bold">
                          advanced
                        </span>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-ink/70 mb-4 text-sm">
                      {project.description}
                    </p>

                    {/* Highlights */}
                    <div className="space-y-2 mb-4">
                      {project.highlights.map((highlight, idx) => (
                        <div key={idx} className="flex items-center space-x-2 text-sm">
                          <div className="w-1.5 h-1.5 rounded-full bg-brown-red flex-shrink-0" />
                          <span className="text-ink/80">{highlight}</span>
                        </div>
                      ))}
                    </div>

                    {/* Tech Stack */}
                    <div className="flex flex-wrap gap-2 pt-4 border-t border-ink/15">
                      {project.tech.map((tech, idx) => (
                        <span 
                          key={idx}
                          className="px-2 py-1 bg-paper/60 border border-ink/15 rounded text-ink/60 text-xs"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Meetings */}
      <section className="py-20 bg-paper border-t border-ink/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-ink mb-4">meetings</h2>
            <p className="text-ink/70">slides from every general meeting</p>
          </div>

          {academicYears
            .filter((year) => year.meetings.length > 0)
            .map((year) => (
          <div key={year.slug} className="mb-12 last:mb-0">
            <div className="flex items-center gap-4 mb-6">
              <h3 className="text-2xl font-bold text-ink">{year.label}</h3>
              <div className="flex-1 h-px bg-white" />
              <a
                href={teamHref(year.slug)}
                className="text-brown-red hover:text-brown-red/80 text-sm font-semibold transition-colors whitespace-nowrap"
              >
                {year.label} team →
              </a>
            </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {year.meetings.map((meeting) => (
              <a
                key={meeting.slug}
                href={`/meetings/${meeting.slug}`}
                className="border border-ink/15 rounded-xl overflow-hidden hover:border-brown-red/50 transition-all bg-gradient-to-br from-white to-transparent group block"
              >
                {/* Meeting Header */}
                <div className="p-6">
                  {/* Header */}
                  <div className="mb-4">
                    <h4 className="text-xl font-bold text-ink group-hover:text-brown-red transition-colors mb-2">
                      {meeting.title}
                    </h4>
                    <span className="px-2 py-0.5 bg-brown-red/20 text-brown-red border border-brown-red/30 rounded text-sm font-semibold">
                      {meeting.date}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-ink/70 mb-4 text-sm">
                    {meeting.description}
                  </p>

                  {/* View Slides */}
                  <div className="pt-4 border-t border-ink/15">
                    <span className="text-brown-red hover:text-brown-red/80 text-sm font-semibold transition-colors">
                      view slides →
                    </span>
                  </div>
                </div>
              </a>
            ))}
          </div>
          </div>
            ))}
        </div>
      </section>

      {/* Competitions */}
      {/* <section className="py-20 border-t border-ink/15 bg-gradient-to-b from-paper to-brown-red/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <Trophy className="text-brown-red" size={36} />
              <h2 className="text-4xl font-bold text-ink">Competitions & Events</h2>
            </div>
            <p className="text-ink/70">Participating in prestigious chip design competitions</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {competitions.map((comp, index) => (
              <div 
                key={comp.name}
                className={`
                  border rounded-xl p-6 transition-all 
                  ${comp.highlight 
                    ? 'border-brown-red bg-brown-red/10 border-glow' 
                    : 'border-ink/15 bg-white hover:border-ink/15'
                  }
                `}
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className={`text-lg font-bold ${comp.highlight ? 'text-brown-red' : 'text-ink'}`}>
                    {comp.name}
                  </h3>
                  {comp.highlight && (
                    <Sparkles className="text-brown-red" size={20} />
                  )}
                </div>
                
                <div className="text-ink/50 text-sm mb-2">{comp.years}</div>
                
                <p className="text-ink/70 text-sm mb-4">
                  {comp.description}
                </p>
                
                <span className={`inline-block px-3 py-1 rounded text-xs font-semibold ${
                  comp.status === "Upcoming" 
                    ? "bg-brown-red/20 text-brown-red border border-brown-red/30" 
                    : "bg-blue-500/20 text-blue-700 border border-blue-500/30"
                }`}>
                  {comp.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section> */}

      {/* IEEE Code-a-Chip 2026 */}
      {/* <section className="py-20 grid-bg border-t border-ink/15">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="border-2 border-brown-red rounded-2xl p-8 md:p-12 bg-gradient-to-br from-brown-red/10 to-transparent border-glow">
            <div className="text-center">
              <div className="inline-block px-4 py-2 bg-brown-red rounded-full text-white text-sm font-bold mb-4">
                UPCOMING GOAL
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-ink mb-4">
                IEEE Code-a-Chip 2026
              </h2>
              <p className="text-lg text-ink/80 mb-8">
                We're forming a team to compete in IEEE Code-a-Chip 2026, one of the most prestigious 
                chip design competitions in the world.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-paper/60 rounded-lg p-4 border border-ink/15">
                  <div className="text-brown-red font-bold text-2xl mb-1">2026</div>
                  <div className="text-ink/70 text-sm">Competition Year</div>
                </div>
                <div className="bg-paper/60 rounded-lg p-4 border border-ink/15">
                  <div className="text-brown-red font-bold text-2xl mb-1">Team</div>
                  <div className="text-ink/70 text-sm">Collaborative Effort</div>
                </div>
                <div className="bg-paper/60 rounded-lg p-4 border border-ink/15">
                  <div className="text-brown-red font-bold text-2xl mb-1">Global</div>
                  <div className="text-ink/70 text-sm">Worldwide Recognition</div>
                </div>
              </div>

              <a
                href="#register"
                className="inline-flex items-center px-8 py-4 bg-brown-red hover:bg-brown-red/90 text-white font-semibold rounded-lg transition-all"
              >
                Join the Team
              </a>
            </div>
          </div>
        </div>
      </section> */}

      {/* Why Join BOS */}
      {/* <section className="py-20 bg-paper border-t border-ink/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-ink text-center mb-12">
            Why Join BOS?
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <div 
                  key={benefit.title}
                  className="border border-ink/15 rounded-xl p-6 hover:border-brown-red/50 transition-all bg-white group"
                >
                  <div className="w-14 h-14 bg-gradient-to-br from-brown-red to-red-800 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Icon className="text-white" size={28} />
                  </div>
                  <h3 className="text-xl font-bold text-ink mb-3">
                    {benefit.title}
                  </h3>
                  <p className="text-ink/70">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section> */}

      {/* What We're Working On */}
      {/* <section className="py-20 border-t border-ink/15 bg-gradient-to-b from-paper to-brown-red/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-ink text-center mb-4">
            What We're Working On
          </h2>
          <p className="text-ink/70 text-center mb-12 max-w-2xl mx-auto">
            Join us as we pursue ambitious goals in chip design and education
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {upcomingGoals.map((goal, index) => (
              <div 
                key={goal.title}
                className="border border-ink/15 rounded-xl p-6 bg-white hover:border-brown-red/50 transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-lg font-bold text-ink">
                    {goal.title}
                  </h3>
                  <span className="px-2 py-1 bg-brown-red/20 border border-brown-red/30 rounded text-brown-red text-xs font-semibold">
                    {goal.status}
                  </span>
                </div>
                <p className="text-ink/70 text-sm">
                  {goal.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section> */}

      {/* Slack */}
      <section className="py-20 bg-paper border-t border-ink/15">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="border border-ink/15 rounded-xl p-8 bg-gradient-to-br from-white to-transparent flex flex-col md:flex-row items-center gap-8">
            <div className="bg-white rounded-lg p-2 flex-shrink-0">
              <Image
                src="/images/bos_slack_qr.png"
                alt="qr code to join the bos slack"
                width={180}
                height={174}
              />
            </div>
            <div className="text-center md:text-left">
              <h2 className="text-3xl font-bold text-ink mb-3">
                join our <span className="text-brown-red">slack</span>
              </h2>
              <p className="text-ink/70 mb-4">
                scan to join for announcements, team channels and tool help
              </p>
              <p className="text-ink/50 text-sm">
                general meetings: sundays 4-5pm, erc 125
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Registration Form */}
      <section id="register" className="scroll-mt-16 py-10 grid-bg border-t border-ink/15">
        <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-5">
            <h2 className="text-2xl font-bold text-ink mb-1">
              register your interest
            </h2>
            <p className="text-sm text-ink/70">
              fill this out and we'll reach out
            </p>
          </div>

          <form onSubmit={handleSubmit} className="border border-ink/15 rounded-xl p-5 bg-paper/60 ">
            <div className="space-y-3">
              {/* Name */}
              <div>
                <label htmlFor="name" className="flex items-center space-x-2 text-ink text-sm font-semibold mb-1">
                  <User size={14} className="text-brown-red" />
                  <span>full name *</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm bg-white border border-ink/15 rounded-lg text-ink placeholder-ink/40 focus:border-brown-red focus:outline-none focus:ring-2 focus:ring-brown-red/50 transition-all"
                  placeholder="john doe"
                />
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="flex items-center space-x-2 text-ink text-sm font-semibold mb-1">
                  <Mail size={14} className="text-brown-red" />
                  <span>email address *</span>
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm bg-white border border-ink/15 rounded-lg text-ink placeholder-ink/40 focus:border-brown-red focus:outline-none focus:ring-2 focus:ring-brown-red/50 transition-all"
                  placeholder="john.doe@brown.edu"
                />
              </div>

              {/* Year */}
              <div>
                <label htmlFor="year" className="flex items-center space-x-2 text-ink text-sm font-semibold mb-1">
                  <Calendar size={14} className="text-brown-red" />
                  <span>year *</span>
                </label>
                <select
                  id="year"
                  name="year"
                  required
                  value={formData.year}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm bg-white border border-ink/15 rounded-lg text-ink focus:border-brown-red focus:outline-none focus:ring-2 focus:ring-brown-red/50 transition-all"
                >
                  <option value="" className="bg-paper">select your year</option>
                  <option value="freshman" className="bg-paper">freshman</option>
                  <option value="sophomore" className="bg-paper">sophomore</option>
                  <option value="junior" className="bg-paper">junior</option>
                  <option value="senior" className="bg-paper">senior</option>
                  <option value="graduate" className="bg-paper">graduate student</option>
                </select>
              </div>

              {/* Interests */}
              <div>
                <label htmlFor="interests" className="flex items-center space-x-2 text-ink text-sm font-semibold mb-1">
                  <Target size={14} className="text-brown-red" />
                  <span>areas of interest</span>
                </label>
                <input
                  type="text"
                  id="interests"
                  name="interests"
                  value={formData.interests}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm bg-white border border-ink/15 rounded-lg text-ink placeholder-ink/40 focus:border-brown-red focus:outline-none focus:ring-2 focus:ring-brown-red/50 transition-all"
                  placeholder="e.g., vlsi, ai for chip design, analog circuits"
                />
              </div>

              {/* Message */}
              <div>
                <label htmlFor="message" className="flex items-center space-x-2 text-ink text-sm font-semibold mb-1">
                  <MessageSquare size={14} className="text-brown-red" />
                  <span>tell us about yourself</span>
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={2}
                  value={formData.message}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm bg-white border border-ink/15 rounded-lg text-ink placeholder-ink/40 focus:border-brown-red focus:outline-none focus:ring-2 focus:ring-brown-red/50 transition-all resize-none"
                  placeholder="why are you interested in bos? any prior experience with chip design?"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full px-5 py-2.5 bg-brown-red hover:bg-brown-red/90 text-white font-semibold rounded-lg transition-all"
              >
                submit registration
              </button>
            </div>
          </form>

          {/* Contact Info */}
          {/* <div className="mt-12 text-center">
            <p className="text-ink/70 mb-4">
              Or reach out directly:
            </p>
            <a 
              href="mailto:contact@brownopenchip.org"
              className="inline-flex items-center space-x-2 text-brown-red hover:text-brown-red/80 transition-colors font-semibold"
            >
              <Mail size={20} />
              <span>contact@brownopenchip.org</span>
            </a>
          </div> */}
        </div>
      </section>

      {/* Success Modal */}
      {showModal && (
        <div 
          className="fixed inset-0 bg-paper/60 flex items-center justify-center z-50"
          onClick={() => setShowModal(false)}
        >
          <div 
            className="bg-paper border-2 border-ink rounded-xl p-8 max-w-md mx-4 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-3xl font-bold text-ink mb-4">
              hello!!
            </h2>
            <p className="text-ink/80 text-lg">
              thank you for your interest! we'll be in touch soon :D
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
