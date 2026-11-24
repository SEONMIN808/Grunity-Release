import { useState, useEffect } from "react";
import "./DonationWeb.css";
import SubHeader from "../../components/layout/SubHeader";
import { API_BASE_URL } from "../../config/apiConfig";

import chorogImg from "../../assets/images/ChorogUsanforchildren.png";
import goodImg from "../../assets/images/GoodNeighbors.png";
import greenImg from "../../assets/images/K-GreenFoundation.png";
import wwfImg from "../../assets/images/WWF.png";

const DonationWeb = () => {
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [amount, setAmount] = useState("");
  const [currentPoint, setCurrentPoint] = useState(0);

  const userId = localStorage.getItem("userId");

  // 보유 포인트 조회
  useEffect(() => {
    if (!userId) return;

    const fetchPoint = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/reward/${userId}`);
        const data = await res.json();

        if (data.success) {
          setCurrentPoint(data.data.PWLpoints);
        }
      } catch (err) {
        console.error("포인트 조회 실패", err);
      }
    };

    fetchPoint();
  }, [userId]);

  const organizations = [
    { id: 1, name: "환경재단", desc: "환경 보호 활동", img: greenImg },
    { id: 2, name: "초록우산", desc: "아동 지원", img: chorogImg },
    { id: 3, name: "WWF", desc: "야생동물 보호", img: wwfImg },
    { id: 4, name: "굿네이버스", desc: "국제 구호 활동", img: goodImg },
  ];

  const handleDonate = async () => {
    if (!selectedOrg) {
      alert("기부할 기관을 선택하세요.");
      return;
    }
    if (!amount || amount <= 0) {
      alert("금액을 입력하세요.");
      return;
    }

    if (amount > currentPoint) {
      alert("보유 포인트보다 많습니다.");
      return;
    }

    const confirmDonate = window.confirm(
      `${selectedOrg.name}에 ${amount} 포인트 기부하시겠습니까?`
    );

    if (!confirmDonate) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/donate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
          amount,
          orgName: selectedOrg.name,
        }),
      });

      const data = await res.json();

      if (data.success) {
        alert("기부 완료!");

        // 포인트 갱신
        setCurrentPoint(data.newBalance);
        setAmount("");
        setSelectedOrg(null);
      } else {
        alert(data.message || "기부 실패");
      }
    } catch (err) {
      console.error(err);
      alert("서버 오류");
    }
  };

  return (
    <>
      <SubHeader title="기부하기" />

      <div className="donation-page">
        <h2>기부하기</h2>

        <div className="org-list">
          {organizations.map((org) => (
            <div
              key={org.id}
              className={`org-card ${
                selectedOrg?.id === org.id ? "selected" : ""
              }`}
              onClick={() => setSelectedOrg(org)}
            >
              <div className="org-image">
                <img src={org.img} alt={org.name} />
              </div>

              <div className="org-info">
                <h3>{org.name}</h3>
                <p>{org.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="donation-input">
          <input
            type="number"
            placeholder="기부할 포인트 입력"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
          />

          <p className="current-point">
            현재 보유 포인트: {currentPoint.toLocaleString()}
          </p>
        </div>

        <button className="donate-btn" onClick={handleDonate}>
          기부하기
        </button>
      </div>
    </>
  );
};

export default DonationWeb;