import React, { useState, useEffect } from "react";
import Header from "../../components/layout/Header";
import Navigation from "../../components/layout/Navigation";
import Footer from "../../components/layout/Footer";
import "./RecycleCalenderWeb.css";

const RecycleCalenderWeb = () => {
  const [viewDate, setViewDate] = useState(new Date());
  const [isFormView, setIsFormView] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [userSchedules, setUserSchedules] = useState([]);

  // --- 1. 로그인 여부 및 사용자별 저장된 일정 불러오기 ---
  useEffect(() => {
    const userId = localStorage.getItem("userId");

    if (!userId) {
      // 로그인하지 않은 경우: 일정이 없는 초기 화면 상태 유지
      setUserSchedules([]);
    } else {
      // 로그인한 경우: 해당 유저의 전용 localStorage 키에서 일정 불러오기 (없으면 빈 배열)
      const savedSchedules = JSON.parse(localStorage.getItem(`schedules_${userId}`)) || [];
      setUserSchedules(savedSchedules);
    }
  }, []);

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    category: "생활쓰레기",
    time: "20",
    memo: ""
  });

  const now = new Date();
  const todayDate = now.getDate();
  const todayDay = now.getDay();
  const currentYear = viewDate.getFullYear();
  const currentMonth = viewDate.getMonth();

  const days = ["일", "월", "화", "수", "목", "금", "토"];
  const hours = [17, 18, 19, 20, 21, 22, 23, 0];

  // 월(1), 수(3), 금(5) 판별
  const isDisposalDay = (idx) => idx === 1 || idx === 3 || idx === 5;

  // --- 2. 일정 저장하기 (사용자별로 저장) ---
  const handleSave = (e) => {
    e.preventDefault();
    const userId = localStorage.getItem("userId");
    
    if (!userId) {
      alert("로그인 후 이용 가능합니다.");
      return;
    }

    const selectedDate = new Date(formData.date);
    const newSchedule = {
      id: Date.now(),
      day: selectedDate.getDay(),
      time: parseInt(formData.time),
      category: formData.category,
      memo: formData.memo
    };

    const updatedSchedules = [...userSchedules, newSchedule];
    setUserSchedules(updatedSchedules);
    
    // 유저 아이디를 포함한 키에 저장
    localStorage.setItem(`schedules_${userId}`, JSON.stringify(updatedSchedules));

    setIsFormView(false);
    setFormData({ ...formData, memo: "" });
  };

  // --- 3. 일정 삭제하기 ---
  const handleDelete = (id) => {
    if (window.confirm("정말로 이 일정을 삭제하시겠습니까?")) {
      const userId = localStorage.getItem("userId");
      const updatedSchedules = userSchedules.filter(s => s.id !== id);
      
      setUserSchedules(updatedSchedules);
      setSelectedSchedule(null);

      if (userId) {
        localStorage.setItem(`schedules_${userId}`, JSON.stringify(updatedSchedules));
      }
    }
  };

  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const lastDateOfMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const startOfTodayWeek = new Date(now);
  startOfTodayWeek.setDate(todayDate - todayDay);
  startOfTodayWeek.setHours(0,0,0,0);
  const endOfTodayWeek = new Date(startOfTodayWeek);
  endOfTodayWeek.setDate(startOfTodayWeek.getDate() + 6);

  return (
    <div className="calendar-wrapper">
      <Header />
      <Navigation />
      <div className="calendar-container">
        <aside className="calendar-sidebar">
          <div className="mini-calendar">
            <div className="sidebar-month-title">
              <button onClick={() => setViewDate(new Date(currentYear, currentMonth - 1, 1))}>&lt;</button>
              <h2>{currentMonth + 1}월</h2>
              <button onClick={() => setViewDate(new Date(currentYear, currentMonth + 1, 1))}>&gt;</button>
            </div>
            <div className="calendar-grid-header">
              {days.map(d => <span key={d}>{d}</span>)}
            </div>
            <div className="calendar-grid-content">
              {[...Array(firstDayOfMonth)].map((_, i) => <div key={`e-${i}`} className="day-cell empty"></div>)}
              {[...Array(lastDateOfMonth)].map((_, i) => {
                const dateObj = new Date(currentYear, currentMonth, i + 1);
                const isHighlightWeek = dateObj >= startOfTodayWeek && dateObj <= endOfTodayWeek;
                return (
                  <div key={i} className={`day-cell ${i + 1 === todayDate && currentMonth === now.getMonth() ? "today" : ""} ${isHighlightWeek ? "highlight-week" : ""}`}>
                    {i + 1}
                    {isDisposalDay(dateObj.getDay()) && <div className="disposal-dot"></div>}
                  </div>
                );
              })}
            </div>
          </div>
          <button className="add-schedule-btn" onClick={() => setIsFormView(true)}>일정 등록하기 <span>+</span></button>
        </aside>

        <main className="calendar-content">
          {!isFormView ? (
            <>
              <div className="content-month-title">
                <h3>{currentMonth + 1}월 배출 시간표</h3>
              </div>
             
              <div className="timetable-container">
                <div className="time-labels">
                  <div className="time-label-header">시간</div>
                  {hours.map(h => <div key={h} className="time-label-cell">{h === 0 ? "00:00" : `${h}:00`}</div>)}
                </div>
                <div className="weekly-detail-grid">
                  {days.map((dayName, idx) => (
                    <div key={idx} className={`weekly-column ${todayDay === idx ? "active-day" : ""}`}>
                      <div className="column-header">{dayName}</div>
                      <div className="column-body">
                        {hours.map((h) => {
                          const isOfficialTime = isDisposalDay(idx) && (h >= 18 && h <= 23);
                          return (
                            <div key={h} className={`time-slot ${isOfficialTime ? "official-slot" : ""}`}>
                              {userSchedules
                                .filter((s) => s.day === idx && s.time === h)
                                .map((sched) => (
                                  <div
                                    key={sched.id}
                                    className="user-schedule-block"
                                    onClick={() => setSelectedSchedule(sched)}
                                  >
                                    <span className="pc-text">{sched.category}</span>
                                    <span className="mobile-text">{sched.category.slice(0, 2)}</span>
                                  </div>
                                ))}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="schedule-form-container">
              <div className="content-month-title"><h3>새 배출 일정 등록</h3></div>
              <form className="schedule-form" onSubmit={handleSave}>
                <div className="form-group"><label>날짜</label><input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} /></div>
                <div className="form-group"><label>품목</label>
                  <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}>
                    <option>생활쓰레기</option><option>음식물</option><option>재활용품</option><option>대형폐기물</option>
                  </select>
                </div>
                <div className="form-row">
                   <div className="form-group flex-1"><label>시간</label><select value={formData.time} onChange={(e) => setFormData({...formData, time: e.target.value})}>{hours.map(h => <option key={h} value={h}>{h === 0 ? "00:00" : `${h}:00`}</option>)}</select></div>
                   <div className="form-group flex-2"><label>메모</label><input type="text" value={formData.memo} onChange={(e) => setFormData({...formData, memo: e.target.value})} placeholder="내용 입력" /></div>
                </div>
                <div className="form-actions">
                  <button type="button" className="cancel-btn" onClick={() => setIsFormView(false)}>취소</button>
                  <button type="submit" className="save-btn">저장하기</button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>

      {selectedSchedule && (
        <div className="modal-overlay" onClick={() => setSelectedSchedule(null)}>
          <div className="schedule-detail-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h4>배출 일정 상세</h4>
              <button className="close-x" onClick={() => setSelectedSchedule(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <p><strong>요일:</strong> {days[selectedSchedule.day]}요일</p>
              <p><strong>시간:</strong> {selectedSchedule.time === 0 ? "00:00" : `${selectedSchedule.time}:00`}</p>
              <p><strong>품목:</strong> {selectedSchedule.category}</p>
              <div className="memo-box">
                <strong>메모:</strong>
                <p>{selectedSchedule.memo || "입력된 메모가 없습니다."}</p>
              </div>
            </div>
            <div className="modal-footer">
              <button className="delete-btn" onClick={() => handleDelete(selectedSchedule.id)}>일정 삭제</button>
              <button className="confirm-btn" onClick={() => setSelectedSchedule(null)}>닫기</button>
            </div>
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
};

export default RecycleCalenderWeb;