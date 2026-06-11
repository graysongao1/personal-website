import { useEffect, useRef, useState } from 'react';
import './App.css';

const LAND_MASSES = [
  [
    [-166, 56],
    [-132, 70],
    [-95, 58],
    [-72, 44],
    [-82, 24],
    [-108, 17],
    [-126, 36],
    [-148, 46],
  ],
  [
    [-82, 12],
    [-58, 6],
    [-46, -18],
    [-56, -52],
    [-72, -34],
  ],
  [
    [-14, 36],
    [20, 58],
    [64, 56],
    [116, 45],
    [148, 26],
    [120, 4],
    [76, 12],
    [42, 26],
    [12, 10],
    [-10, 22],
  ],
  [
    [-18, 32],
    [30, 34],
    [50, 4],
    [32, -34],
    [12, -36],
    [-8, -4],
  ],
  [
    [112, -12],
    [154, -20],
    [146, -42],
    [116, -36],
  ],
  [
    [-72, 66],
    [-42, 82],
    [-24, 72],
    [-50, 60],
  ],
];

const toRadians = (degrees) => (degrees * Math.PI) / 180;

function Globe() {
  const canvasRef = useRef(null);
  const rotationRef = useRef({ x: -12, y: -35 });
  const dragRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    let frame;

    const project = (longitude, latitude, radius, center) => {
      const lat = toRadians(latitude);
      const lon = toRadians(longitude);
      const rotX = toRadians(rotationRef.current.x);
      const rotY = toRadians(rotationRef.current.y);

      const baseX = Math.cos(lat) * Math.sin(lon);
      const baseY = Math.sin(lat);
      const baseZ = Math.cos(lat) * Math.cos(lon);

      const rotatedX = baseX * Math.cos(rotY) + baseZ * Math.sin(rotY);
      const rotatedZ = -baseX * Math.sin(rotY) + baseZ * Math.cos(rotY);
      const rotatedY = baseY * Math.cos(rotX) - rotatedZ * Math.sin(rotX);
      const depth = baseY * Math.sin(rotX) + rotatedZ * Math.cos(rotX);

      return {
        x: center + rotatedX * radius,
        y: center - rotatedY * radius,
        visible: depth > 0,
      };
    };

    const drawPolyline = (points, color, width) => {
      context.strokeStyle = color;
      context.lineWidth = width;
      context.beginPath();

      let active = false;

      points.forEach((point) => {
        if (!point.visible) {
          active = false;
          return;
        }

        if (!active) {
          context.moveTo(point.x, point.y);
          active = true;
          return;
        }

        context.lineTo(point.x, point.y);
      });

      context.stroke();
    };

    const draw = () => {
      const size = 900;
      const ratio = window.devicePixelRatio || 1;

      canvas.width = size * ratio;
      canvas.height = size * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, size, size);

      const center = size / 2;
      const radius = 330;

      context.save();
      context.beginPath();
      context.arc(center, center, radius, 0, Math.PI * 2);
      context.clip();

      const ocean = context.createRadialGradient(
        center - 120,
        center - 130,
        30,
        center,
        center,
        radius
      );
      ocean.addColorStop(0, '#6fc7ff');
      ocean.addColorStop(0.35, '#0d75c9');
      ocean.addColorStop(1, '#031a42');
      context.fillStyle = ocean;
      context.fillRect(center - radius, center - radius, radius * 2, radius * 2);

      LAND_MASSES.forEach((mass) => {
        const points = mass
          .map(([longitude, latitude]) => project(longitude, latitude, radius, center))
          .filter((point) => point.visible);

        if (points.length < 3) {
          return;
        }

        context.beginPath();
        context.moveTo(points[0].x, points[0].y);
        points.slice(1).forEach((point) => context.lineTo(point.x, point.y));
        context.closePath();
        context.fillStyle = 'rgba(75, 173, 116, 0.86)';
        context.fill();
        context.strokeStyle = 'rgba(172, 239, 190, 0.22)';
        context.lineWidth = 2;
        context.stroke();
      });

      for (let latitude = -60; latitude <= 60; latitude += 30) {
        const points = [];
        for (let longitude = -180; longitude <= 180; longitude += 3) {
          points.push(project(longitude, latitude, radius, center));
        }
        drawPolyline(points, 'rgba(218, 242, 255, 0.16)', 1.5);
      }

      for (let longitude = -150; longitude <= 180; longitude += 30) {
        const points = [];
        for (let latitude = -85; latitude <= 85; latitude += 3) {
          points.push(project(longitude, latitude, radius, center));
        }
        drawPolyline(points, 'rgba(218, 242, 255, 0.14)', 1.3);
      }

      const shade = context.createRadialGradient(
        center - 120,
        center - 120,
        120,
        center,
        center,
        radius
      );
      shade.addColorStop(0, 'rgba(255, 255, 255, 0.18)');
      shade.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
      shade.addColorStop(1, 'rgba(0, 0, 0, 0.62)');
      context.fillStyle = shade;
      context.fillRect(center - radius, center - radius, radius * 2, radius * 2);

      context.restore();

      context.beginPath();
      context.arc(center, center, radius, 0, Math.PI * 2);
      context.strokeStyle = 'rgba(170, 220, 255, 0.28)';
      context.lineWidth = 2;
      context.stroke();

      context.beginPath();
      context.arc(center, center, radius + 18, 0, Math.PI * 2);
      context.strokeStyle = 'rgba(73, 166, 255, 0.22)';
      context.lineWidth = 18;
      context.stroke();
    };

    const animate = () => {
      if (!dragRef.current) {
        rotationRef.current.y += 0.08;
      }

      draw();
      frame = requestAnimationFrame(animate);
    };

    animate();

    return () => cancelAnimationFrame(frame);
  }, []);

  const startDrag = (event) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      rotation: { ...rotationRef.current },
    };
  };

  const drag = (event) => {
    if (!dragRef.current) {
      return;
    }

    const deltaX = event.clientX - dragRef.current.startX;
    const deltaY = event.clientY - dragRef.current.startY;

    rotationRef.current = {
      x: Math.max(-70, Math.min(70, dragRef.current.rotation.x - deltaY * 0.3)),
      y: dragRef.current.rotation.y + deltaX * 0.3,
    };
  };

  const stopDrag = (event) => {
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
    }
  };

  return (
    <div className="globe-wrap">
      <canvas
        ref={canvasRef}
        className="globe-canvas"
        onPointerDown={startDrag}
        onPointerMove={drag}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        aria-label="Draggable animated globe"
      />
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
            <h1>About Grayson Gao</h1>
            <p>
              Placeholder about page. Add your background, interests, projects,
              links, and anything else you want visitors to know later.
            </p>
          </section>
        ) : (
          <section className="home-page" aria-label="Homepage">
            <h1>Grayson Gao</h1>
          </section>
        )}
      </main>

      <footer className="footer">
        <p>&copy; 2026 Grayson Gao</p>
      </footer>
    </div>
  );
}

export default App;
