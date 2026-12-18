'use client';

import React from 'react';
import Image from 'next/image';
import PushLink from './PushLink';

// Feeds the cursor position to the glass highlight on each card
const trackSheen = (event) => {
  const rect = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`)
  event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`)
}

const Timeline = () => {
  const timelineData = [
    {
      company: "Hammond Power Solutions",
      position: "Business Systems IT Co-op",
      period: "May 2026 - Dec 2026",
      description: "At Hammond Power Solutions, I worked as a Business Systems IT Co-op on enterprise automation initiatives involving Dynamics 365 Finance & Operations, Power Automate, Copilot Studio, and applied AI. I designed and refined an AI sales order creation agent that extracts information from customer purchase orders and creates sales orders in D365, built OCR and structured data extraction workflows, and mapped D365 entities for customer and location lookup. I also prototyped Power Automate Desktop solutions for intelligent process automation and collaborated with the Business Systems Team to troubleshoot integrations, document processes, and translate technical solutions into practical business workflows.",
      skills: "Dynamics 365 Finance & Operations · Power Automate · Power Automate Desktop · Copilot Studio · AI Builder OCR · Dataverse · OData · API Integration · Prompt Engineering · Process Automation · Technical Documentation",
      logo: "/HPSlogo.jpeg",
      side: "left"
    },
    {
      company: "University of Guelph",
      position: "Website Training & Support Specialist · Co-op",
      period: "Jan 2025 - Aug 2025",
      description: "At the University of Guelph, I acted as a Website Training & Support Specialist Co-op, delivering expert training and technical support for Drupal, Content Hub, and SharePoint to enhance client proficiency and platform efficiency. I developed comprehensive documentation, release notes, and training materials, ensuring clarity and accessibility for users. Additionally, I performed accessibility audits, collaborated with developers to resolve issues, and efficiently managed client design and customization requests within Agile Scrum frameworks—streamlining workflows and improving system usability.",
      skills: "Drupal · SharePoint · Content Hub · Technical Documentation · Training & Development · Accessibility Testing · Technical Support · Agile Scrum · Content Management Systems (CMS) · Project Management · User Experience (UX)",
      logo: "/UOGlogo.jpeg",
      side: "right"
    },
    {
      company: "More Than Circumstance",
      position: "Software Developer · Freelance",
      period: "May 2024 - Sep 2024",
      description: "At More Than Circumstance, I supported the nonprofit's mission by leading a full website redesign to enhance user experience and engagement. Using Figma, I translated the manager's vision into wireframes and prototypes before bringing the design to life with Webflow and React. While guiding a team to execute tasks efficiently, I improved critical features including donations, e-commerce, blogs, and event updates, strengthening the platform's functionality. Through this process, I deepened my expertise in content management, site mapping, and accessibility compliance, ensuring the final product met AODA standards for an inclusive user experience.",
      skills: "Search Engine Optimization (SEO) · Front-End Development · Web Development · Webflow · Project Management · Cascading Style Sheets (CSS) · Content Management Systems (CMS) · React.js · Figma (Software) · Responsive Web Design",
      logo: "/MTClogo.png",
      side: "left"
    },
    {
      company: "Evstry",
      position: "Full-stack Developer · Internship",
      period: "Jan 2024 - Aug 2024",
      description: "At Evstry, I played a key role in revamping the cash gift registry platform by leading website redesign efforts using Figma, CMS, Webflow, and React in close collaboration with the manager. I managed a team of five, ensuring efficient and timely task completion, while also overseeing ad campaigns, including SEO and pixel placement for YouTube, TikTok, and Instagram ads. Additionally, I enhanced user engagement by creating and managing email newsletters and facilitated smooth project execution by conducting regular team meetings to gather requirements, demo progress, and collect feedback—significantly improving platform performance and laying the groundwork for future app development.",
      skills: "Search Engine Optimization (SEO) · Front-End Development · Web Development · Webflow · Project Management · Cascading Style Sheets (CSS) · HTML · Content Management Systems (CMS) · React.js · Figma (Software) · JavaScript · Responsive Web Design",
      logo: "/Elogo.png",
      side: "right"
    },
    {
      company: "Spice Mart",
      position: "Full-stack Developer · Freelance",
      period: "Jun 2023 - Aug 2023",
      description: "As a Freelance Full-stack Developer for Spice Mart, I helped elevate Barrie's premier South Indian store by building a dynamic, full-stack website using Tailwind CSS, Next.js, MongoDB, and React. Collaborating with a peer, I integrated a RESTful API to optimize data management and implemented secure CRUD operations via Auth0 for enhanced security. The project empowered the client with easy self-updates for products, pricing, and weekly flyers—streamlining their digital operations. Through hands-on development, client meetings, and iterative research, I refined my project management, teamwork, and full-stack problem-solving skills while delivering a responsive, user-friendly platform.",
      skills: "Search Engine Optimization (SEO) · Tailwind CSS · Front-End Development · HTML · Content Management Systems (CMS) · React.js · Responsive Web Design",
      logo: "/SMlogo.png",
      side: "left"
    }
  ];

  return (
    <div className="timeline-wrapper">
      <style>{`
        .timeline-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 20px 0;
        }

        .timeline-main {
          position: relative;
          width: 100%;
          max-width: 1200px;
          margin: 48px auto 0;
          padding-bottom: 40px;
        }

        /* Thin glowing rail that draws itself in */
        .timeline-line {
          position: absolute;
          top: 0;
          bottom: 0;
          left: 50%;
          width: 2px;
          margin-left: -1px;
          border-radius: 2px;
          background: linear-gradient(180deg, var(--tint), color-mix(in srgb, var(--tint) 40%, transparent) 70%, transparent);
          box-shadow: 0 0 16px color-mix(in srgb, var(--tint) 60%, transparent);
          transform-origin: top;
          animation: timeline-draw 1.4s var(--ease-out) both;
        }

        @keyframes timeline-draw {
          from { transform: scaleY(0); }
        }

        .timeline-container-item {
          position: relative;
          width: 50%;
          padding: 12px 64px;
        }

        .timeline-left-container {
          left: 0;
        }

        .timeline-right-container {
          left: 50%;
        }

        .timeline-container-item::after {
          display: none;
        }

        .timeline-text-box {
          padding: 24px 26px;
          font-size: 15px;
          line-height: 1.6;
        }

        .timeline-left-arrow,
        .timeline-right-arrow {
          display: none;
        }

        .timeline-panel-header {
          display: block;
          margin-bottom: 12px;
        }

        .timeline-panel-logo {
          display: none;
        }

        .timeline-text-box .timeline-panel-heading h2 {
          margin: 0;
          color: var(--label);
          font-size: 1.3rem;
          font-weight: 700;
          letter-spacing: -0.025em;
        }

        .timeline-text-box .timeline-panel-heading h4 {
          margin: 4px 0 10px;
          color: var(--tint);
          font-weight: 600;
          letter-spacing: -0.01em;
        }

        .timeline-text-box .timeline-panel-heading small {
          display: inline-flex;
          padding: 4px 10px;
          border-radius: 999px;
          background: var(--field-fill);
          box-shadow: inset 0 0 0 0.5px var(--separator);
          color: var(--label-2);
          font-size: 0.75rem;
          font-weight: 600;
        }

        .timeline-text-box p {
          color: var(--label-2);
        }

        /* Collapsed text fades out with a mask (works on any glass colour)
           and opens smoothly on hover */
        .timeline-description-container {
          position: relative;
          overflow: hidden;
          max-height: 6.4em;
          -webkit-mask-image: linear-gradient(180deg, #000 55%, transparent);
          mask-image: linear-gradient(180deg, #000 55%, transparent);
          transition: max-height 700ms var(--ease-out);
        }

        .timeline-text-box:hover .timeline-description-container,
        .timeline-text-box:focus-within .timeline-description-container {
          max-height: 40em;
          -webkit-mask-image: none;
          mask-image: none;
        }

        .timeline-description-preview,
        .timeline-fade-gradient {
          display: none;
        }

        .timeline-description-full {
          display: block;
          margin: 0;
        }

        .timeline-skills {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 16px;
        }

        .timeline-skill {
          padding: 4px 9px;
          border-radius: 999px;
          background: color-mix(in srgb, var(--tint) 12%, transparent);
          box-shadow: inset 0 0 0 0.5px color-mix(in srgb, var(--tint) 30%, transparent);
          color: var(--label-2);
          font-size: 0.72rem;
          font-weight: 550;
          line-height: 1.35;
        }

        .timeline-skills-original {
          display: none;
        }

        /* Logo node on the rail */
        .timeline-circle-image {
          position: absolute;
          top: 22px;
          right: -32px;
          z-index: 2;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 64px;
          height: 64px;
          overflow: hidden;
          border-radius: 50%;
          background: #fff;
          box-shadow:
            0 0 0 4px color-mix(in srgb, var(--bg) 60%, transparent),
            0 0 0 5px color-mix(in srgb, var(--tint) 55%, transparent),
            0 0 24px color-mix(in srgb, var(--tint) 45%, transparent),
            0 10px 24px -8px rgba(0, 0, 0, 0.5);
          transition: transform var(--dur-bouncy) var(--spring-bouncy);
        }

        .timeline-container-item:hover .timeline-circle-image {
          transform: scale(1.08);
        }

        .timeline-right-container .timeline-circle-image {
          left: -32px;
          right: auto;
        }

        .timeline-circle-image img {
          max-width: 78%;
          max-height: 78%;
          width: auto;
          height: auto;
          object-fit: contain;
        }

        .timeline-circle-image img[alt="University of Guelph logo"] {
          width: 130%;
          height: 130%;
          max-width: none;
          max-height: none;
          object-fit: cover;
        }

        .timeline-circle-image img[alt="Evstry logo"] {
          max-width: 100%;
          max-height: 100%;
        }

        .timeline-circle-image img[alt="More Than Circumstance logo"] {
          width: 110%;
          height: 110%;
          max-width: none;
          max-height: none;
          object-fit: cover;
        }

        .timeline-circle-image img[alt="Spice Mart logo"] {
          max-width: 100%;
          max-height: 100%;
        }

        .timeline-circle-image img[alt="Hammond Power Solutions logo"] {
          width: 100%;
          height: 100%;
          max-width: 100%;
          max-height: 100%;
        }

        /* Work term reports: heading, also the target the reports' back
           buttons link to, so it clears the floating nav when scrolled to */
        /* Matches the Skills heading on the Projects page: same title size
           and the same gaps above and below */
        .work-term-heading {
          margin: 57px 0 40px;
          text-align: center;
          scroll-margin-top: 120px;
        }

        /* Work term report buttons */
        .work-term-buttons {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 12px;
        }

        .work-term-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 220px;
          min-height: 52px;
          padding: 0 22px;
          border-radius: 999px;
          color: var(--label);
          font-size: 1rem;
          font-weight: 600;
          letter-spacing: -0.015em;
          text-decoration: none;
          white-space: nowrap;
          user-select: none;
          -webkit-user-select: none;
          touch-action: manipulation;
          transition:
            transform var(--dur-soft) var(--spring-soft),
            translate var(--dur-bouncy) var(--spring-bouncy),
            scale var(--dur-bouncy) var(--spring-bouncy),
            background 300ms var(--ease-out),
            box-shadow 300ms var(--ease-out),
            color 300ms var(--ease-out);
        }

        .work-term-button[data-pressed] {
          transition:
            transform var(--dur-soft) var(--spring-soft),
            translate 140ms var(--ease-out),
            scale var(--dur-snappy) var(--spring-snappy),
            background 300ms var(--ease-out),
            box-shadow 300ms var(--ease-out),
            color 300ms var(--ease-out);
        }

        .work-term-button > span {
          display: grid;
          place-items: center;
        }

        .work-term-button .default-text,
        .work-term-button .hover-text,
        .work-term-button .mobile-text {
          grid-area: 1 / 1;
          transition: opacity 250ms var(--ease-out), transform 450ms var(--ease-spring);
        }

        .work-term-button .hover-text {
          opacity: 0;
          transform: translate3d(0, 8px, 0);
        }

        .work-term-button .mobile-text {
          display: none;
        }

        @media (hover: hover) and (pointer: fine) {
          .work-term-button:hover {
            background: var(--glass-fill-hover);
            box-shadow: var(--glass-shadow-hover);
          }

          a.work-term-button:hover {
            color: var(--tint);
            transform: translate3d(0, -2px, 0);
          }

          .work-term-button:hover .default-text {
            opacity: 0;
            transform: translate3d(0, -8px, 0);
          }

          .work-term-button:hover .hover-text {
            opacity: 1;
            transform: none;
          }
        }

        .work-term-unavailable {
          color: var(--label-3);
          cursor: default;
        }

        @media screen and (max-width: 768px) {
          .timeline-line,
          .timeline-circle-image {
            display: none;
          }

          .timeline-main {
            margin-top: 12px;
            padding-bottom: 8px;
          }

          .timeline-container-item,
          .timeline-right-container,
          .timeline-left-container {
            left: 0;
            width: 100%;
            padding: 0 0 14px;
          }

          .timeline-text-box {
            padding: 18px;
            font-size: 14.5px;
          }

          .timeline-panel-header {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 14px;
            padding-bottom: 14px;
            border-bottom: 0.5px solid var(--separator);
          }

          .timeline-panel-logo {
            display: flex;
            flex: 0 0 52px;
            width: 52px;
            height: 52px;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            padding: 6px;
            border-radius: 14px;
            background: #fff;
            box-shadow: 0 4px 12px -4px rgba(0, 0, 0, 0.35);
          }

          .timeline-panel-logo img {
            width: 100%;
            height: 100%;
            object-fit: contain;
          }

          .timeline-panel-heading {
            min-width: 0;
            flex: 1;
          }

          .timeline-text-box .timeline-panel-heading h2 {
            font-size: 1.1rem;
            line-height: 1.25;
          }

          .timeline-text-box .timeline-panel-heading h4 {
            margin: 3px 0 7px;
            font-size: 0.86rem;
            line-height: 1.35;
          }

          /* No hover on touch screens, so show everything */
          .timeline-description-container {
            max-height: none;
            -webkit-mask-image: none;
            mask-image: none;
          }

          .work-term-heading {
            margin: 84px 0 32px;
          }

          .work-term-buttons {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
            width: 100%;
            max-width: 440px;
            margin: 0 auto;
          }

          .work-term-button {
            min-width: 0;
            padding: 0 10px;
            font-size: 0.9rem;
            white-space: normal;
            text-align: center;
          }

          .work-term-unavailable .default-text,
          .work-term-unavailable .hover-text {
            display: none;
          }

          .work-term-unavailable .mobile-text {
            display: block;
          }
        }
      `}</style>

      <div className="timeline-main">
        <div className="timeline-line"></div>
        
        {timelineData.map((item, index) => (
          <div key={item.company} className={`timeline-container-item reveal timeline-${item.side}-container`}>
            <div className="timeline-text-box glass glass-card glass-sheen lift" tabIndex={0} onMouseMove={trackSheen}>
              <div className="timeline-panel-header">
                <div className="timeline-panel-logo">
                  <Image src={item.logo} alt={`${item.company} logo`} width={120} height={120} />
                </div>
                <div className="timeline-panel-heading">
                  <h2>{item.company}</h2>
                  <h4>{item.position}</h4>
                  <small>{item.period}</small>
                </div>
              </div>
              <div className="timeline-description-container">
                <p className="timeline-description-preview">
                  {item.description.split(' ').slice(0, 30).join(' ')}...
                </p>
                <p className="timeline-description-full">
                  {item.description}
                </p>
                <div className="timeline-fade-gradient"></div>
              </div>
              {item.skills && (
                <div className="timeline-skills" aria-label="Skills">
                  {item.skills.split(' · ').map((skill) => (
                    <span className="timeline-skill" key={skill}>{skill}</span>
                  ))}
                </div>
              )}
              {item.skills && <p className="timeline-skills-original">Skills: {item.skills}</p>}
              <span className={`timeline-${item.side}-arrow`}></span>
            </div>
            <div className={`timeline-circle-image ${index === 0 ? 'hps-logo-holder' : ''}`}>
              <Image
                src={item.logo}
                alt={`${item.company} logo`}
                width={100}
                height={100}
              />
            </div>
          </div>
        ))}
      </div>
      <h2 id="work-term-reports" className="work-term-heading large-title">Work Term Reports</h2>
      <div className="work-term-buttons">
        <PushLink href="/work-term-1" className="work-term-button glass glass-pill lg-press">
          <span>
            <span className="default-text">Work Term 1 Report</span>
            <span className="hover-text">View Report</span>
          </span>
        </PushLink>
        <PushLink href="/work-term-2" className="work-term-button glass glass-pill lg-press">
          <span>
            <span className="default-text">Work Term 2 Report</span>
            <span className="hover-text">View Report</span>
          </span>
        </PushLink>
        <PushLink href="/work-term-3" className="work-term-button glass glass-pill lg-press">
          <span>
            <span className="default-text">Work Term 3 Report</span>
            <span className="hover-text">View Report</span>
          </span>
        </PushLink>
        <PushLink href="/work-term-4" className="work-term-button glass glass-pill lg-press">
          <span>
            <span className="default-text">Work Term 4 Report</span>
            <span className="hover-text">View Report</span>
          </span>
        </PushLink>
      </div>
    </div>
  );
};

export default Timeline; 