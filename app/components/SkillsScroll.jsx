'use client';

const skills = [
  // Programming Languages
  { name: 'JavaScript', category: 'Language' },
  { name: 'Python', category: 'Language' },
  { name: 'Java', category: 'Language' },
  { name: 'C++', category: 'Language' },
  { name: 'C', category: 'Language' },
  { name: 'C#', category: 'Language' },
  { name: 'SQL', category: 'Language' },
  
  // Frontend Technologies
  { name: 'HTML', category: 'Frontend' },
  { name: 'CSS', category: 'Frontend' },
  { name: 'React.js', category: 'Frontend' },
  { name: 'Next.js', category: 'Frontend' },
  { name: 'Tailwind CSS', category: 'Frontend' },
  { name: 'Webflow', category: 'Frontend' },
  
  // Design & Tools
  { name: 'Figma', category: 'Design' },
  { name: 'SOLIDWORKS', category: 'Design' },
  { name: 'AutoCAD', category: 'Design' },
  { name: 'Arduino', category: 'Tools' },
  { name: 'Auth0', category: 'Tools' },
  
  // Project Management
  { name: 'JIRA', category: 'Management' },
  { name: 'Miro', category: 'Management' },
  
  // Other Skills
  { name: 'SEO', category: 'Marketing' }
];

export default function SkillsScroll() {
  // Split skills into two groups
  const halfLength = Math.ceil(skills.length / 2);
  const firstHalf = skills.slice(0, halfLength);
  const secondHalf = skills.slice(halfLength);

  // Duplicate each half multiple times for smoother scrolling
  const extendedFirstHalf = [...firstHalf, ...firstHalf, ...firstHalf, ...firstHalf];
  const extendedSecondHalf = [...secondHalf, ...secondHalf, ...secondHalf, ...secondHalf];

  return (
    <div className="w-full py-8">
      <h3 className="large-title mb-8 text-center sm:mb-10">Skills</h3>
      <div className="space-y-6 sm:space-y-8">
        {/* First Row */}
        <div className="marquee relative overflow-hidden py-2">
          <div className="animate-scroll-left flex gap-2 whitespace-nowrap sm:gap-4">
            {extendedFirstHalf.map((skill, index) => (
              <div
                key={`${skill.name}-${index}-first`}
                className="skill-chip glass glass-lite inline-flex min-w-[96px] flex-col items-center rounded-[20px] px-4 py-3 sm:min-w-[128px] sm:px-5"
              >
                <span className="mb-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-tint sm:text-[11px]">{skill.category}</span>
                <span className="text-sm font-semibold tracking-[-0.01em] text-label sm:text-base">{skill.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Second Row */}
        <div className="marquee relative overflow-hidden py-2">
          <div className="animate-scroll-right flex gap-2 whitespace-nowrap sm:gap-4">
            {extendedSecondHalf.map((skill, index) => (
              <div
                key={`${skill.name}-${index}-second`}
                className="skill-chip glass glass-lite inline-flex min-w-[96px] flex-col items-center rounded-[20px] px-4 py-3 sm:min-w-[128px] sm:px-5"
              >
                <span className="mb-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-tint sm:text-[11px]">{skill.category}</span>
                <span className="text-sm font-semibold tracking-[-0.01em] text-label sm:text-base">{skill.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .animate-scroll-left,
        .animate-scroll-right {
          width: max-content;
          will-change: transform;
        }

        .animate-scroll-left {
          animation: scrollLeft 60s linear infinite;
        }

        .animate-scroll-right {
          animation: scrollRight 60s linear infinite;
        }

        @keyframes scrollLeft {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }

        @keyframes scrollRight {
          0% {
            transform: translate3d(-50%, 0, 0);
          }
          100% {
            transform: translate3d(0, 0, 0);
          }
        }

        .animate-scroll-left:hover,
        .animate-scroll-right:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
} 