const path = require('path');

process.loadEnvFile(path.join(__dirname, '.env'));

const express = require('express');
const mysql = require('mysql');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const app = express();
const port = 4000;

// 미들웨어 설정 
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const uploadDir = 'uploads/';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// multer 상세 설정
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir); 
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname)); 
    }
});
const upload = multer({ storage: storage });

// 1. MySQL 연결 설정
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// 2. DB 연결 
db.connect(err => {
    if (err) {
        console.error('MySQL 연결 실패: ' + err.stack);
        return;
    }
    console.log('MySQL 연결 성공! Connection ID: ' + db.threadId);
});

// 3. 인증 및 마이페이지 기본 API

// --- 로그인 API ---
app.post('/api/login', (req, res) => {
    const { id, pw } = req.body;
    const sql = 'SELECT MBRnum, MBRid, MBRname FROM member WHERE MBRid = ? AND MBRpw = ?';
    
    db.query(sql, [id, pw], (err, result) => {
        if (err) {
            console.error('로그인 쿼리 오류:', err);
            return res.status(500).json({ success: false, message: '서버 오류' });
        }
        if (result.length > 0) {
            res.json({ success: true, message: '로그인 성공', user: result[0] });
        } else {
            res.status(401).json({ success: false, message: '아이디 또는 비밀번호가 틀립니다.' });
        }
    });
});

// --- 회원가입 API ---
app.post('/api/signup', (req, res) => {
    const { id, pw, name } = req.body;
    const MBRemail = req.body.email || `${id}@test.com`; 
    const MBRtel = req.body.tel || '010-0000-0000';
    const MBRaddress = req.body.address || '정보 없음';
    const RGNnum = req.body.rgnNum || 1; 
    const MBRsalt = 'temp_salt'; 
    
    const sql = 'INSERT INTO member (MBRid, MBRpw, MBRname, MBRemail, MBRtel, MBRaddress, RGNnum, MBRsalt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
    
    db.query(sql, [id, pw, name, MBRemail, MBRtel, MBRaddress, RGNnum, MBRsalt], (err, result) => {
        if (err) {
            console.error('회원가입 쿼리 오류:', err);
            return res.status(500).json({ success: false, message: '회원가입 실패: ' + err.message });
        }
        res.status(201).json({ success: true, message: '회원가입 성공' });
    });
});

// --- 마이페이지 회원 정보 조회 API (ID 기반) ---
app.get('/api/member/:id', (req, res) => {
    const userId = req.params.id;
    const sql = 'SELECT MBRnum, MBRid, MBRpw, MBRname, MBRemail, MBRtel, MBRaddress FROM member WHERE MBRid = ?';

    db.query(sql, [userId], (err, result) => {
        if (err) {
            console.error('회원 정보 조회 오류: ' + err);
            return res.status(500).send({ message: '데이터 조회 실패' });
        }
        if (result.length === 0) {
            return res.status(404).send({ message: '해당 사용자를 찾을 수 없습니다.' });
        }
        res.status(200).json(result[0]);
    });
});

// --- 활동 내역 조회 API (MBRnum 기반) ---
app.get('/api/history/:mbrNum', (req, res) => {
    const { mbrNum } = req.params;

    const sql = `
        SELECT 
            PHTnum,
            MBRnum,
            SRRnum,
            RFRnum,
            DNRnum,
            PHTtype,
            PHTpoints,
            PHTbalanceAfter,
            PHTdate
        FROM pointhistory
        WHERE MBRnum = ?
        ORDER BY PHTnum DESC
    `;

    db.query(sql, [mbrNum], (err, result) => {
        if (err) {
            console.error('활동 내역 조회 오류:', err);
            return res.status(500).json({ success: false, message: '데이터 조회 실패' });
        }

        res.status(200).json({
            success: true,
            data: result
        });
    });
});

// 4. 지도 및 장소 관련 API 

