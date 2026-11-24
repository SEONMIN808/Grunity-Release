import React, { useState } from "react";
import "./NotificationPage.css";
import SubHeader from "../../components/layout/SubHeader";

const NotificationPage = () => {
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "공지사항",
      message: "새로운 업데이트가 적용되었습니다.",
      time: "방금 전",
      read: false,
    },
    {
      id: 2,
      title: "포인트 적립",
      message: "10P가 적립되었습니다.",
      time: "5분 전",
      read: false,
    },
    {
      id: 3,
      title: "이벤트",
      message: "친환경 캠페인 참여해보세요!",
      time: "1시간 전",
      read: true,
    },
    {
      id: 4,
      title: "수거 일정 안내",
      message: "월요일 22:00, 생활쓰레기 배출\n메모: 박스 위주로 배출",
      time: "3시간 전",
      read: false,
    },
  ]);

  const handleRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, read: true } : n
      )
    );
  };

  return (
    <>
      <SubHeader title="알림" />

      <div className="notification-page">
        <div className="notification-list">
          {notifications.length === 0 ? (
            <div className="notification-empty">알림이 없습니다</div>
          ) : (
            notifications.map((item) => (
              <div
                key={item.id}
                className={`notification-card ${item.read ? "read" : ""}`}
                onClick={() => handleRead(item.id)}
              >
                <div className="notification-card-header">
                  <span className="notification-card-title">{item.title}</span>
                  <span className="notification-card-time">{item.time}</span>
                </div>

                <div className="notification-card-message">
                  {item.message.split("\n").map((line, idx) => (
                    <div key={idx}>{line}</div>
                  ))}
                </div>

                {!item.read && <div className="notification-dot" />}
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default NotificationPage;