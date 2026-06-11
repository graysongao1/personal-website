import { useEffect, useRef, useState } from 'react';
import './App.css';

function Globe() {
  const [rotation, setRotation] = useState({ x: -14, y: 28 });
  const dragRef = useRef(null);

  useEffect(() => {
    let animationFrame;

    const animate = () => {
      if (!dragRef.current) {
        setRotation((current) => ({
          ...current,
          y: current.y + 0.08,
        }));
      }

      animationFrame = requestAnimationFrame(animate);
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, []);

  const startDrag = (event) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      rotation,
    };
  };

  const drag = (event) => {
    if (!dragRef.current) {
      return;
    }

    const deltaX = event.clientX - dragRef.current.startX;
    const deltaY = event.clientY - dragRef.current.startY;

    setRotation({
      x: Math.max(-70, Math.min(70, dragRef.current.rotation.x - deltaY * 0.3)),
      y: dragRef.current.rotation.y + deltaX * 0.3,
    });
  };

  const stopDrag = (event) => {
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
    }
  };

  return (
    <div className="globe-wrap" aria-hidden="true">
      <div
        className="globe"
        onPointerDown={startDrag}
        onPointerMove={drag}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        style={{
          transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
        }}
      >
        <span className="globe-shine" />
        <span className="continent continent-one" />
        <span className="continent continent-two" />
        <span className="continent continent-three" />
        <span className="continent continent-four" />
        <span className="orbit orbit-one" />
        <span className="orbit orbit-two" />
        <span className="orbit orbit-three" />
        <span className="meridian meridian-one" />
        <span className="meridian meridian-two" />
        <span className="meridian meridian-three" />
      </div>
    </div>
  );
}

function usePath() {
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname);

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (nextPath) => (event) => {
    event.preventDefault();
    window.history.pushState({}, '', nextPath);
    setPath(nextPath);
  };

  return { path, navigate };
}

function App() {
  const { path, navigate } = usePath();
  const isAboutPage = path === '/about';

  return (
    <div className="App" data-page={isAboutPage ? 'about' : 'home'}>
      <Globe />

      <a
        className="top-link"
        href={isAboutPage ? '/' : '/about'}
        onClick={navigate(isAboutPage ? '/' : '/about')}
      >
        {isAboutPage ? 'home' : 'about'}
      </a>

      <main className="page">
        {isAboutPage ? (
          <section className="about-page">
            <h1>about grayson gao</h1>
            <p>
              Placeholder about page. Add your background, interests, projects,
              links, and anything else you want visitors to know later.
            </p>
          </section>
        ) : (
          <section className="home-page" aria-label="Homepage">
            <h1>grayson gao</h1>
          </section>
        )}
      </main>

      <footer className="footer">
        <p>&copy; 2026 grayson gao</p>
      </footer>
    </div>
  );
}

export default App;
