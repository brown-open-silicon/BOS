"use client";

import { useState } from "react";
import Image from "next/image";
import { Cpu, Brain, Zap, Trophy, Boxes, Sparkles, Calendar, Users, Target, Mail, User, MessageSquare } from "lucide-react";
import { academicYears } from "@/src/data/years";
import { teamHref } from "@/src/lib/looks";

// Image loading wrapper component
const ImageWithLoader = ({ src, alt, className = "" }: { src: string, alt: string, className?: string }) => {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <div className="relative w-full h-full">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
          <div className="relative">
            <div className="w-12 h-12 border-4 border-white/20 border-t-brown-red rounded-full animate-spin" />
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
};

// from the oct 18, 2026 general meeting slides.
const currentProjects: Project[] = [
  {
    title: "on-chip monitor",
    category: "introductory project",
    description: "a one-year project building on-chip sensors that measure temperature, circuit timing and variation, and transistor aging.",
    tech: ["analog design", "sensing", "tapeout"],
    status: "active",
    highlights: [
      "measurement accuracy",
      "response time",
      "power consumption"
    ]
  },
  {
    title: "8-bit quantized model accelerator",
    category: "flagship project",
    description: "a three-year effort to speed up neural network math with an 8-bit inference accelerator, from architecture to silicon.",
    tech: ["architecture", "rtl", "physical design", "verification", "inference"],
    status: "active",
    highlights: [
      "energy efficiency and latency",
      "compute throughput and area",
      "teams for architecture, rtl, verification, physical design, and inference"
    ]
  }
];

