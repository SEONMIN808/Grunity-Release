import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config/apiConfig";
import "./LoginPageWeb.css";

const LoginPageWeb = () => {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(`${API_BASE_URL}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: userId, pw: password }),
      });

      const data = await res.json();

      if (data.success) {
        const mbrId = data.user.MBRid || "";
        const mbrName = data.user.MBRname || "";
        const mbrNum = data.user.MBRnum ?? -1;

        // 1. 웹 브라우저(LocalStorage)에 데이터 저장
        localStorage.setItem("userId", mbrId);
        localStorage.setItem("mbrid", mbrId);
        localStorage.setItem("mbrName", mbrName);
        localStorage.setItem("mbrNum", mbrNum);

        // 2. 안드로이드 앱(WebView) 환경인 경우, 앱의 SharedPreferences에도 저장 요청 및 타이밍 보정
        if (window.Android && typeof window.Android.saveLogin === "function") {
          window.Android.saveLogin(mbrId, mbrName, mbrNum);

          setTimeout(() => {
            window.location.href = "/";
          }, 300);
        } else {
          alert(`${mbrName || mbrId}님, 환영합니다!`);
          window.location.href = "/";
        }
      } else {
        alert("아이디 또는 비밀번호가 틀렸습니다.");
      }
    } catch (error) {
      console.error("로그인 에러:", error);
      alert("서버와 통신 중 오류가 발생했습니다.");
    }
  };

  return (
    <div className="login-page-container">
      <div className="login-box">
        <div className="login-header">
          <h1 className="login-logo" onClick={() => navigate("/")}>
            Grunity
          </h1>
          <p className="login-subtitle">지구를 지키는 작은 걸음</p>
        </div>

        <form className="login-form" onSubmit={handleLogin}>
          <div className="input-group">
            <input
              type="text"
              placeholder="아이디"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              required
            />
          </div>
          <div className="input-group">
            <input
              type="password"
              placeholder="비밀번호"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="login-btn">
            로그인
          </button>
        </form>

        <div className="login-footer">
          <span onClick={() => navigate("/signup")} style={{ cursor: "pointer" }}>
            회원가입
          </span>
          <span className="divider">|</span>
          <span style={{ cursor: "pointer" }}>아이디/비밀번호 찾기</span>
        </div>
      </div>
    </div>
  );
};

export default LoginPageWeb;