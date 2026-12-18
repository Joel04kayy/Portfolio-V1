'use client';

import { useTileAnimation } from '../hooks/useTileAnimation';

export default function ProjectTile({ repo }) {
  const tileRef = useTileAnimation();

  return (
    <div ref={tileRef} className="project-tile glass glass-card glass-sheen reveal flex h-full flex-col p-6">
      <h3 className="mb-2 text-xl font-semibold tracking-[-0.02em]">{repo.name}</h3>
      <p className="mb-4 text-label-2">{repo.description}</p>
      {repo.topics.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {repo.topics.map((topic) => (
            <span key={topic} className="chip">
              {topic}
            </span>
          ))}
        </div>
      )}
      <div className="mt-auto pt-4">
        <a
          href={repo.html_url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-glass lg-press glass glass-pill w-full"
        >
          View on GitHub
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 opacity-60">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7 17 17 7M8 7h9v9" />
          </svg>
        </a>
      </div>
    </div>
  );
}
