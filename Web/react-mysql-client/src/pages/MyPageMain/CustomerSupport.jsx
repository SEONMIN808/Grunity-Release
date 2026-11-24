import React, { useState } from "react";

const CustomerSupport = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const faqList = [
    {
      question: "분리배출 포인트는 어떻게 적립하나요?",
      answer: "Grunity 제휴 매장에서 다회용기를 사용하시거나, 앱 내 만보기 목표 걸음 수를 달성하시면 자동으로 포인트가 적립됩니다."
    },
    {
      question: "포인트는 어디에서 사용할 수 있나요?",
      answer: "적립된 포인트는 제휴 매장에서 현금처럼 사용하실 수 있습니다."
    },
    {
      question: "아이디 또는 비밀번호를 잊어버렸어요.",
      answer: "로그인 화면 하단의 '아이디/비밀번호 찾기' 기능을 이용하시거나, 고객센터로 문의 주시면 본인 확인 후 도움을 드립니다."
    }
  ];

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="mypage-content-inner">
      <h2 className="section-title">고객 지원</h2>

      {/* 1. 운영 시간 안내 박스 */}
      <div className="support-info-box">
        <div className="info-row">
          <span className="label">운영 시간</span>
          <span className="value">평일 09:00 ~ 18:00 (주말/공휴일 휴무)</span>
        </div>
        <div className="info-row">
          <span className="label">점심 시간</span>
          <span className="value">12:00 ~ 13:00</span>
        </div>
      </div>

      {/* 2. FAQ 섹션 */}
      <h3 className="section-subtitle-inner">자주 묻는 질문 (FAQ)</h3>
      <div className="info-table faq-table">
        {faqList.map((faq, index) => (
          <div key={index} className={`faq-item ${openIndex === index ? "active" : ""}`}>
            <div className="info-row faq-header" onClick={() => toggleFaq(index)}>
              <span className="value">Q. {faq.question}</span>
              <span className="arrow">{openIndex === index ? "▲" : "▼"}</span>
            </div>
            {openIndex === index && (
              <div className="faq-answer">
                {faq.answer}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* 3. 1:1 문의 버튼 섹션 */}
      <div className="inquiry-section">
        <p className="ready-text">해결되지 않은 궁금한 점이 있으신가요?</p>
        <button className="btn-edit" onClick={() => alert("문의 폼 페이지로 이동합니다.")}>
          1:1 문의하기
        </button>
      </div>
    </div>
  );
};

export default CustomerSupport;