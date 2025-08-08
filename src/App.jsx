import React, { useState, useEffect, useRef } from 'react';

// --- Mock Data (백엔드에서 올 데이터 예시) ---
const mockTeacherData = {
  lowEngagementTopics: [
    { topic: "전문가 시스템 (Expert Systems)", percentage: 65 },
    { topic: "관계형 데이터베이스 정규화", percentage: 52 },
    { topic: "알고리즘 시간 복잡도", percentage: 48 },
  ],
  lowEngagementTimes: [
    { time: "학습 후반 (40분 이후)", percentage: 70 },
    { time: "점심 식사 직후 (13:00-14:00)", percentage: 60 },
  ],
  llmSolution: "학생들이 '전문가 시스템'과 같은 추상적인 개념을 어려워하는 경향이 있습니다. 시각 자료나 실제 사례를 활용한 비유를 통해 개념을 설명하고, 학습 후반부에는 5분 정도의 짧은 휴식이나 스트레칭을 통해 집중력을 환기시키는 '뽀모도로 기법'을 도입하는 것을 추천합니다."
};

const mockStudentFeedback = {
    score: 82,
    summary: "전반적으로 훌륭한 집중력을 보여줬어요! 특히 '거래처리시스템' 파트에서는 시선과 자세가 매우 안정적이었습니다. 다만, 학습 후반부로 갈수록 약간의 피로감이 보였고, '전문가 시스템' 파트에서는 주변 소음에 잠시 집중이 흐트러지는 모습이 포착되었습니다.",
    positivePoints: ["안정적인 시선 처리", "높은 초기 몰입도"],
    improvementPoints: ["후반부 집중력 유지", "'전문가 시스템' 파트 복습"]
};


// --- 재사용 가능한 UI 컴포넌트 ---

const DashboardCard = ({ title, children, className }) => (
  <div className={`bg-white rounded-xl shadow-lg p-6 ${className}`}>
    <h3 className="text-xl font-bold text-gray-800 mb-4">{title}</h3>
    <div className="space-y-2">{children}</div>
  </div>
);

const ChatWindow = ({ messages, onSendMessage }) => {
    const [input, setInput] = useState('');

    const handleSend = () => {
        if (input.trim()) {
            onSendMessage(input);
            setInput('');
        }
    };

    return (
        <div className="w-full h-[500px] bg-gray-50 rounded-lg p-4 flex flex-col">
            <div className="flex-grow space-y-4 overflow-y-auto pr-2">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl shadow-sm ${msg.sender === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800'}`}>
                            <p className="text-sm" style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</p>
                        </div>
                    </div>
                ))}
            </div>
            <div className="mt-4 flex gap-2">
                <input 
                    type="text" 
                    placeholder="메시지를 입력하세요..." 
                    className="flex-grow p-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                />
                <button 
                    onClick={handleSend}
                    className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                >전송</button>
            </div>
        </div>
    );
};


// --- 페이지 컴포넌트 ---

