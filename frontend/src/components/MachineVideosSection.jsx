import { useState } from 'react';
import { ArrowRight, ExternalLink, Play } from 'lucide-react';
import { getYouTubeEmbedUrl } from '../utils/youtube.js';

export default function MachineVideosSection({ videos, onRequestQuote }) {
  const [activeId, setActiveId] = useState(videos?.[0]?.id ?? '');
  const [isPlaying, setIsPlaying] = useState(false);

  if (!videos || videos.length === 0) return null;

  const active = videos.find((v) => v.id === activeId) ?? videos[0];

  const handleSelect = (video) => {
    setActiveId(video.id);
    setIsPlaying(true);
  };

  return (
    <section id="videos" className="section section--alt">
      <div className="container">
        <div className="section-header-center reveal-on-scroll">
          <span className="eyebrow">Live Demonstrations</span>
          <h2 className="section-heading">Machines in Action</h2>
          <p className="section-lead">
            Watch real factory footage of our bottle unscramblers, vision orientation,
            string folding, and soap billeting systems running on production lines.
          </p>
        </div>

        <div className="video-gallery-layout reveal-on-scroll">
          {/* Active Featured Video Player */}
          <div className="video-stage-card">
            <div className="video-stage-frame">
              {isPlaying ? (
                <iframe
                  key={active.id}
                  src={`${getYouTubeEmbedUrl(active.url)}&autoplay=1`}
                  title={`${active.title} demonstration video`}
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  className="video-poster-btn"
                  aria-label={`Play ${active.title} video`}
                  onClick={() => setIsPlaying(true)}
                >
                  <img
                    src={`https://i.ytimg.com/vi/${active.youtubeId}/hqdefault.jpg`}
                    alt={`${active.title} preview thumbnail`}
                    loading="lazy"
                  />
                  <span className="video-poster-overlay" aria-hidden="true" />
                  <span className="video-play-circle" aria-hidden="true">
                    <Play size={28} fill="currentColor" />
                  </span>
                  <span className="video-poster-badge">{active.speed}</span>
                </button>
              )}
            </div>

            <div className="video-stage-footer">
              <div>
                <div className="video-stage-code">{active.code}</div>
                <h3 className="video-stage-title">{active.title}</h3>
              </div>

              <div className="video-stage-actions">
                <a
                  href={active.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--outline btn--sm"
                >
                  <ExternalLink size={14} aria-hidden="true" />
                  <span>YouTube</span>
                </a>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => onRequestQuote && onRequestQuote(active.title, active.speed)}
                >
                  <span>Request Quote</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Clean Scrollable Playlist */}
          <aside className="video-playlist-card" aria-label="Machine video playlist">
            <div className="video-playlist-header">
              <strong>Demo Library</strong>
              <span>{videos.length} Videos</span>
            </div>

            <div className="video-playlist-list" role="listbox" aria-label="Select a video">
              {videos.map((video) => {
                const isSelected = video.id === active.id;
                return (
                  <button
                    key={video.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`video-playlist-item ${
                      isSelected ? 'video-playlist-item--active' : ''
                    }`}
                    onClick={() => handleSelect(video)}
                  >
                    <div className="video-playlist-thumb">
                      <img
                        src={`https://i.ytimg.com/vi/${video.youtubeId}/mqdefault.jpg`}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                      />
                      <span className="video-playlist-play-dot" aria-hidden="true">
                        <Play size={11} fill="currentColor" />
                      </span>
                    </div>

                    <div className="video-playlist-meta">
                      <div className="video-playlist-title">{video.title}</div>
                      <div className="video-playlist-sub">{video.speed}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
