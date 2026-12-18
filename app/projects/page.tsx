'use client';

import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar'
import ProjectTile from '../components/ProjectTile'
import SkillsScroll from '../components/SkillsScroll'
import { getRepositories, GitHubRepo } from '../services/github'

export default function Projects() {
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRepos = async () => {
      const repositories = await getRepositories('Joel04kayy');
      setRepos(repositories);
      setLoading(false);
    };

    fetchRepos();
  }, []);

  return (
    <main className="min-h-screen text-label relative">
      <Navbar />
      
      <div className="pt-32 sm:pt-36 px-4 sm:px-6 lg:px-8 relative z-10">
        <h2 className="large-title text-center mb-8 sm:mb-10">Projects</h2>
        
        <div className="max-w-6xl mx-auto">
          <div className="sm:px-4">
            {loading ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8" aria-busy="true" aria-label="Loading projects">
                {[0, 1, 2].map((key) => (
                  <div key={key} className="glass glass-card skeleton h-64" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                {repos.map((repo) => (
                  <ProjectTile key={repo.name} repo={repo} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="pt-16 pb-32 px-4 sm:px-6 lg:px-8 relative z-10">
        <SkillsScroll />
      </div>
    </main>
  );
} 