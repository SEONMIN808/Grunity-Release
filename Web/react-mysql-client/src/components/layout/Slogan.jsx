import { useState, useRef } from "react";
import "./Slogan.css";

import Slogan1 from "../../assets/images/Slogan1.png";
import Slogan2 from "../../assets/images/Slogan2.jpg";
import Slogan3 from "../../assets/images/Slogan3.jpg";
import Slogan4 from "../../assets/images/Slogan4.jpg";

import GrunityLogo from "../../assets/icons/grunity_ic_long.png";

const slogans = [
  { image: Slogan1 },
  { image: Slogan2 },
  { image: Slogan3 },
  { image: Slogan4 },
];

const Slogan = () => {
  const [current, setCurrent] = useState(0);
  const startX = useRef(0);
  const isDragging = useRef(false);

  const handleStart = (x) => {
    startX.current = x;
    isDragging.current = true;
  };

  const handleEnd = (x) => {
    if (!isDragging.current) return;

    const diff = startX.current - x;
    const threshold = window.innerWidth * 0.2; // 20% 이상 드래그해야 넘어감

    if (diff > threshold && current < slogans.length - 1) {
      setCurrent(current + 1);
    } else if (diff < -threshold && current > 0) {
      setCurrent(current - 1);
    }

    isDragging.current = false;
  };

  return (
    <section className="slogan-wrapper">
      <div
        className="slogan-slider"
        style={{ transform: `translateX(-${current * 100}vw)` }}
        onMouseDown={(e) => handleStart(e.clientX)}
        onMouseUp={(e) => handleEnd(e.clientX)}
        onMouseLeave={(e) => handleEnd(e.clientX)}
        onTouchStart={(e) => handleStart(e.touches[0].clientX)}
        onTouchEnd={(e) => handleEnd(e.changedTouches[0].clientX)}
      >
        {slogans.map((item, index) => (
          <div
            key={index}
            className="slogan-slide"
            style={{ backgroundImage: `url(${item.image})` }}
          >
            {index === 0 && (
              <>
                <div className="slogan-text">
                  <p>
                    한<br />
                    그루의<br />
                    나무에서<br />
                    시작되는<br />
                    변화,
                  </p>
                </div>

                <img
                  src={GrunityLogo}
                  alt="Grunity Logo"
                  className="slogan-logo"
                />
              </>
            )}
          </div>
        ))}
      </div>

      {/* 페이지 점 */}
      <div className="slogan-dots">
        {slogans.map((_, index) => (
          <span
            key={index}
            className={`dot ${current === index ? "active" : ""}`}
            onClick={() => setCurrent(index)}
          />
        ))}
      </div>

      {/* 페이지 숫자 */}
      <div className="slogan-page">
        {current + 1}/4
      </div>
    </section>
  );
};

export default Slogan;