// --- 지역 기반 Store 조회 API ---
app.get('/api/store', (req, res) => {
    const { parentRegion, rgnNum } = req.query;
    let sql = `
        SELECT 
            r.RGNnum, r.RGNname, r.RGNparentRegion,
            s.STRnum, s.STRname, s.STRaddress, s.STRtel, s.STRhours, s.STRstatus,
            sl.SLClatitude, sl.SLClongitude,
            MAX(si.SIMurl) AS SIMurl,
            GROUP_CONCAT(DISTINCT st.STGname) AS tags,
            GROUP_CONCAT(DISTINCT sc.SCTname SEPARATOR '|') AS certs
        FROM Region r
        JOIN StoreLocation sl ON r.RGNnum = sl.RGNnum
        JOIN Store s ON sl.SLCnum = s.SLCnum
        LEFT JOIN StoreImage si ON s.STRnum = si.STRnum
        LEFT JOIN StoreTagMap stm ON s.STRnum = stm.STRnum
        LEFT JOIN StoreTag st ON stm.STGnum = st.STGnum
        LEFT JOIN StoreCertMap scm ON s.STRnum = scm.STRnum
        LEFT JOIN StoreCert sc ON scm.SCTnum = sc.SCTnum
        WHERE 1=1
    `;
    const params = [];
    if (parentRegion) { sql += ` AND r.RGNparentRegion = ?`; params.push(parentRegion); }
    if (rgnNum && rgnNum !== "ALL") { sql += ` AND r.RGNnum = ?`; params.push(rgnNum); }
    sql += ` GROUP BY s.STRnum, r.RGNnum, sl.SLCnum`;

    db.query(sql, params, (err, result) => {
        if (err) return res.status(500).json({ message: '조회 실패' });
        res.json(result);
    });
});

// --- 가게 메뉴 조회 API ---
app.get('/api/storemenu/:STRnum', (req, res) => {
    const STRnum = req.params.STRnum;
    const sql = 'SELECT SMNnum, STRnum, SMNname, SMNprice, SMNdescription FROM StoreMenu WHERE STRnum = ? ORDER BY SMNnum';
    db.query(sql, [STRnum], (err, result) => {
        if (err) return res.status(500).json({ message: '조회 실패' });
        res.json(result);
    });
});

// --- 재활용 스팟 조회 API ---
app.get('/api/recyclespot', (req, res) => {
    const { parentRegion, rgnNum } = req.query;
    let sql = `
        SELECT r.RGNnum, r.RGNname, r.RGNparentRegion,
               s.RCSnum, s.RCSname, s.RCSaddress, s.RCSlatitude, s.RCSlongitude, s.RCSdescription
        FROM Region r
        JOIN RecycleSpot s ON r.RGNnum = s.RGNnum
        WHERE 1=1
    `;
    const params = [];
    if (parentRegion) { sql += ` AND r.RGNparentRegion = ?`; params.push(parentRegion); }
    if (rgnNum && rgnNum !== "ALL") { sql += ` AND r.RGNnum = ?`; params.push(rgnNum); }

    db.query(sql, params, (err, result) => {
        if (err) return res.status(500).json({ message: '조회 실패' });
        res.json(result);
    });
});

// --- 지역 필터용 목록 조회 (부모/자식) ---
app.get('/api/regions/parents', (req, res) => {
    const sql = 'SELECT DISTINCT RGNparentRegion FROM Region';
    db.query(sql, (err, result) => {
        if (err) return res.status(500).json({ message: '조회 실패' });
        res.json(result);
    });
});

app.get('/api/regions', (req, res) => {
    const { parentRegion } = req.query;
    const sql = 'SELECT DISTINCT RGNnum, RGNname FROM Region WHERE RGNparentRegion = ?';
    db.query(sql, [parentRegion], (err, result) => {
        if (err) return res.status(500).json({ message: '조회 실패' });
        res.json(result);
    });
});

// --- 가이드라인 조회 API ---
app.get('/api/guideline', (req, res) => {
    const { rgnNum, category } = req.query;
    if (!rgnNum) return res.status(200).json([]);
    const rgnNums = Array.isArray(rgnNum) ? rgnNum : [rgnNum];
    let sql = 'SELECT GLNnum, GLNname, GLNcontent, RGNnum FROM guideline WHERE RGNnum IN (?)';
    let params = [rgnNums];
    if (category && category !== "전체" && category.trim() !== "") {
        sql += ' AND GLNname = ?';
        params.push(category);
    }
    db.query(sql, params, (err, result) => {
        if (err) return res.status(500).json({ message: '데이터 조회 실패' });
        res.status(200).json(result);
    });
});

// --- 5. 만보기 및 리워드 관련 API ---
const lastLogTimeMap = {};

