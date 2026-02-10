import { useEffect, useMemo, useRef, useState } from 'react';
import './App.css';

const celebrationMedia = [
  {
    type: 'tenor',
    postId: '5853214187617629569',
    shareMethod: 'host',
    aspectRatio: '1',
    width: '100%',
    label: 'Happy Cat Kedy GIF',
    searchLabel: 'Happy Cat GIFs',
    link: 'https://tenor.com/view/happy-cat-cat-kedy-mutlukedy-gif-5853214187617629569',
    searchLink: 'https://tenor.com/search/happy+cat-gifs',
  },
  {
    type: 'tenor',
    postId: '9586073',
    shareMethod: 'host',
    aspectRatio: '1',
    width: '100%',
    label: 'Dance Dancing GIF',
    searchLabel: 'Dance GIFs',
    link: 'https://tenor.com/view/dance-dancing-puppet-nanalan-peepo-gif-9586073',
    searchLink: 'https://tenor.com/search/dance-gifs',
  },
];

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const getRelativeRect = (rect, containerRect) => ({
  left: rect.left - containerRect.left,
  right: rect.right - containerRect.left,
  top: rect.top - containerRect.top,
  bottom: rect.bottom - containerRect.top,
});

const intersects = (a, b, padding = 0) => {
  return !(
    a.right + padding < b.left ||
    a.left - padding > b.right ||
    a.bottom + padding < b.top ||
    a.top - padding > b.bottom
  );
};

const distanceToRect = (x, y, rect) => {
  const dx = Math.max(rect.left - x, 0, x - rect.right);
  const dy = Math.max(rect.top - y, 0, y - rect.bottom);
  return Math.hypot(dx, dy);
};

function App() {
  const [accepted, setAccepted] = useState(false);
  const containerRef = useRef(null);
  const noButtonRef = useRef(null);
  const yesButtonRef = useRef(null);
  const [noPosition, setNoPosition] = useState({ x: 0, y: 0 });
  const [noEscaped, setNoEscaped] = useState(false);

  useEffect(() => {
    if (!accepted) return;

    const scriptId = 'tenor-embed-script';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.async = true;
      script.src = 'https://tenor.com/embed.js';
      document.body.appendChild(script);
      return;
    }

    if (window.Tenor) {
      window.Tenor.init();
    }
  }, [accepted]);

  const moveNoButton = (force = false) => {
    if (!noEscaped && !force) return;

    const container = containerRef.current;
    const noButton = noButtonRef.current;
    if (!container || !noButton) return;

    const bounds = container.getBoundingClientRect();
    const noRect = noButton.getBoundingClientRect();
    const yesRect = yesButtonRef.current?.getBoundingClientRect();
    const padding = 16;

    const maxX = Math.max(bounds.width - noRect.width - padding * 2, padding);
    const maxY = Math.max(bounds.height - noRect.height - padding * 2, padding);

    let nextX = padding;
    let nextY = padding;

    const yesRelative = yesRect ? getRelativeRect(yesRect, bounds) : null;

    for (let attempt = 0; attempt < 14; attempt += 1) {
      const candidate = {
        left: padding + Math.random() * maxX,
        top: padding + Math.random() * maxY,
      };
      const candidateRect = {
        left: candidate.left,
        top: candidate.top,
        right: candidate.left + noRect.width,
        bottom: candidate.top + noRect.height,
      };

      if (!yesRelative || !intersects(candidateRect, yesRelative, 28)) {
        nextX = candidate.left;
        nextY = candidate.top;
        break;
      }
    }

    setNoPosition({
      x: clamp(nextX, padding, bounds.width - noRect.width - padding),
      y: clamp(nextY, padding, bounds.height - noRect.height - padding),
    });
  };

  useEffect(() => {
    const handleResize = () => moveNoButton();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [noEscaped]);

  const triggerEscape = () => {
    if (noEscaped) return;
    setNoEscaped(true);
    requestAnimationFrame(() => moveNoButton(true));
  };

  const handlePointerMove = (event) => {
    if (noEscaped) return;
    const noRect = noButtonRef.current?.getBoundingClientRect();
    if (!noRect) return;

    if (distanceToRect(event.clientX, event.clientY, noRect) < 80) {
      triggerEscape();
    }
  };

  const landingContent = useMemo(() => {
    if (accepted) {
      return (
        <section className="celebration">
          <div className="celebration-card">
            <p className="eyebrow">She said yes!</p>
            <h1>Let the happy chaos begin 💖</h1>
            <p className="subtext">
              Thats my Pookie!!! Ill see you at 🔥Ember Kitchen🔥 at 5:30 on Feb 15!
            </p>
            <div className="spotify-embed" aria-hidden="true">
              <iframe
                data-testid="embed-iframe"
                style={{ borderRadius: '12px' }}
                src="https://open.spotify.com/embed/track/2JPLbjOn0wPCngEot2STUS?utm_source=generator"
                width="100%"
                height="152"
                frameBorder="0"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                title="Spotify player"
              ></iframe>
            </div>
            <div className="celebration-media">
              {celebrationMedia.map((item, index) => {
                if (item.type === 'tenor') {
                  return (
                    <figure className="media" key={`tenor-${item.postId}`}>
                      <div
                        className="tenor-gif-embed"
                        data-postid={item.postId}
                        data-share-method={item.shareMethod}
                        data-aspect-ratio={item.aspectRatio}
                        data-width={item.width}
                      >
                        <a href={item.link}>{item.label}</a>
                        <span> from </span>
                        <a href={item.searchLink}>{item.searchLabel}</a>
                      </div>
                    </figure>
                  );
                }

                return (
                  <figure className="media" key={`img-${index}`}>
                    <img src={item.src} alt="Celebration placeholder" />
                  </figure>
                );
              })}
            </div>
          </div>
        </section>
      );
    }

    return (
      <section className="invite" ref={containerRef} onMouseMove={handlePointerMove}>
        <div className="invite-card">
          <p className="eyebrow">a very important question</p>
          <h1>Angela will you be my valentine?</h1>
          <p className="subtext">No pressure. But also a little pressure. 💘</p>
          <div className="actions">
            <button
              className="btn btn-yes"
              ref={yesButtonRef}
              onClick={() => setAccepted(true)}
            >
              Yes
            </button>
            {!noEscaped && (
              <button
                className="btn btn-no btn-no-static"
                ref={noButtonRef}
                onMouseEnter={triggerEscape}
                onFocus={triggerEscape}
                onTouchStart={triggerEscape}
                aria-label="No"
              >
                No
              </button>
            )}
          </div>
        </div>
        {noEscaped && (
          <button
            className="btn btn-no btn-no-floating"
            ref={noButtonRef}
            style={{ transform: `translate(${noPosition.x}px, ${noPosition.y}px)` }}
            onMouseEnter={() => moveNoButton(true)}
            onFocus={() => moveNoButton(true)}
            onTouchStart={() => moveNoButton(true)}
            aria-label="No"
          >
            No
          </button>
        )}
      </section>
    );
  }, [accepted, noEscaped, noPosition.x, noPosition.y]);

  return <main className="app">{landingContent}</main>;
}

export default App;
