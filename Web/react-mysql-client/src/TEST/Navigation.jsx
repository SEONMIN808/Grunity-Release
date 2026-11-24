import { useNavigate, useLocation } from "react-router-dom"; // 🟢 [내 수정분] useLocation 추가
import "./Navigation.css";

const NAV_ITEMS = [
  { name: "Grunity", path: "/" },
  { name: "분리배출", path: "/recycle" },
  { name: "다회용기", path: "/reuse" },
  { name: "만보기", path: "/step" },
  { name: "내 메뉴", path: "/mypage" }, // 🟢 [내 수정분] 이름과 경로를 매칭
];

const Navigation = () => {
  const navigate = useNavigate();
  const location = useLocation(); // 🟢 [내 수정분] 현재 브라우저의 주소를 가져옴

  // 🟢 [내 수정분] 클릭 시 페이지 이동 핸들러
  const handleNavClick = (path) => {
    navigate(path);
  };

  return (
    <nav className="nav">
      <div className="nav-spacer left" />

      {NAV_ITEMS.map((item) => (
        <button
          key={item.name}
          /* 🟢 [내 수정분] 현재 주소(location.pathname)가 버튼의 경로와 일치하면 active 클래스 적용 */
          className={`nav-item ${location.pathname === item.path ? "active" : ""}`}
          onClick={() => handleNavClick(item.path)}
        >
          {item.name}
        </button>
      ))}

      <div className="nav-spacer right" />
    </nav>
  );
};

export default Navigation;