import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios"; 
import Header from "../../components/layout/Header";
import Navigation from "../../components/layout/Navigation";
import Footer from "../../components/layout/Footer";
import { API_BASE_URL } from "../../config/apiConfig";
import "./VerifyWriteWeb.css";

const VerifyWriteWeb = () => {
  const isAndroidApp =
    navigator.userAgent.includes("com.example.grunitystep");
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("다회용기");
  const [content, setContent] = useState("");
  const [imageFile, setImageFile] = useState(null); 
  const [previewUrl, setPreviewUrl] = useState(null); 

  useEffect(() => {
    const loginId = localStorage.getItem("mbrid");
    if (!loginId) {
      alert("로그인이 필요한 서비스입니다.");
      navigate("/login");
    }
  }, [navigate]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file); 
      setPreviewUrl(URL.createObjectURL(file)); 
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const loginId = localStorage.getItem("mbrid");

    if (!loginId) {
      alert("로그인 정보가 없습니다. 다시 로그인해 주세요.");
      navigate("/login");
      return;
    }

    const formData = new FormData();
    formData.append("category", category);
    formData.append("title", title);
    formData.append("content", content);
    formData.append("author", loginId);
    
    if (imageFile) {
      formData.append("image", imageFile); 
    }

    try {
      const response = await axios.post(`${API_BASE_URL}/api/verify`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data.success || response.status === 200) {
        alert("인증 게시글이 성공적으로 등록되었습니다!");
        navigate("/verify"); 
      }
    } catch (error) {
      console.error("게시글 업로드 실패:", error);
      alert("서버 연결에 실패했습니다. 백엔드 서버에서 파일 업로드를 지원하는지 확인해 주세요.");
    }
  };

  return (
    <div className="verify-write-page">
      <Header />
      {!isAndroidApp && <Navigation />}

      <main className="write-main-container">
        <header className="write-header">
          <h2>인증 게시글 작성</h2>
          <p>지구를 위한 실천을 공유해 주세요!</p>
        </header>

        <form className="write-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>카테고리</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="다회용기">다회용기</option>
              <option value="이벤트">이벤트</option>
            </select>
          </div>

          <div className="form-group">
            <label>제목</label>
            <input
              type="text"
              placeholder="제목을 입력하세요 (예: 텀블러 사용 인증!)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>이미지 첨부</label>
            <div className="image-upload-wrapper">
              <input type="file" accept="image/*" onChange={handleImageChange} id="file-input" />
              <label htmlFor="file-input" className="file-label">
                이미지 선택
              </label>
              {previewUrl && <img src={previewUrl} alt="미리보기" className="image-preview" />}
            </div>
          </div>

          <div className="form-group">
            <label>내용</label>
            <textarea
              placeholder="내용을 입력해 주세요."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            ></textarea>
          </div>

          <div className="write-actions">
            <button type="button" className="btn-cancel" onClick={() => navigate(-1)}>
              취소
            </button>
            <button type="submit" className="btn-submit">
              완료
            </button>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
};

export default VerifyWriteWeb;