const pastProjects: Project[] = [
  {
    title: "hungry chippos: 8-bit sar adc",
    category: "ieee sscs chipathon 2026",
    description: "a six-person bos team designed an 8-bit successive-approximation adc in gf180mcu end-to-end with open-source tools.",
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
  <div className="border border-white/10 rounded-xl overflow-hidden hover:border-brown-red/50 transition-all bg-gradient-to-br from-white/5 to-transparent backdrop-blur-sm group">
    {project.image && (
      <div className="relative w-full h-48 bg-black/50">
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
          <h4 className="text-xl font-bold text-white group-hover:text-brown-red transition-colors">
            {project.title}
          </h4>
          <span className="px-2 py-0.5 bg-green-500/20 text-green-400 border border-green-500/30 rounded text-xs font-semibold">
            {project.status}
          </span>
        </div>
        <span className="px-2 py-0.5 bg-white/10 border border-white/20 rounded text-white/70 text-xs font-semibold">
          {project.category}
        </span>
      </div>

      <p className="text-white/70 mb-4 text-sm">
        {project.description}
      </p>

      <div className="space-y-2 mb-4">
        {project.highlights.map((highlight, idx) => (
          <div key={idx} className="flex items-center space-x-2 text-sm">
            <div className="w-1.5 h-1.5 rounded-full bg-brown-red flex-shrink-0" />
            <span className="text-white/80">{highlight}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 pt-4 border-t border-white/10">
        {project.tech.map((tech, idx) => (
          <span
            key={idx}
            className="px-2 py-1 bg-black/40 border border-white/10 rounded text-white/60 text-xs"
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
    description: "working with an ibex demo system featuring a complete soc architecture with essential components.",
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
    description: "edge transformer and accelerator architectures with software/hardware co-design.",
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
    description: "finding optimal software/hardware designs by mapping transformer design space with ppa analysis.",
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
    description: "frequency multiplier taking 240mhz input and generating 2.4ghz output signal.",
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
    description: "advanced rf transceiver with stacked class-e power amplifier and integrated dual-issue risc-v processor.",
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
  return (
    <div className="pt-16 min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 grid-bg border-b border-white/10">
        <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black pointer-events-none" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
            our <span className="text-brown-red">projects</span>
          </h1>
          <p className="text-xl md:text-2xl text-white/70 max-w-3xl mx-auto">
            explore our cutting-edge research and become part of brown's open-source chip design community
          </p>
          <div className="w-24 h-1 bg-brown-red mx-auto mt-8" />
        </div>
      </section>

      {/* Current Projects */}
      <section className="py-20 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">current projects</h2>
            <p className="text-white/70">real technical projects pushing the boundaries of chip design</p>
          </div>

          {/* 2026-2027 Projects */}
          <div className="mb-16">
            <h3 className="text-2xl font-bold text-brown-red mb-6">2026-2027 projects</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {currentProjects.map((project) => (
                <ProjectCard key={project.title} project={project} />
              ))}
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
                  className="border border-white/10 rounded-xl overflow-hidden hover:border-brown-red/50 transition-all bg-gradient-to-br from-white/5 to-transparent backdrop-blur-sm group"
                >
                  {/* Project Image */}
                  <div className="relative w-full h-48 bg-black/50">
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
                        <h4 className="text-xl font-bold text-white group-hover:text-brown-red transition-colors">
                          {project.title}
                        </h4>
                        <span className="px-2 py-0.5 bg-green-500/20 text-green-400 border border-green-500/30 rounded text-xs font-semibold">
                          {project.status}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 bg-white/10 border border-white/20 rounded text-white/70 text-xs font-semibold">
                        {project.category}
                      </span>
                    </div>

                    {/* Description */}
                    <p className="text-white/70 mb-4 text-sm">
                      {project.description}
                    </p>

                    {/* Highlights */}
                    <div className="space-y-2 mb-4">
                      {project.highlights.map((highlight, idx) => (
                        <div key={idx} className="flex items-center space-x-2 text-sm">
                          <div className="w-1.5 h-1.5 rounded-full bg-brown-red flex-shrink-0" />
                          <span className="text-white/80">{highlight}</span>
                        </div>
                      ))}
                    </div>

                    {/* Tech Stack */}
                    <div className="flex flex-wrap gap-2 pt-4 border-t border-white/10">
                      {project.tech.map((tech, idx) => (
                        <span 
                          key={idx}
                          className="px-2 py-1 bg-black/40 border border-white/10 rounded text-white/60 text-xs"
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
                  className="border-2 border-brown-red/50 rounded-xl overflow-hidden hover:border-brown-red transition-all bg-gradient-to-br from-brown-red/10 to-transparent backdrop-blur-sm group"
                >
                  {/* Project Image */}
                  <div className="relative w-full h-48 bg-black/50">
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
                        <h4 className="text-xl font-bold text-white group-hover:text-brown-red transition-colors">
                          {project.title}
                        </h4>
                        <span className="px-2 py-0.5 bg-green-500/20 text-green-400 border border-green-500/30 rounded text-xs font-semibold">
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
                    <p className="text-white/70 mb-4 text-sm">
                      {project.description}
                    </p>

                    {/* Highlights */}
                    <div className="space-y-2 mb-4">
                      {project.highlights.map((highlight, idx) => (
                        <div key={idx} className="flex items-center space-x-2 text-sm">
                          <div className="w-1.5 h-1.5 rounded-full bg-brown-red flex-shrink-0" />
                          <span className="text-white/80">{highlight}</span>
                        </div>
                      ))}
                    </div>

                    {/* Tech Stack */}
                    <div className="flex flex-wrap gap-2 pt-4 border-t border-white/10">
                      {project.tech.map((tech, idx) => (
                        <span 
                          key={idx}
                          className="px-2 py-1 bg-black/40 border border-white/10 rounded text-white/60 text-xs"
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
      <section className="py-20 bg-black border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">meetings</h2>
            <p className="text-white/70">past meetings and presentations from our community</p>
          </div>

          {academicYears
            .filter((year) => year.meetings.length > 0)
            .map((year) => (
          <div key={year.slug} className="mb-12 last:mb-0">
            <div className="flex items-center gap-4 mb-6">
              <h3 className="text-2xl font-bold text-white">{year.label}</h3>
              <div className="flex-1 h-px bg-white/10" />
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
                href={`/classic/meetings/${meeting.slug}`}
                className="border border-white/10 rounded-xl overflow-hidden hover:border-brown-red/50 transition-all bg-gradient-to-br from-white/5 to-transparent backdrop-blur-sm group block"
              >
                {/* Meeting Header */}
                <div className="p-6">
                  {/* Header */}
                  <div className="mb-4">
                    <h4 className="text-xl font-bold text-white group-hover:text-brown-red transition-colors mb-2">
                      {meeting.title}
                    </h4>
                    <span className="px-2 py-0.5 bg-brown-red/20 text-brown-red border border-brown-red/30 rounded text-sm font-semibold">
                      {meeting.date}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-white/70 mb-4 text-sm">
                    {meeting.description}
                  </p>

                  {/* View Slides */}
                  <div className="pt-4 border-t border-white/10">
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
      {/* <section className="py-20 border-t border-white/10 bg-gradient-to-b from-black to-brown-red/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <Trophy className="text-brown-red" size={36} />
              <h2 className="text-4xl font-bold text-white">Competitions & Events</h2>
            </div>
            <p className="text-white/70">Participating in prestigious chip design competitions</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {competitions.map((comp, index) => (
              <div 
                key={comp.name}
                className={`
                  border rounded-xl p-6 transition-all backdrop-blur-sm
                  ${comp.highlight 
                    ? 'border-brown-red bg-brown-red/10 border-glow' 
                    : 'border-white/10 bg-white/5 hover:border-white/30'
                  }
                `}
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className={`text-lg font-bold ${comp.highlight ? 'text-brown-red' : 'text-white'}`}>
                    {comp.name}
                  </h3>
                  {comp.highlight && (
                    <Sparkles className="text-brown-red" size={20} />
                  )}
                </div>
                
                <div className="text-white/50 text-sm mb-2">{comp.years}</div>
                
                <p className="text-white/70 text-sm mb-4">
                  {comp.description}
                </p>
                
                <span className={`inline-block px-3 py-1 rounded text-xs font-semibold ${
                  comp.status === "Upcoming" 
                    ? "bg-brown-red/20 text-brown-red border border-brown-red/30" 
                    : "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                }`}>
                  {comp.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section> */}

      {/* IEEE Code-a-Chip 2026 */}
      {/* <section className="py-20 grid-bg border-t border-white/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="border-2 border-brown-red rounded-2xl p-8 md:p-12 bg-gradient-to-br from-brown-red/10 to-transparent backdrop-blur-sm border-glow">
            <div className="text-center">
              <div className="inline-block px-4 py-2 bg-brown-red rounded-full text-white text-sm font-bold mb-4">
                UPCOMING GOAL
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                IEEE Code-a-Chip 2026
              </h2>
              <p className="text-lg text-white/80 mb-8">
                We're forming a team to compete in IEEE Code-a-Chip 2026, one of the most prestigious 
                chip design competitions in the world.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-black/30 rounded-lg p-4 border border-white/10">
                  <div className="text-brown-red font-bold text-2xl mb-1">2026</div>
                  <div className="text-white/70 text-sm">Competition Year</div>
                </div>
                <div className="bg-black/30 rounded-lg p-4 border border-white/10">
                  <div className="text-brown-red font-bold text-2xl mb-1">Team</div>
                  <div className="text-white/70 text-sm">Collaborative Effort</div>
                </div>
                <div className="bg-black/30 rounded-lg p-4 border border-white/10">
                  <div className="text-brown-red font-bold text-2xl mb-1">Global</div>
                  <div className="text-white/70 text-sm">Worldwide Recognition</div>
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
      {/* <section className="py-20 bg-black border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-white text-center mb-12">
            Why Join BOS?
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <div 
                  key={benefit.title}
                  className="border border-white/10 rounded-xl p-6 hover:border-brown-red/50 transition-all bg-white/5 backdrop-blur-sm group"
                >
                  <div className="w-14 h-14 bg-gradient-to-br from-brown-red to-red-800 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Icon className="text-white" size={28} />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3">
                    {benefit.title}
                  </h3>
                  <p className="text-white/70">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section> */}

      {/* What We're Working On */}
      {/* <section className="py-20 border-t border-white/10 bg-gradient-to-b from-black to-brown-red/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-white text-center mb-4">
            What We're Working On
          </h2>
          <p className="text-white/70 text-center mb-12 max-w-2xl mx-auto">
            Join us as we pursue ambitious goals in chip design and education
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {upcomingGoals.map((goal, index) => (
              <div 
                key={goal.title}
                className="border border-white/10 rounded-xl p-6 bg-white/5 backdrop-blur-sm hover:border-brown-red/50 transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-lg font-bold text-white">
                    {goal.title}
                  </h3>
                  <span className="px-2 py-1 bg-brown-red/20 border border-brown-red/30 rounded text-brown-red text-xs font-semibold">
                    {goal.status}
                  </span>
                </div>
                <p className="text-white/70 text-sm">
                  {goal.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section> */}

    </div>
  );
}
