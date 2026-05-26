import React, { useState, useEffect, useRef } from 'react';
import { RefreshCw, Play, Info, AlertTriangle, CheckCircle, Trash2, Leaf, Globe2, Award } from 'lucide-react';

// --- 데이터 (분리수거 아이템 목록 - 총 30종으로 대폭 확대!) ---
const TRASH_ITEMS = [
  // 기존 아이템 (15개)
  { id: 1, name: "영수증", type: "general", emoji: "🧾", hint: "영수증은 감열지라는 특수 코팅 종이라서 재활용이 불가능해요. 일반쓰레기!" },
  { id: 2, name: "치킨 뼈", type: "general", emoji: "🍗", hint: "동물의 사료로 쓰일 수 없는 뼈, 가시, 껍데기 등은 모두 일반쓰레기입니다." },
  { id: 3, name: "컵라면 용기(국물 오염)", type: "general", emoji: "🍜", hint: "국물 등으로 오염된 스티로폼/플라스틱 용기는 재활용이 어려워요." },
  { id: 4, name: "깨진 유리컵", type: "general", emoji: "🍷", hint: "깨진 유리는 재활용이 안 되며, 수거 작업자가 다치지 않게 신문지로 싸서 일반쓰레기로 버려야 해요." },
  { id: 5, name: "투명 페트병(라벨 제거)", type: "plastic", emoji: "🚰", hint: "투명 페트병은 고품질 의류 등으로 재탄생하는 훌륭한 자원입니다. (비닐 라벨은 분리!)" },
  { id: 6, name: "뽁뽁이(에어캡)", type: "plastic", emoji: "🫧", hint: "에어캡도 비닐류입니다. 바람을 빼고 비닐/플라스틱류로 배출해 주세요." },
  { id: 7, name: "택배 상자(테이프 제거)", type: "paper", emoji: "📦", hint: "비닐 테이프와 택배 송장을 완전히 제거한 종이 박스만 재활용됩니다." },
  { id: 8, name: "우유팩(세척됨)", type: "paper", emoji: "🥛", hint: "우유팩은 양면이 코팅되어 있어 일반 종이와 섞이면 안 돼요. 가급적 '종이팩'으로 따로 모아주세요." },
  { id: 9, name: "참치캔(세척됨)", type: "can_glass", emoji: "🥫", hint: "내용물을 비우고 물로 헹군 뒤 배출해야 합니다." },
  { id: 10, name: "맥주병", type: "can_glass", emoji: "🍺", hint: "빈용기보증금 대상이므로 마트 등에 반환하거나, 유리병류로 배출해요." },
  { id: 11, name: "상한 귤", type: "food", emoji: "🍊", hint: "동물이 먹을 수 있는 부드러운 과일은 음식물 쓰레기입니다." },
  { id: 12, name: "양파 껍질/마늘 대", type: "general", emoji: "🧅", hint: "양파, 마늘 껍질과 파 뿌리 등은 가축의 소화 능력을 떨어뜨려 일반쓰레기로 버려야 해요." },
  { id: 13, name: "계란 껍데기", type: "general", emoji: "🥚", hint: "알 껍데기는 석회질 성분이라 비료나 사료로 쓸 수 없어 일반쓰레기입니다." },
  { id: 14, name: "사용한 휴지", type: "general", emoji: "🧻", hint: "이물질이 묻은 휴지는 재활용할 수 없어요." },
  { id: 15, name: "플라스틱 빨대", type: "general", emoji: "🥤", hint: "부피가 너무 작고 재질 분류가 어려워 선별장에서 버려집니다. 일반쓰레기로 배출!" },
  
  // 신규 추가 아이템 (15개)
  { id: 16, name: "프링글스 통", type: "general", emoji: "🥫", hint: "종이, 알루미늄, 플라스틱이 합쳐진 복합재질이라 재활용이 불가능해요. 일반쓰레기!" },
  { id: 17, name: "사용한 칫솔", type: "general", emoji: "🪥", hint: "칫솔은 다양한 플라스틱과 고무가 섞여 있어 재활용할 수 없어요." },
  { id: 18, name: "바나나 껍질", type: "food", emoji: "🍌", hint: "바나나 껍질은 부드러워서 동물의 사료로 쓸 수 있어요. 음식물 쓰레기입니다." },
  { id: 19, name: "호두/땅콩 껍질", type: "general", emoji: "🥜", hint: "견과류의 딱딱한 껍질은 동물이 먹을 수 없어 일반쓰레기입니다." },
  { id: 20, name: "젤형 아이스팩", type: "general", emoji: "🧊", hint: "미세플라스틱(고흡수성수지)이 들어간 젤형 아이스팩은 뜯지 말고 종량제 봉투에 버리세요." },
  { id: 21, name: "코팅된 전단지", type: "general", emoji: "📰", hint: "반질반질하게 비닐 코팅된 종이는 물에 녹지 않아 재활용이 안 됩니다." },
  { id: 22, name: "다 쓴 볼펜", type: "general", emoji: "🖊️", hint: "볼펜은 여러 재질이 섞여 있고 분리하기 어려워 일반쓰레기로 버립니다." },
  { id: 23, name: "녹차 티백", type: "general", emoji: "🍵", hint: "티백은 종이, 플라스틱, 찌꺼기가 섞여 있어 분리배출이 어려워요." },
  { id: 24, name: "나무 젓가락", type: "general", emoji: "🥢", hint: "나무 젓가락이나 이쑤시개는 재활용되지 않아요. 일반쓰레기로 쏙!" },
  { id: 25, name: "고추장/된장", type: "general", emoji: "🌶️", hint: "염분이 너무 많은 장류는 동물의 사료나 비료로 쓸 수 없어서 일반쓰레기입니다." },
  { id: 26, name: "오염된 은박지", type: "general", emoji: "🌯", hint: "음식물이 묻어 오염된 알루미늄 호일은 일반쓰레기입니다." },
  { id: 27, name: "화장품 유리병(세척됨)", type: "can_glass", emoji: "🧴", hint: "내용물을 씻어낸 화장품 유리병은 유리류로 분리수거해요." },
  { id: 28, name: "과일 스펀지망", type: "plastic", emoji: "🕸️", hint: "사과나 배를 감싸는 스펀지망은 PE 재질로, 비닐(플라스틱)류로 배출합니다." },
  { id: 29, name: "페트병 뚜껑", type: "plastic", emoji: "🔵", hint: "페트병 뚜껑은 플라스틱(PE/PP)이므로 플라스틱으로 분리해요." },
  { id: 30, name: "종이컵(이물질 없음)", type: "paper", emoji: "☕", hint: "깨끗한 종이컵은 우유팩처럼 '종이팩'이나 종이류로 따로 배출해요." },
];

