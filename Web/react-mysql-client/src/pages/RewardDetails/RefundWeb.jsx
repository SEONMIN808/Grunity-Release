import { useState, useEffect } from "react";
import "./RefundWeb.css";
import SubHeader from "../../components/layout/SubHeader";
import { API_BASE_URL } from "../../config/apiConfig";

const RefundWeb = () => {
  const [currentPoint, setCurrentPoint] = useState(0);
  const [amount, setAmount] = useState("");

  const userId = localStorage.getItem("userId");

  // 포인트 조회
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

  const handleRefund = async () => {
    if (!amount || amount <= 0) {
      alert("환급 금액을 입력하세요.");
      return;
    }

    if (amount > currentPoint) {
      alert("보유 포인트보다 많습니다.");
      return;
    }

    const confirmRefund = window.confirm(
      `${amount} 포인트를 환급하시겠습니까?`
    );

    if (!confirmRefund) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/refund`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          userId,
          amount
        })
      });

      const data = await res.json();

      if (data.success) {
        alert("환급 완료");
        setCurrentPoint(data.newBalance); // 즉시 반영
        setAmount("");
      } else {
        alert(data.message || "환급 실패");
      }

    } catch (err) {
      console.error(err);
      alert("서버 오류");
    }
  };

  return (
    <>
      <SubHeader title="환급하기" />

      <div className="refund-page">
        <h2>환급하기</h2>

        <div className="point-box">
          현재 보유 포인트:{" "}
          <strong>{currentPoint.toLocaleString()}</strong>
        </div>

        <input
          type="number"
          placeholder="환급할 포인트 입력"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
        />

        <button className="refund-btn" onClick={handleRefund}>
          환급하기
        </button>
      </div>
    </>
  );
};

export default RefundWeb;