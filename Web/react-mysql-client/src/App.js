import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// 1. 페이지 컴포넌트 임포트
import GrunityMainWeb from "./pages/GrunityMain/GrunityMainWeb";
import MyPageMainWeb from "./pages/MyPageMain/MyPageMainWeb"; 
import RecycleMainWeb from "./pages/RecycleMain/RecycleMainWeb";
import RecycleCalenderWeb from "./pages/RecycleCalender/RecycleCalenderWeb";
import RecycleGuideline from "./pages/RecycleGuideline/RecycleGuideline";
import StebMainWeb from "./pages/StebMain/StebMainWeb"; 
import RecycleSpotMapWeb from "./pages/RecycleSpotMap/RecycleSpotMapWeb";
import ReuseStoreMapWeb from "./pages/ReuseStoreMap/ReuseStoreMapWeb";
import NoticePageWeb from "./pages/Notice/NoticePageWeb";
import EventPageWeb from "./pages/Event/EventPageWeb";
import LoginPageWeb from "./pages/Login/LoginPageWeb";
import SignupPageWeb from "./pages/Login/SignupPageWeb";
import NotificationPage from "./pages/NotificationPage/NotificationPage";
import DonationWeb from "./pages/RewardDetails/DonationWeb";
import RefundWeb from "./pages/RewardDetails/RefundWeb";
import VerifyWeb from "./pages/RewardDetails/VerifyWeb";
import VerifyWriteWeb from './pages/RewardDetails/VerifyWriteWeb';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        
        {/* 1. 기본 경로 (메인 페이지) */}
        <Route path="/" element={<GrunityMainWeb />} />
        
        {/* 2. 마이페이지 경로 */}
        <Route path="/mypage" element={<MyPageMainWeb />} />

        {/* 3. 분리배출 메인 경로 */}
        <Route path="/recycle" element={<RecycleMainWeb />} />

        {/* 4. 분리배출 하위 메뉴 경로 */}
        <Route path="/recycle/map" element={<RecycleSpotMapWeb />} />
        <Route path="/recycle/guideline" element={<RecycleGuideline />} />
        <Route path="/recycle/calendar" element={<RecycleCalenderWeb />} />

        {/* 5. 만보기 경로 */}
        <Route path="/step" element={<StebMainWeb />} />

        {/* 6. 다회용기 경로 */}
        <Route path="/reuse" element={<ReuseStoreMapWeb />} />

        {/* 7. 공지사항/이벤트 경로 및 알림 페이지  */}
        <Route path="/notice" element={<NoticePageWeb />} />
        <Route path="/event" element={<EventPageWeb />} />
        <Route path="/notifications" element={<NotificationPage />} />

        {/* 8. 로그인 및 회원가입 경로 */}
        <Route path="/login" element={<LoginPageWeb />} />
        <Route path="/signup" element={<SignupPageWeb />} />

        {/* 9. 리워드 인증 및 환급, 기부 경로 */}
        <Route path="/donation" element={<DonationWeb />} />
        <Route path="/refund" element={<RefundWeb />} />
        <Route path="/verify" element={<VerifyWeb />} />
        <Route path="/verify/write" element={<VerifyWriteWeb />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;