// 안드로이드 요청 URL 패턴(/api/stepstat/:mbrNum/daily)과 일치하도록 경로 수정
app.get('/api/stepstat/:mbrNum/daily', (req, res) => {
    const mbrNum = req.params.mbrNum;
    
    // 한국 시간(KST) 기준 'YYYY-MM-DD' 날짜 생성
    const todayDate = new Date().toLocaleDateString('ko-KR', {
        timeZone: 'Asia/Seoul',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).replace(/\. /g, '-').replace('.', ''); 

    const sql = `
        SELECT m.MBRname, IFNULL(s.SSTtotalSteps, 0) AS SSTtotalSteps, 
               IFNULL(s.SSTtotalDistance, 0) AS SSTtotalDistance,
               IFNULL(s.SSTtotalCalories, 0) AS SSTtotalCalories, 
               IFNULL(s.SSTtotalCarbonReduction, 0) AS SSTtotalCarbonReduction
        FROM member m
        LEFT JOIN StepStat s ON m.MBRnum = s.MBRnum AND s.SSTtype = 1 AND s.SSTstartDate = ?
        WHERE m.MBRnum = ?
    `;
    
    db.query(sql, [todayDate, mbrNum], (err, result) => {
        if (err) {
            console.error('[오늘 자 걸음수 조회 에러]:', err);
            return res.status(500).json({ success: false, message: '서버 에러' });
        }
        
        const data = result.length > 0 ? result[0] : { 
            MBRname: '', 
            SSTtotalSteps: 0, 
            SSTtotalDistance: 0, 
            SSTtotalCalories: 0, 
            SSTtotalCarbonReduction: 0 
        };
        
        res.status(200).json({ success: true, data: data });
    });
});

app.get('/api/reward/:id', (req, res) => {
    const userId = req.params.id;
    const sql = `
        SELECT m.MBRname, IFNULL(p.PWLpoints, 0) AS PWLpoints
        FROM member m
        LEFT JOIN PointWallet p ON m.MBRnum = p.MBRnum
        WHERE m.MBRid = ? ORDER BY p.PWLupdatedAt DESC LIMIT 1
    `;
    db.query(sql, [userId], (err, result) => {
        if (err) return res.status(500).json({ success: false });
        res.status(200).json({ success: true, data: result[0] });
    });
});

// --- 5-1. 걸음 수 및 통계 업데이트 API (안드로이드 SyncWorker / Repository 연동) ---
app.post('/api/stepstat/update', (req, res) => {
    const { mbrNum, steps, distance, calories } = req.body;

    // 1. 데이터 유효성 검사
    if (!mbrNum || steps === undefined) {
        console.log('[걸음수 업데이트] 필수 파라미터 누락');
        return res.status(400).json({ success: false, message: '필수 파라미터가 누락되었습니다.' });
    }

    const carbonReduction = steps * 0.0001; 
    const todayDate = new Date().toLocaleDateString('ko-KR', {
        timeZone: 'Asia/Seoul',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).replace(/\. /g, '-').replace('.', ''); 

    const sstType = 1; //  '일간' 대신 정수형 1 사용
    const now = Date.now();
    const lastTime = lastLogTimeMap[mbrNum] || 0;
    const isFiveMinutesPassed = (now - lastTime) > 5 * 60 * 1000;

    if (isFiveMinutesPassed) {
        console.log(`[서버 수신 - 걸음 수 업데이트] 회원번호: ${mbrNum}, 걸음수: ${steps}, 거리: ${distance}km, 칼로리: ${calories}kcal`);
        lastLogTimeMap[mbrNum] = now;
    }

    // 2. StepStat 테이블에 오늘 날짜 데이터가 이미 있는지 확인 (SSTtype = 1 정수형 조건)
    const checkSql = 'SELECT * FROM StepStat WHERE MBRnum = ? AND SSTstartDate = ? AND SSTtype = ?';
    
    db.query(checkSql, [mbrNum, todayDate, sstType], (err, results) => {
        if (err) {
            console.error('[DB 조회 에러]:', err);
            return res.status(500).json({ success: false, message: '서버 DB 에러' });
        }

        if (results.length > 0) {
            // 이미 존재한다면 업데이트 (Update)
            const updateSql = `
                UPDATE StepStat 
                SET SSTtotalSteps = ?, SSTtotalDistance = ?, SSTtotalCalories = ?, SSTtotalCarbonReduction = ?
                WHERE MBRnum = ? AND SSTstartDate = ? AND SSTtype = ?
            `;
            db.query(updateSql, [steps, distance, calories, carbonReduction, mbrNum, todayDate, sstType], (err) => {
                if (err) {
                    console.error(' [DB 업데이트 에러]:', err);
                    return res.status(500).json({ success: false, message: '업데이트 실패' });
                }
                if (isFiveMinutesPassed) {
                    console.log(`[DB 업데이트 성공] 회원번호 ${mbrNum}의 오늘 걸음 수 갱신 완료 (${steps}걸음)`);
                }
                res.json({ success: true, message: '걸음 수 업데이트 성공' });
            });
        } else {
            // 오늘 기록이 없다면 새로 삽입 (Insert) - SSTtype에 정수 1 삽입 및 SSTendDate 추가
            const insertSql = `
                INSERT INTO StepStat (MBRnum, SSTtype, SSTtotalSteps, SSTtotalDistance, SSTtotalCalories, SSTtotalCarbonReduction, SSTstartDate, SSTendDate)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `;
            db.query(insertSql, [mbrNum, sstType, steps, distance, calories, carbonReduction, todayDate, todayDate], (err) => {
                if (err) {
                    console.error('[DB 삽입 에러]:', err);
                    return res.status(500).json({ success: false, message: '삽입 실패' });
                }
                if (isFiveMinutesPassed) {
                    console.log(`[DB 신규 생성 성공] 회원번호 ${mbrNum}의 오늘 걸음 수 첫 기록 저장 (${steps}걸음)`);
                }
                res.json({ success: true, message: '걸음 수 저장 성공' });
            });
        }
    });
});

// --- 5-2. 주간 통계 조회 API ---
app.get('/api/stepstat/:mbrNum/weekly', (req, res) => {
    const mbrNum = req.params.mbrNum;
    const sql = `
        SELECT SSTstartDate, SSTendDate, SSTtotalSteps, SSTtotalDistance, SSTtotalCalories 
        FROM StepStat 
        WHERE MBRnum = ? AND SSTtype = 1 
        ORDER BY SSTstartDate DESC LIMIT 7
    `;
    db.query(sql, [mbrNum], (err, results) => {
        if (err) {
            console.error('🔥 [주간 통계 조회 에러]:', err);
            return res.status(500).json({ success: false, message: '서버 에러' });
        }
        res.json({ success: true, data: results });
    });
});

// --- 5-3. 월간 통계 조회 API ---
app.get('/api/stepstat/:mbrNum/monthly', (req, res) => {
    const mbrNum = req.params.mbrNum;
    const sql = `
        SELECT SSTstartDate, SSTendDate, SSTtotalSteps, SSTtotalDistance, SSTtotalCalories 
        FROM StepStat 
        WHERE MBRnum = ? AND SSTtype = 1 
        ORDER BY SSTstartDate DESC LIMIT 30
    `;
    db.query(sql, [mbrNum], (err, results) => {
        if (err) {
            console.error('🔥 [월간 통계 조회 에러]:', err);
            return res.status(500).json({ success: false, message: '서버 에러' });
        }
        res.json({ success: true, data: results });
    });
});

// --- 즐겨찾기 조회 ---
app.get('/api/favorite/:id', (req, res) => {
    const id = req.params.id; 
    
    const sql = `
        SELECT 
            s.STRnum, 
            s.STRname, 
            s.STRaddress, 
            s.STRhours,
            s.STRtel,
            s.STRstatus,
            si.SIMurl
        FROM Favorite f
        JOIN member m ON f.MBRnum = m.MBRnum
        JOIN Store s ON f.STRnum = s.STRnum
        LEFT JOIN (
            SELECT STRnum, MIN(SIMurl) AS SIMurl
            FROM StoreImage
            GROUP BY STRnum
        ) si ON s.STRnum = si.STRnum
        WHERE m.MBRid = ? OR m.MBRnum = ?
        ORDER BY f.FAVfavoritedAt DESC
    `;

    db.query(sql, [id, id], (err, result) => {
        if (err) {
            console.error('즐겨찾기 조회 오류:', err);
            return res.status(500).json({ success: false, message: err.message });
        }
        
        res.status(200).json({ success: true, data: result });
    });
});

// 6. 포인트 환급 및 기부 API

// --- 환급 요청 API ---
app.post('/api/refund', (req, res) => {
    const { userId, amount } = req.body;
    if (!userId || !amount || amount <= 0) return res.status(400).json({ success: false, message: '잘못된 요청' });

    db.beginTransaction(err => {
        if (err) return res.status(500).json({ success: false });

        const getPointSql = `SELECT m.MBRnum, p.PWLpoints FROM member m JOIN PointWallet p ON m.MBRnum = p.MBRnum WHERE m.MBRid = ? ORDER BY p.PWLupdatedAt DESC LIMIT 1`;
        db.query(getPointSql, [userId], (err, result) => {
            if (err || result.length === 0) return db.rollback(() => res.status(500).json({ success: false }));
            const { MBRnum, PWLpoints } = result[0];
            if (amount > PWLpoints) return db.rollback(() => res.status(400).json({ success: false, message: '포인트 부족' }));

            const newBalance = PWLpoints - amount;
            db.query(`INSERT INTO PointWallet (MBRnum, PWLpoints) VALUES (?, ?)`, [MBRnum, newBalance], (err) => {
                if (err) return db.rollback(() => res.status(500).json({ success: false }));

                const refundAmount = amount * 0.7; // 70% 환급 예시
                db.query(`INSERT INTO RefundRecord (MBRnum, RFRpoints, RFRrefundAmount, RFRstatus) VALUES (?, ?, ?, 'completed')`, [MBRnum, amount, refundAmount], (err, refundResult) => {
                    if (err) return db.rollback(() => res.status(500).json({ success: false }));

                    db.query(`INSERT INTO PointHistory (MBRnum, RFRnum, PHTtype, PHTpoints, PHTbalanceAfter) VALUES (?, ?, 'refund', ?, ?)`, [MBRnum, refundResult.insertId, -amount, newBalance], (err) => {
                        if (err) return db.rollback(() => res.status(500).json({ success: false }));
                        db.commit(err => {
                            if (err) return db.rollback(() => res.status(500).json({ success: false }));
                            res.json({ success: true, newBalance });
                        });
                    });
                });
            });
        });
    });
});

// --- 기부 요청 API ---
app.post('/api/donate', (req, res) => {
    const { userId, amount, orgName } = req.body;
    if (!userId || !amount || amount <= 0 || !orgName) return res.status(400).json({ success: false, message: '잘못된 요청' });

    db.beginTransaction(err => {
        if (err) return res.status(500).json({ success: false });

        const getPointSql = `SELECT m.MBRnum, p.PWLpoints FROM member m JOIN PointWallet p ON m.MBRnum = p.MBRnum WHERE m.MBRid = ? ORDER BY p.PWLupdatedAt DESC LIMIT 1`;
        db.query(getPointSql, [userId], (err, result) => {
            if (err || result.length === 0) return db.rollback(() => res.status(500).json({ success: false }));
            const { MBRnum, PWLpoints } = result[0];
            if (amount > PWLpoints) return db.rollback(() => res.status(400).json({ success: false, message: '포인트 부족' }));

            const newBalance = PWLpoints - amount;
            db.query(`INSERT INTO PointWallet (MBRnum, PWLpoints) VALUES (?, ?)`, [MBRnum, newBalance], (err) => {
                if (err) return db.rollback(() => res.status(500).json({ success: false }));

                db.query(`INSERT INTO DonateRecord (MBRnum, DNRpoints, DNRorgName, DNRstatus) VALUES (?, ?, ?, 'completed')`, [MBRnum, amount, orgName], (err, donateResult) => {
                    if (err) return db.rollback(() => res.status(500).json({ success: false }));

                    db.query(`INSERT INTO PointHistory (MBRnum, DNRnum, PHTtype, PHTpoints, PHTbalanceAfter) VALUES (?, ?, 'donate', ?, ?)`, [MBRnum, donateResult.insertId, -amount, newBalance], (err) => {
                        if (err) return db.rollback(() => res.status(500).json({ success: false }));
                        db.commit(err => {
                            if (err) return db.rollback(() => res.status(500).json({ success: false }));
                            res.json({ success: true, newBalance });
                        });
                    });
                });
            });
        });
    });
});

// 7. 인증 게시판 관련 API
// --- 인증 게시글 작성 (POST) ---
app.post('/api/verify', upload.single('image'), (req, res) => {
    const { category, title, content, author } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;

    // 카테고리별 포인트
    let rewardPoints = 0;
    if (category === '이벤트') rewardPoints = 50;
    else if (category === '다회용기') rewardPoints = 100;

    db.beginTransaction(err => {
        if (err) return res.status(500).json({ success: false });

        // 1. 사용자 조회
        const getUserSql = 'SELECT MBRnum FROM member WHERE MBRid = ?';

        db.query(getUserSql, [author], (err, userResult) => {
            if (err || userResult.length === 0) {
                return db.rollback(() => res.status(500).json({ success: false }));
            }

            const MBRnum = userResult[0].MBRnum;

            // 2. 게시글 저장
            const insertPostSql = `
                INSERT INTO verify_posts 
                (category, title, content, author, image_url, MBRnum)
                VALUES (?, ?, ?, ?, ?, ?)
            `;

            db.query(insertPostSql, [category, title, content, author, image_url, MBRnum], (err, postResult) => {
                if (err) {
                    return db.rollback(() => res.status(500).json({ success: false }));
                }

                // 3. 현재 포인트 조회
                const getPointSql = `
                    SELECT PWLpoints 
                    FROM PointWallet 
                    WHERE MBRnum = ? 
                    ORDER BY PWLupdatedAt DESC 
                    LIMIT 1
                `;

                db.query(getPointSql, [MBRnum], (err, pointResult) => {
                    if (err) {
                        return db.rollback(() => res.status(500).json({ success: false }));
                    }

                    const currentPoints = pointResult.length > 0 ? pointResult[0].PWLpoints : 0;
                    const newBalance = currentPoints + rewardPoints;

                    // 4. PointWallet 업데이트 (히스토리 방식 INSERT)
                    const insertWalletSql = `
                        INSERT INTO PointWallet (MBRnum, PWLpoints)
                        VALUES (?, ?)
                    `;

                    db.query(insertWalletSql, [MBRnum, newBalance], (err) => {
                        if (err) {
                            return db.rollback(() => res.status(500).json({ success: false }));
                        }

                        // 5. PointHistory 기록
                        const insertHistorySql = `
                            INSERT INTO PointHistory 
                            (MBRnum, PHTtype, PHTpoints, PHTbalanceAfter)
                            VALUES (?, 'accrue', ?, ?)
                        `;

                        db.query(insertHistorySql, [MBRnum, rewardPoints, newBalance], (err) => {
                            if (err) {
                                return db.rollback(() => res.status(500).json({ success: false }));
                            }

                            db.commit(err => {
                                if (err) {
                                    return db.rollback(() => res.status(500).json({ success: false }));
                                }

                                res.json({
                                    success: true,
                                    message: '게시글 등록 + 포인트 적립 완료',
                                    rewardPoints,
                                    newBalance
                                });
                            });
                        });
                    });
                });
            });
        });
    });
});

// --- 인증 게시글 목록 조회 (GET) ---
app.get('/api/verify', (req, res) => {
    const sql = `
        SELECT VRFnum, category, title, content, author, image_url, created_at
        FROM verify_posts
        ORDER BY created_at DESC
    `;

    db.query(sql, (err, result) => {
        if (err) return res.status(500).json({ success: false });
        res.json(result);
    });
});

// --- 인증 게시글 삭제 API (DELETE) ---
app.delete('/api/verify/:id', (req, res) => {
    const postId = req.params.id;
    const author = req.query.author;

    if (!author) {
        return res.status(401).json({ success: false, message: "로그인 필요" });
    }

    // MBRid → MBRnum 변환
    const getUserSql = 'SELECT MBRnum FROM member WHERE MBRid = ?';

    db.query(getUserSql, [author], (err, userResult) => {
        if (err || userResult.length === 0) {
            return res.status(401).json({ success: false });
        }

        const MBRnum = userResult[0].MBRnum;

        const sql = `
            DELETE FROM verify_posts
            WHERE VRFnum = ? AND MBRnum = ?
        `;

        db.query(sql, [postId, MBRnum], (err, result) => {
            if (err) {
                return res.status(500).json({ success: false });
            }

            if (result.affectedRows === 0) {
                return res.status(403).json({ success: false });
            }

            res.json({ success: true });
        });
    });
});

// 8. 지도 페이지 연동용 즐겨찾기 API 추가

// --- 로그인된 사용자의 전체 즐겨찾기(STRnum) 리스트 조회 ---
app.get('/api/favorites/list/:id', (req, res) => {
    const userId = req.params.id; // MBRid

    const sql = `
        SELECT f.STRnum
        FROM Favorite f
        JOIN member m ON f.MBRnum = m.MBRnum
        WHERE m.MBRid = ?
    `;

    db.query(sql, [userId], (err, result) => {
        if (err) {
            console.error('즐겨찾기 리스트 조회 오류:', err);
            return res.status(500).json({ success: false });
        }
        // STRnum만 뽑아서 배열 형태로 프론트에 전달
        const favList = result.map(row => row.STRnum);
        res.json({ success: true, data: favList });
    });
});

// --- 즐겨찾기 토글 (추가/삭제) API ---
app.post('/api/favorite/toggle', (req, res) => {
    const { userId, strNum } = req.body;
    
    if (!userId || !strNum) {
        return res.status(400).json({ success: false, message: '잘못된 요청 파라미터' });
    }

    // 1. MBRid를 통해 MBRnum 찾기
    const getMbrSql = 'SELECT MBRnum FROM member WHERE MBRid = ?';
    
    db.query(getMbrSql, [userId], (err, userResult) => {
        if (err || userResult.length === 0) {
            return res.status(401).json({ success: false, message: '사용자를 찾을 수 없습니다.' });
        }

        const mbrNum = userResult[0].MBRnum;
        
        // 2. 이미 해당 가게가 즐겨찾기에 등록되어 있는지 확인
        const checkFavSql = 'SELECT * FROM Favorite WHERE MBRnum = ? AND STRnum = ?';
        
        db.query(checkFavSql, [mbrNum, strNum], (err, favResult) => {
            if (err) return res.status(500).json({ success: false });

            if (favResult.length > 0) {
                // 데이터가 있다면 (이미 즐겨찾기 됨) -> 삭제 진행
                const delSql = 'DELETE FROM Favorite WHERE MBRnum = ? AND STRnum = ?';
                db.query(delSql, [mbrNum, strNum], (err) => {
                    if (err) return res.status(500).json({ success: false });
                    res.json({ success: true, isFavorite: false, message: '즐겨찾기 취소 완료' });
                });
            } else {
                // 데이터가 없다면 -> 즐겨찾기 추가 진행
                const addSql = 'INSERT INTO Favorite (MBRnum, STRnum) VALUES (?, ?)';
                db.query(addSql, [mbrNum, strNum], (err) => {
                    if (err) return res.status(500).json({ success: false });
                    res.json({ success: true, isFavorite: true, message: '즐겨찾기 추가 완료' });
                });
            }
        });
    });
});

// --- 9. 신체 정보 관련 API (Upsert 통합 버전) ---

// 신체 정보 조회 API
app.get('/api/bodyinfo/:mbrNum', (req, res) => {
    const mbrNum = req.params.mbrNum;
    const sql = 'SELECT * FROM bodyinfo WHERE MBRnum = ? ORDER BY BIFnum DESC LIMIT 1';
    
    db.query(sql, [mbrNum], (err, result) => {
        if (err) {
            console.error('신체 정보 조회 오류:', err);
            return res.status(500).json({ success: false, message: '서버 오류' });
        }
        if (result.length > 0) {
            res.json({ success: true, data: result[0] });
        } else {
            res.json({ success: true, data: null });
        }
    });
});

// 신체 정보 저장/수정 통합 API (Upsert)
app.post('/api/bodyinfo/save', (req, res) => {
    const { MBRnum, BIFheight, BIFweight, BIFage, BIFgender } = req.body;
    
    if (!MBRnum) {
        return res.status(400).json({ success: false, message: '회원 번호가 누락되었습니다.' });
    }

    // 1. 해당 회원의 신체 정보가 이미 존재하는지 확인
    const checkSql = 'SELECT * FROM bodyinfo WHERE MBRnum = ?';
    db.query(checkSql, [MBRnum], (err, results) => {
        if (err) {
            console.error('신체 정보 확인 오류:', err);
            return res.status(500).json({ success: false, message: '서버 오류' });
        }

        if (results.length > 0) {
            // 2-1. 존재하면 Update
            const updateSql = 'UPDATE bodyinfo SET BIFheight = ?, BIFweight = ?, BIFage = ?, BIFgender = ?, BIFupdatedAt = NOW() WHERE MBRnum = ?';
            db.query(updateSql, [BIFheight, BIFweight, BIFage, BIFgender, MBRnum], (err) => {
                if (err) {
                    console.error('신체 정보 수정 오류:', err);
                    return res.status(500).json({ success: false, message: '수정 실패: ' + err.message });
                }
                res.json({ success: true, message: '신체 정보 수정 성공' });
            });
        } else {
            // 2-2. 존재하지 않으면 Insert
            const insertSql = 'INSERT INTO bodyinfo (MBRnum, BIFheight, BIFweight, BIFage, BIFgender, BIFupdatedAt) VALUES (?, ?, ?, ?, ?, NOW())';
            db.query(insertSql, [MBRnum, BIFheight, BIFweight, BIFage, BIFgender], (err) => {
                if (err) {
                    console.error('신체 정보 등록 오류:', err);
                    return res.status(500).json({ success: false, message: '저장 실패: ' + err.message });
                }
                res.json({ success: true, message: '신체 정보 등록 성공' });
            });
        }
    });
});


// --- 10. 목표 설정 관련 API ---

// 현재 목표 조회 API (가장 최근 설정된 목표 기준)
app.get('/api/goal/:mbrNum', (req, res) => {
    const mbrNum = req.params.mbrNum;
    const sql = 'SELECT * FROM goal WHERE MBRnum = ? ORDER BY GOAnum DESC LIMIT 1';

    db.query(sql, [mbrNum], (err, result) => {
        if (err) {
            console.error('목표 조회 오류:', err);
            return res.status(500).json({ success: false, message: '서버 오류' });
        }
        if (result.length > 0) {
            res.json({ success: true, data: result[0] });
        } else {
            res.json({ success: true, data: null });
        }
    });
});

// 목표 설정 저장/수정 API (UNIQUE 제약조건 기반 ON DUPLICATE KEY UPDATE)
app.post('/api/goal/save', (req, res) => {
    // 요청 보낸 키 이름이 대소문자가 달라도 인식하도록 안전하게 바인딩
    const MBRnum = req.body.MBRnum ?? req.body.mbrNum;
    const GOAstepGoal = req.body.GOAstepGoal ?? req.body.goaStepGoal ?? req.body.stepGoal;

    if (!MBRnum || GOAstepGoal === undefined) {
        return res.status(400).json({ success: false, message: '필수 파라미터 누락' });
    }

    // 한국 시간(KST) 기준 날짜 생성 (자정 근처 UTC 날짜 꼬임 방지)
    const offset = new Date().getTimezoneOffset() * 60000;
    const todayDate = new Date(Date.now() - offset).toISOString().slice(0, 10);

    // UNIQUE (MBRnum, GOAdate) 제약조건 덕분에 이 1개의 쿼리로 신규저장/수정이 모두 정상 작동합니다.
    const sql = `
        INSERT INTO goal (MBRnum, GOAdate, GOAstepGoal)
        VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE GOAstepGoal = ?
    `;

    db.query(sql, [MBRnum, todayDate, GOAstepGoal, GOAstepGoal], (err, result) => {
        if (err) {
            console.error('목표 저장/수정 오류:', err);
            return res.status(500).json({ success: false, message: '목표 저장 실패: ' + err.message });
        }
        res.json({ success: true, message: '목표 설정 성공' });
    });
});

// --- Store 검색 API ---
app.get('/api/store/search', (req, res) => {
    // 검색어 공백 제거
    const searchText = String(req.query.q || '').replace(/\s+/g, '');

    if (!searchText) {
        return res.json([]);
    }

    const chars = [...searchText];
    const params = [];

    // 각 글자가 모두 포함되는지 검사
    const makeCondition = (column) => {
        return chars.map((char) => {
            params.push(`%${char}%`);
            return `REPLACE(${column}, ' ', '') LIKE ?`;
        }).join(' AND ');
    };

    const storeNameCondition = makeCondition('s.STRname');
    const menuCondition = makeCondition('sm.SMNname');
    const tagCondition = makeCondition('st2.STGname');
    const certCondition = makeCondition('sc2.SCTname');

    const sql = `
        SELECT
            r.RGNnum,
            r.RGNname,
            r.RGNparentRegion,

            s.STRnum,
            s.STRname,
            s.STRaddress,
            s.STRtel,
            s.STRhours,
            s.STRstatus,

            sl.SLClatitude,
            sl.SLClongitude,

            MAX(si.SIMurl) AS SIMurl,

            GROUP_CONCAT(DISTINCT st.STGname) AS tags,
            GROUP_CONCAT(DISTINCT sc.SCTname SEPARATOR '|') AS certs

        FROM Region r
        JOIN StoreLocation sl
            ON r.RGNnum = sl.RGNnum

        JOIN Store s
            ON sl.SLCnum = s.SLCnum

        LEFT JOIN StoreImage si
            ON s.STRnum = si.STRnum

        LEFT JOIN StoreTagMap stm
            ON s.STRnum = stm.STRnum

        LEFT JOIN StoreTag st
            ON stm.STGnum = st.STGnum

        LEFT JOIN StoreCertMap scm
            ON s.STRnum = scm.STRnum

        LEFT JOIN StoreCert sc
            ON scm.SCTnum = sc.SCTnum

        WHERE
            (
                ${storeNameCondition}

                OR EXISTS (
                    SELECT 1
                    FROM StoreMenu sm
                    WHERE sm.STRnum = s.STRnum
                    AND ${menuCondition}
                )

                OR EXISTS (
                    SELECT 1
                    FROM StoreTagMap stm2
                    JOIN StoreTag st2
                        ON stm2.STGnum = st2.STGnum
                    WHERE stm2.STRnum = s.STRnum
                    AND ${tagCondition}
                )

                OR EXISTS (
                    SELECT 1
                    FROM StoreCertMap scm2
                    JOIN StoreCert sc2
                        ON scm2.SCTnum = sc2.SCTnum
                    WHERE scm2.STRnum = s.STRnum
                    AND ${certCondition}
                )
            )

        GROUP BY
            s.STRnum,
            r.RGNnum,
            r.RGNname,
            r.RGNparentRegion,
            s.STRname,
            s.STRaddress,
            s.STRtel,
            s.STRhours,
            s.STRstatus,
            sl.SLClatitude,
            sl.SLClongitude

        ORDER BY s.STRnum
    `;

    db.query(sql, params, (err, result) => {
        if (err) {
            console.error('Store 검색 오류:', err);
            return res.status(500).json({
                message: '검색 조회 실패'
            });
        }

        res.json(result);
    });
});

// 서버 시작 
app.listen(port, () => {
    console.log(`통합 API 서버가 http://localhost:${port} 에서 실행 중입니다.`);
});