// 배열을 골고루 섞어주는 전문 알고리즘 (Fisher-Yates Shuffle)
const shuffleArray = (array) => {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
};

// --- 쓰레기통 종류 ---
const BINS = [
  { id: "general", name: "일반쓰레기", color: "bg-gray-600", hover: "hover:bg-gray-500", icon: Trash2 },
  { id: "paper", name: "종이류", color: "bg-emerald-600", hover: "hover:bg-emerald-500", icon: Leaf },
  { id: "plastic", name: "플라스틱/비닐", color: "bg-blue-600", hover: "hover:bg-blue-500", icon: RefreshCw },
  { id: "can_glass", name: "캔/유리", color: "bg-amber-500", hover: "hover:bg-amber-400", icon: Globe2 },
  { id: "food", name: "음식물쓰레기", color: "bg-lime-600", hover: "hover:bg-lime-500", icon: AppleIcon },
];

function AppleIcon(props) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z"/><path d="M10 2c1 .5 2 2 2 5"/>
    </svg>
  )
}

export default function App() {
  const [gameState, setGameState] = useState('intro');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [currentItem, setCurrentItem] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [streak, setStreak] = useState(0);
  
  const itemBagRef = useRef([]);

  // 게임 시작
  const startGame = () => {
    setScore(0);
    setTimeLeft(60);
    setStreak(0);
    setFeedback(null);
    itemBagRef.current = []; // 게임 시작 시 가방 비우기
    pickRandomItem();
    setGameState('playing');
  };

  // 랜덤 아이템 선택 (중복 출제 방지 로직 및 개선된 셔플 적용)
  const pickRandomItem = () => {
    // 가방이 비었으면 모든 아이템을 다시 넣고 '완벽하게' 섞습니다.
    if (itemBagRef.current.length === 0) {
      itemBagRef.current = shuffleArray(TRASH_ITEMS);
    }

    // 가방 맨 위에서 아이템을 하나 꺼냅니다.
    let nextItem = itemBagRef.current.pop();

    setCurrentItem((prev) => {
      // 만약 방금 전까지 풀었던 문제와 똑같은 게 또 나왔다면 (가방 리필 시 우연히 발생 가능)
      if (prev && prev.id === nextItem.id && itemBagRef.current.length > 0) {
        const temp = nextItem;
        nextItem = itemBagRef.current.pop(); // 다른 걸 하나 새로 꺼내고
        itemBagRef.current.unshift(temp); // 중복된 문제는 가방 맨 밑으로 다시 넣습니다.
      }
      return nextItem;
    });
  };

  // 타이머 로직
  useEffect(() => {
    let timer;
    if (gameState === 'playing' && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && gameState === 'playing') {
      setGameState('gameover');
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft]);

  // 분리수거 판별 로직
  const handleSort = (binId) => {
    if (!currentItem || feedback) return; // 피드백이 표시되는 동안 클릭 방지

    if (binId === currentItem.type) {
      // 정답
      const points = 10 + (streak * 2); // 연속 정답 보너스
      setScore((prev) => prev + points);
      setStreak((prev) => prev + 1);
      setFeedback({ type: 'correct', text: `정답! +${points}점` });
    } else {
      // 오답
      setScore((prev) => Math.max(0, prev - 5));
      setStreak(0);
      setFeedback({ type: 'wrong', text: currentItem.hint });
    }

    // 1.5초 후 다음 아이템으로
    setTimeout(() => {
      setFeedback(null);
      pickRandomItem();
    }, 1500);
  };

  // 인트로 화면 컴포넌트
  const IntroScreen = () => (
    <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-8 animate-fade-in">
      <div className="bg-blue-100 p-4 rounded-full inline-block">
        <Globe2 size={64} className="text-blue-600" />
      </div>
      <div>
        <h1 className="text-4xl font-extrabold text-gray-800 mb-2 tracking-tight">Eco-Sorter: 지구를 구하는 분리수거</h1>
        <p className="text-lg text-gray-600 font-medium max-w-lg mx-auto leading-relaxed">
          UN 지속가능발전목표(SDGs) 12번: <strong>지속가능한 소비와 생산</strong>.<br/>
          올바른 분리수거는 자원을 순환시키고 탄소 배출을 줄이는 가장 쉬운 실천입니다.
        </p>
      </div>
      
      <div className="bg-amber-50 rounded-xl p-5 max-w-md w-full border border-amber-200 text-left">
        <h3 className="font-bold flex items-center text-amber-800 mb-2">
          <Info size={20} className="mr-2" /> 게임 규칙
        </h3>
        <ul className="text-sm text-amber-900 space-y-2">
          <li>⏱ <strong>60초</strong> 동안 화면에 나오는 쓰레기를 알맞은 통에 버리세요.</li>
          <li>✅ 정답 시 <strong>+10점</strong> (연속 정답 시 보너스 점수 부여!)</li>
          <li>❌ 오답 시 <strong>-5점</strong> 감점과 함께 올바른 분리배출 팁을 알려줍니다.</li>
          <li>⚠️ 영수증, 컵라면 용기 등 <strong>함정 문제</strong>를 조심하세요!</li>
        </ul>
      </div>

      <button 
        onClick={startGame}
        className="group relative inline-flex items-center justify-center px-8 py-4 font-bold text-white transition-all duration-200 bg-blue-600 font-pj rounded-xl hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600"
      >
        <Play size={24} className="mr-2 group-hover:scale-110 transition-transform" />
        게임 시작하기
      </button>
    </div>
  );

  // 게임 화면 컴포넌트
  const GameScreen = () => (
    <div className="flex flex-col h-full w-full max-w-3xl mx-auto p-4 md:p-6 animate-fade-in">
      {/* 상단 UI (점수, 타이머) */}
      <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center space-x-2">
          <Award size={28} className="text-yellow-500" />
          <div>
            <div className="text-xs text-gray-500 font-bold uppercase tracking-wider">Score</div>
            <div className="text-2xl font-black text-gray-800 leading-none">{score}</div>
          </div>
        </div>
        
        {streak > 1 && (
          <div className="hidden md:block text-orange-500 font-bold animate-bounce">
            {streak} 연속 정답! 🔥
          </div>
        )}

        <div className="flex items-center space-x-2">
          <div>
            <div className="text-xs text-gray-500 font-bold uppercase tracking-wider text-right">Time</div>
            {/* 타이머 깜빡임(animate-pulse) 제거, 색상 변경만 유지 */}
            <div className={`text-2xl font-black leading-none transition-colors duration-300 ${timeLeft <= 10 ? 'text-red-500' : 'text-gray-800'}`}>
              00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}
            </div>
          </div>
        </div>
      </div>

      {/* 쓰레기 아이템 표시 영역 */}
      <div className="flex-grow flex flex-col items-center justify-center relative my-4">
        {feedback && (
          <div className={`absolute top-0 w-full p-4 rounded-xl shadow-lg z-10 flex items-start gap-3 animate-slide-down ${
            feedback.type === 'correct' ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-red-100 text-red-800 border border-red-200'
          }`}>
            {feedback.type === 'correct' ? <CheckCircle className="shrink-0 mt-1" /> : <AlertTriangle className="shrink-0 mt-1" />}
            <span className="font-bold text-lg">{feedback.text}</span>
          </div>
        )}

        {!feedback && currentItem && (
          <div className="text-center animate-fade-in"> {/* pop-in 애니메이션을 부드러운 fade-in으로 변경 */}
            <div className="text-9xl mb-6 drop-shadow-xl select-none hover:scale-105 transition-transform cursor-default">
              {currentItem.emoji}
            </div>
            <h2 className="text-3xl font-extrabold text-gray-800 bg-white px-6 py-2 rounded-full shadow-sm border border-gray-100 inline-block">
              {currentItem.name}
            </h2>
          </div>
        )}
      </div>

      {/* 분리수거통 버튼 영역 */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:flex lg:flex-row gap-3 mt-auto">
        {BINS.map((bin) => (
          <button
            key={bin.id}
            onClick={() => handleSort(bin.id)}
            disabled={feedback !== null}
            className={`${bin.color} ${bin.hover} flex-1 flex flex-col items-center justify-center p-4 rounded-2xl text-white transition-all duration-200 transform hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-md`}
          >
            <bin.icon size={32} className="mb-2 opacity-90" />
            <span className="font-bold text-sm md:text-base tracking-tight">{bin.name}</span>
          </button>
        ))}
      </div>
    </div>
  );

  // 결과 화면 컴포넌트
  const GameOverScreen = () => {
    // 환경 영향 계산 로직 (가상)
    const carbonSaved = (score * 0.12).toFixed(2);
    
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-6 animate-fade-in">
        <div className="bg-green-100 p-5 rounded-full inline-block mb-2">
          <Leaf size={64} className="text-green-600" />
        </div>
        
        <h2 className="text-4xl font-black text-gray-800">게임 종료!</h2>
        
        <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100 w-full max-w-md space-y-4">
          <div className="text-gray-500 font-bold">당신의 최종 점수</div>
          <div className="text-6xl font-black text-blue-600">{score}</div>
          
          <div className="pt-4 border-t border-gray-100 mt-4">
            <div className="text-sm text-gray-500 font-bold mb-2">🌱 분리수거로 이뤄낸 변화</div>
            <p className="text-gray-700 bg-green-50 p-4 rounded-xl text-left leading-relaxed">
              정확한 분리배출을 통해 약 <strong>{carbonSaved}kg</strong>의 온실가스 감축 효과를 냈습니다! (가상 수치)<br/><br/>
              우리의 작은 실천이 모여 <strong>SDGs 12번 목표(책임 있는 소비와 생산)</strong>를 달성하고 기후위기를 막을 수 있습니다.
            </p>
          </div>
        </div>

        <button 
          onClick={startGame}
          className="inline-flex items-center justify-center px-8 py-4 font-bold text-white transition-all duration-200 bg-gray-800 rounded-xl hover:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 mt-6"
        >
          <RefreshCw size={20} className="mr-2" />
          다시 도전하기
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-gray-900 selection:bg-blue-200 flex flex-col">
      {/* 커스텀 애니메이션 스타일 */}
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideDown { from { transform: translateY(-10px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        /* 기존에 과했던 popIn 애니메이션 제거 */
        .animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
        .animate-slide-down { animation: slideDown 0.3s ease-out forwards; }
      `}</style>

      {/* 헤더 네비게이션 */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center space-x-2 cursor-pointer" onClick={() => setGameState('intro')}>
          <Globe2 className="text-blue-600" />
          <span className="font-black text-xl tracking-tight text-gray-800">Eco-Sorter</span>
        </div>
        <div className="flex items-center space-x-4">
          <span className="hidden sm:inline-block text-sm font-bold bg-blue-50 text-blue-700 px-3 py-1 rounded-full border border-blue-200">
            SDGs 12
          </span>
          <a href="https://sdgs.un.org/goals" target="_blank" rel="noreferrer" className="text-sm font-medium text-gray-500 hover:text-gray-800 transition-colors">
            SDGs란?
          </a>
        </div>
      </header>

      {/* 메인 콘텐츠 영역 */}
      <main className="flex-grow flex flex-col h-[calc(100vh-73px)] overflow-hidden">
        {gameState === 'intro' && IntroScreen()}
        {gameState === 'playing' && GameScreen()}
        {gameState === 'gameover' && GameOverScreen()}
      </main>
    </div>
  );
}