const StudentView = () => {
  // 'camera_setup', 'choice', 'test', 'feedback_summary', 'feedback_chat'
  const [phase, setPhase] = useState('camera_setup');
  const [messages, setMessages] = useState([]);
  const videoRef = useRef(null);

  // 카메라 스트림 시작/중지 로직
  useEffect(() => {
    if (phase === 'camera_setup') {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch(err => {
          console.error("카메라 접근 오류:", err);
          // 사용자에게 카메라 권한이 필요함을 알리는 UI를 여기에 추가할 수 있습니다.
        });
    } else {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject;
        const tracks = stream.getTracks();
        tracks.forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
    }
  }, [phase]);
  
  // 채팅 메시지 초기화 로직
  const setupChat = (mode) => {
    if (mode === 'test') {
        setMessages([{ sender: 'llm', text: "오늘 학습 내용 중 집중도가 낮았던 '전문가 시스템' 파트에 대해 간단한 문제를 내볼게요. 준비됐나요?" }]);
        setPhase('test');
    } else if (mode === 'feedback_chat') {
        setMessages([
            { sender: 'llm', text: "오늘 학습 내용에 대해 더 궁금한 점이 있나요? '전문가 시스템' 파트가 어려웠다고 분석되었는데, 어떤 점이 가장 이해하기 힘들었나요?" }
        ]);
        setPhase('feedback_chat');
    }
  };
  
  // 사용자 메시지 전송 처리
  const handleSendMessage = (userMessage) => {
    const newMessages = [...messages, { sender: 'user', text: userMessage }];
    // TODO: 여기에 LLM 응답을 받아오는 백엔드 API 호출 로직 추가
    // 임시로 봇 응답을 추가합니다.
    const botResponse = { sender: 'llm', text: "흥미로운 질문이네요! 그 부분에 대해 더 자세히 설명해 드릴게요..." };
    setMessages([...newMessages, botResponse]);
  };

  // 현재 phase에 따라 다른 화면을 렌더링
  switch (phase) {
    case 'camera_setup':
      return (
        <div className="text-center p-8 bg-white rounded-xl shadow-lg w-full">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">학습 준비</h2>
          <p className="text-gray-600 mb-6">카메라가 켜지면 학습을 시작해주세요. 학습 중 여러분의 모습을 분석합니다.</p>
          <video ref={videoRef} autoPlay muted className="w-full bg-black aspect-video rounded-lg mb-6 transform -scale-x-100"></video>
          <button
            onClick={() => setPhase('choice')}
            className="bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-8 rounded-lg text-lg transition-transform transform hover:scale-105"
          >
            학습 종료
          </button>
        </div>
      );
    case 'choice':
      return (
        <div className="text-center p-8 bg-white rounded-xl shadow-lg animate-fade-in">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">학습 세션 완료!</h2>
          <p className="text-gray-600 mb-8">수고하셨습니다! 다음 단계를 선택해주세요.</p>
          <div className="flex justify-center gap-4">
            <button onClick={() => setupChat('test')} className="bg-green-500 hover:bg-green-600 text-white font-bold py-4 px-8 rounded-lg text-lg transition-transform transform hover:scale-105">
              📝 테스트 보기
            </button>
            <button onClick={() => setPhase('feedback_summary')} className="bg-purple-500 hover:bg-purple-600 text-white font-bold py-4 px-8 rounded-lg text-lg transition-transform transform hover:scale-105">
              📊 피드백 보기
            </button>
          </div>
        </div>
      );
    case 'feedback_summary':
        return (
            <div className="p-8 bg-white rounded-xl shadow-lg w-full animate-fade-in">
                <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">학습 피드백 요약</h2>
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                    <div className="md:col-span-1 flex flex-col items-center justify-center bg-blue-50 p-6 rounded-lg">
                        <p className="text-lg text-blue-800 font-semibold">종합 집중도 점수</p>
                        <p className="text-7xl font-bold text-blue-600">{mockStudentFeedback.score}</p>
                    </div>
                    <div className="md:col-span-2 bg-gray-50 p-6 rounded-lg">
                        <h4 className="font-bold text-gray-700 mb-2">종합 분석</h4>
                        <p className="text-gray-600 text-sm leading-relaxed">{mockStudentFeedback.summary}</p>
                    </div>
                </div>
                <div className="grid md:grid-cols-2 gap-6 mb-8">
                    <DashboardCard title="👍 잘했어요!" className="bg-green-50">
                        {mockStudentFeedback.positivePoints.map(point => <p key={point} className="text-green-800">✔ {point}</p>)}
                    </DashboardCard>
                    <DashboardCard title="💪 개선해봐요!" className="bg-orange-50">
                        {mockStudentFeedback.improvementPoints.map(point => <p key={point} className="text-orange-800">💡 {point}</p>)}
                    </DashboardCard>
                </div>
                <div className="text-center">
                    <button onClick={() => setupChat('feedback_chat')} className="bg-gray-700 hover:bg-gray-800 text-white font-bold py-3 px-8 rounded-lg text-lg transition-transform transform hover:scale-105">
                        💬 AI와 대화하며 더 알아보기
                    </button>
                </div>
            </div>
        );
    case 'test':
    case 'feedback_chat':
      return <ChatWindow messages={messages} onSendMessage={handleSendMessage} />;
    default:
      return null;
  }
};

const TeacherView = () => {
  const { lowEngagementTopics, lowEngagementTimes, llmSolution } = mockTeacherData;
  return (
    <div className="w-full max-w-4xl space-y-6">
      <h2 className="text-3xl font-bold text-gray-800 text-center">교사용 대시보드</h2>
      <div className="grid md:grid-cols-2 gap-6">
        <DashboardCard title="📊 집중도 저하 주요 토픽">
          {lowEngagementTopics.map(item => (
            <div key={item.topic}>
              <div className="flex justify-between text-sm font-medium text-gray-600">
                <span>{item.topic}</span>
                <span>{item.percentage}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div className="bg-orange-500 h-2.5 rounded-full" style={{ width: `${item.percentage}%` }}></div>
              </div>
            </div>
          ))}
        </DashboardCard>
        <DashboardCard title="⏰ 집중력 저하 시간대">
          {lowEngagementTimes.map(item => (
             <div key={item.time}>
              <div className="flex justify-between text-sm font-medium text-gray-600">
                <span>{item.time}</span>
                <span>{item.percentage}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div className="bg-indigo-500 h-2.5 rounded-full" style={{ width: `${item.percentage}%` }}></div>
              </div>
            </div>
          ))}
        </DashboardCard>
      </div>
      <DashboardCard title="💡 교육 솔루션 제안 (LLM 기반)">
        <p className="text-gray-700 leading-relaxed">{llmSolution}</p>
      </DashboardCard>
    </div>
  );
};


// --- 메인 앱 컴포넌트 ---
function App() {
  const [view, setView] = useState('student'); // 'student' or 'teacher'

  return (
    <div className="bg-gray-100 min-h-screen flex flex-col items-center justify-center font-sans p-4">
      <div className="mb-8 p-1 bg-gray-200 rounded-lg flex gap-1">
        <button 
          onClick={() => setView('student')} 
          className={`px-6 py-2 rounded-md font-semibold transition-colors ${view === 'student' ? 'bg-white shadow' : 'bg-transparent text-gray-600'}`}
        >
          학생 뷰
        </button>
        <button 
          onClick={() => setView('teacher')} 
          className={`px-6 py-2 rounded-md font-semibold transition-colors ${view === 'teacher' ? 'bg-white shadow' : 'bg-transparent text-gray-600'}`}
        >
          교사 뷰
        </button>
      </div>
      <div className="w-full max-w-4xl">
        {view === 'student' ? <StudentView /> : <TeacherView />}
      </div>
    </div>
  );
}

export default App;
