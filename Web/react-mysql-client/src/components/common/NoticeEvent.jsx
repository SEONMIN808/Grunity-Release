import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom"; 
import "./NoticeEvent.css";
import iconClose from "../../assets/icons/expand_circle_down_close.png";
import iconOpen from "../../assets/icons/expand_circle_down_open.png";

const NoticeEvent = () => {
  const navigate = useNavigate();
  const location = useLocation(); 
  const [active, setActive] = useState("notice");

  useEffect(() => {
    if (location.pathname === "/notice") {
      setActive("notice");
    } else if (location.pathname === "/event") {
      setActive("event");
    }
  }, [location.pathname]);

  // 클릭 핸들러 함수
  const handleTabClick = (type) => {
    setActive(type);
    if (type === "notice") {
      navigate("/notice");
    } else if (type === "event") {
      navigate("/event");
    }
  };

  return (
    <div className="notice-event">
      {/* 공지사항 버튼 */}
      <button
        className={`notice-event-item ${
          active === "notice" ? "active" : ""
        }`}
        onClick={() => handleTabClick("notice")}
      >
        <span>공지사항</span>
        <img
          src={active === "notice" ? iconOpen : iconClose}
          alt="toggle icon"
        />
      </button>

      {/* 이벤트 버튼 */}
      <button
        className={`notice-event-item ${
          active === "event" ? "active" : ""
        }`}
        onClick={() => handleTabClick("event")}
      >
        <span>이벤트</span>
        <img
          src={active === "event" ? iconOpen : iconClose}
          alt="toggle icon"
        />
      </button>
    </div>
  );
};

export default NoticeEvent;