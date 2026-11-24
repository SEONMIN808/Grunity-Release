import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Header from "../../components/layout/Header";
import Navigation from "../../components/layout/Navigation";
import Footer from "../../components/layout/Footer";
import { API_BASE_URL } from "../../config/apiConfig";
import "./VerifyWeb.css";
 
const VerifyWeb = () => {
  const isAndroidApp =
    navigator.userAgent.includes("com.example.grunitystep");
  const navigate = useNavigate();
  const [allPosts, setAllPosts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState("전체");
  const [showMyPosts, setShowMyPosts] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);

  const itemsPerPage = 10;
  const currentUserId = localStorage.getItem("mbrid") || localStorage.getItem("userId");

  useEffect(() => {
    if (!currentUserId) {
      alert("로그인이 필요한 서비스입니다.");
      navigate("/login");
      return;
    }
    fetchPosts();
  }, [currentUserId, navigate]);

  const fetchPosts = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/verify`);
      setAllPosts(response.data);
    } catch (error) {
      console.error("데이터 로딩 실패:", error);
    }
  };

  const handleDelete = async (postId, postAuthor) => {
    if (!currentUserId) {
      alert("로그인 세션이 만료되었습니다. 다시 로그인해주세요.");
      window.location.href = "/login";
      return;
    }

    if (currentUserId !== postAuthor) {
      alert("본인이 작성한 글만 삭제할 수 있습니다.");
      return;
    }

    if (!window.confirm("정말로 이 게시글을 삭제하시겠습니까?")) return;

    try {
      const response = await axios.delete(`${API_BASE_URL}/api/verify/${postId}`, {
        params: { author: currentUserId } 
      });

      if (response.data.success) {
        alert("게시글이 삭제되었습니다.");
        setSelectedPost(null); 
        setAllPosts((prevPosts) => prevPosts.filter(post => post.VRFnum !== postId)); 
      }
    } catch (error) {
      alert("삭제 중 오류가 발생했습니다.");
    }
  };

  const maskId = (id) => {
    if (!id) return "익명";
    if (id.length <= 2) return id;
    return id.slice(0, 2) + "*".repeat(id.length - 2);
  };

  const filteredPosts = allPosts.filter((post) => {
    const isCategoryMatch = selectedCategory === "전체" || post.category === selectedCategory;
    const isMyPostMatch = showMyPosts ? (currentUserId && post.author === currentUserId) : true;
    return isCategoryMatch && isMyPostMatch;
  });

  const totalPages = Math.ceil(filteredPosts.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = filteredPosts.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="notice-page">
      <Header />
      {!isAndroidApp && <Navigation />}

      <main className="notice-main-container">
        <header className="notice-page-header">
          <h2 className="notice-title">인증 게시판</h2>
          <p className="notice-subtitle">인증하고 포인트 받자!</p>
        </header>

        <section className="verify-list-area">
          <div className="verify-list-header">
            <span className="verify-col-category">카테고리</span>
            <span className="verify-col-title">제목</span>
            <span className="verify-col-author">작성자</span>
          </div>

          {currentItems.length > 0 ? (
            currentItems.map((item) => (
              <div key={item.VRFnum} className="verify-row">
                <span className="verify-col-category">
                  <span className={`verify-type-tag ${item.category}`}>
                    {item.category}
                  </span>
                </span>
                <span 
                  className="verify-col-title clickable-title" 
                  onClick={() => setSelectedPost(item)}
                >
                  {item.title}
                </span>
                <span className="verify-col-author">{maskId(item.author)}</span>
              </div>
            ))
          ) : (
            <div className="verify-row no-data" style={{textAlign: 'center', padding: '20px'}}>
              등록된 게시글이 없습니다.
            </div>
          )}
        </section>

        <div className="verify-bottom">
          <button className="verify-btn" onClick={() => navigate("/verify/write")}>
            업로드
          </button>

          <div className="verify-pagination">
            {Array.from({ length: totalPages }, (_, i) => (
              <span
                key={i}
                className={`verify-page-number ${currentPage === i + 1 ? "active" : ""}`}
                onClick={() => setCurrentPage(i + 1)}
              >
                {i + 1}
              </span>
            ))}
          </div>

          <button 
            className={`verify-btn ${showMyPosts ? "active-filter" : ""}`}
            onClick={() => {
              if (!currentUserId) {
                alert("로그인이 필요한 기능입니다.");
                navigate("/login");
                return;
              }
              setShowMyPosts(!showMyPosts);
              setCurrentPage(1);
            }}
          >
            {showMyPosts ? "전체 보기" : "내 인증"}
          </button>
        </div>

        <div className="verify-filter">
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="전체">전체</option>
            <option value="이벤트">이벤트</option>
            <option value="다회용기">다회용기</option>
          </select>
        </div>
      </main>

      {selectedPost && (
        <div className="modal-overlay" onClick={() => setSelectedPost(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-bar">
              <span className={`verify-type-tag-modal ${selectedPost.category}`}>
                {selectedPost.category}
              </span>
              <button className="close-btn" onClick={() => setSelectedPost(null)}>&times;</button>
            </div>
            
            <div className="modal-inner-content">
              <h3 className="modal-title">{selectedPost.title}</h3>
              <div className="modal-info" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>작성자: {maskId(selectedPost.author)}</span>
                
                {currentUserId && currentUserId === selectedPost.author && (
                  <button 
                    className="modal-delete-btn"
                    style={{ backgroundColor: '#ff4d4f', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}
                    onClick={() => handleDelete(selectedPost.VRFnum, selectedPost.author)}
                  >
                    삭제
                  </button>
                )}
              </div>
              <hr className="modal-divider" />
              
              <div className="modal-body">
                {selectedPost.image_url && selectedPost.image_url !== "NULL" && (
                  <div className="modal-image-wrapper">
                    <img 
                      src={`${API_BASE_URL}${selectedPost.image_url}`} 
                      alt="인증 이미지" 
                      className="modal-post-image"
                      onError={(e) => { e.target.parentElement.style.display = 'none'; }}
                    />
                  </div>
                )}
                <p className="modal-text">{selectedPost.content}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default VerifyWeb;