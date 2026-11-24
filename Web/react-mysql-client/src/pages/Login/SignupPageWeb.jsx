import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config/apiConfig";
import "./SignupPageWeb.css";

const SignupPageWeb = () => {
  const [formData, setFormData] = useState({
    userId: "",
    password: "",
    confirmPassword: "",
    userName: "",
  });
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    // 비밀번호 확인 로직
    if (formData.password !== formData.confirmPassword) {
      alert("비밀번호가 일치하지 않습니다.");
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: formData.userId,
          pw: formData.password,
          name: formData.userName,
        }),
      });

      const data = await res.json();

      if (data.success) {
        alert("회원가입이 완료되었습니다! 로그인해 주세요.");
        navigate("/login");
      } else {
        alert(data.message || "회원가입에 실패했습니다.");
      }
    } catch (error) {
      console.error("회원가입 에러:", error);
      alert("서버 연결에 실패했습니다.");
    }
  };

  return (
    <div className="signup-page-container">
      <div className="signup-box">
        <div className="signup-header">
          <h1 className="signup-logo" onClick={() => navigate("/")}>Grunity</h1>
          <p className="signup-subtitle">새로운 그루니티 멤버가 되어주세요</p>
        </div>

        <form className="signup-form" onSubmit={handleSignup}>
          <div className="input-group">
            <label htmlFor="userName">이름</label>
            <input
              id="userName"
              type="text"
              placeholder="실명을 입력하세요"
              value={formData.userName}
              onChange={handleChange}
              required
            />
          </div>
          <div className="input-group">
            <label htmlFor="userId">아이디</label>
            <input
              id="userId"
              type="text"
              placeholder="사용할 아이디를 입력하세요"
              value={formData.userId}
              onChange={handleChange}
              required
            />
          </div>
          <div className="input-group">
            <label htmlFor="password">비밀번호</label>
            <input
              id="password"
              type="password"
              placeholder="비밀번호(8자 이상)"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>
          <div className="input-group">
            <label htmlFor="confirmPassword">비밀번호 확인</label>
            <input
              id="confirmPassword"
              type="password"
              placeholder="비밀번호를 한번 더 입력하세요"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>
          <button type="submit" className="signup-btn">가입하기</button>
        </form>

        <div className="signup-footer">
          <span onClick={() => navigate("/login")}>이미 계정이 있으신가요? 로그인</span>
        </div>
      </div>
    </div>
  );
};

export default SignupPageWeb;