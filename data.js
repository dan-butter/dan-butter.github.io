// 공통 정보. id에 해당하는 문구는 ko.js와 en.js에 작성합니다.
const site = {
  portrait: "./images/profile.webp",
  contacts: { Email: "mailto:butter@skuniv.ac.kr", CV: "assets/cv/Danae_Kang_Academic_CV.pdf" },
  interests: ["Data Science", "Machine Learning", "Natural Language Processing", "Human–Computer Interaction", "Time Series Analysis"],
  // Home과 All news 공통 목록입니다. 같은 연월의 소식은 작성 순서대로 표시합니다.
  // date는 YYYY.MM 형식으로 입력하고, 필요한 경우 day에 일자를 기록합니다.
  news: [
    {
      id: "poster", date: "2026.11",
      ko: "2026 융복합지식학회 추계학술대회 포스터 발표",
      en: "Presented a poster at the 2026 SCVK Fall Conference"
    },
    {
      id: "mentoring17Completed", date: "2026.11",
      ko: "한국장학재단 사회리더 대학생 멘토링 17기 수료",
      en: "Completed the Korea Student Aid Foundation’s Korea Leader Mentoring Network (KorMent) as a mentee in the 17th cohort"
    },
    {
      id: "dcc", date: "2026.10",
      ko: "데이터+AI 크리에이터 캠프 대학부 참가 (팀장)",
      en: "Participated in the Data+AI Creator Camp (University Division) as Team Leader"
    },
    { id: "sqld", date: "2026.09", ko: "SQLD 자격 취득", en: "Earned SQLD certification" },
    {
      id: "logistics", date: "2026.06",
      ko: "물류데이터·AI 활용 및 분석 아이디어 공모전 참가",
      en: "Participated in the Logistics Data & AI Utilization and Analysis Idea Competition"
    },
    {
      id: "seoulScholarship", date: "2026.06", day: 2,
      ko: "서울미래인재재단 서울인재대학장학금 장학생 선발",
      en: "Selected for the Seoul Talent Scholarship for University Students by the Seoul Future Foundation"
    },
    {
      id: "mentoring17Selected", date: "2026.04",
      ko: "한국장학재단 사회리더 대학생 멘토링 17기 선발",
      en: "Selected for the 17th cohort of the Korea Student Aid Foundation’s Korea Leader Mentoring Network (KorMent)"
    },
    { id: "adsp", date: "2026.03", ko: "ADsP 자격 취득", en: "Earned ADsP certification" },
    {
      id: "lab", date: "2026.01",
      ko: "Data Research Lab (DRL) 학부연구생 활동 시작",
      en: "Joined Data Research Lab (DRL) as an Undergraduate Researcher"
    },
    {
      id: "mentoring16Completed", date: "2025.11",
      ko: "한국장학재단 사회리더 대학생 멘토링 16기 수료",
      en: "Completed the Korea Student Aid Foundation’s Korea Leader Mentoring Network (KorMent) as a mentee in the 16th cohort"
    },
    {
      id: "mentoring16Selected", date: "2025.03",
      ko: "한국장학재단 사회리더 대학생 멘토링 16기 선발",
      en: "Selected for the 16th cohort of the Korea Student Aid Foundation’s Korea Leader Mentoring Network (KorMent)"
    },
    {
      id: "enrollment", date: "2024.03",
      ko: "서경대학교 전자컴퓨터공학과 입학",
      en: "Enrolled at Seokyeong University to study Electronics & Computer Engineering"
    }
  ],
  // assets/publications에 PDF를 넣은 뒤 links에 파일명을 입력합니다. 빈 값은 비활성 상태입니다.
  publications: [
    {
      id: "pm25", authors: ["me", "lee", "kim"], presentation: "Poster Presentation",
      image: "그림1_겨울_24시간_결측복원.webp", links: { Paper: "pm25-2026-paper.pdf", Poster: "pm25-2026-poster.pdf" }
    },
    {
      id: "waste", authors: ["lee", "me", "kim"],
      image: "image01.webp", links: { Paper: "waste-2026-paper.pdf" }
    }
  ],
  experience: [
    { id: "lab", period: "Jan. 2026 – Present" },
    { id: "mentoring", period: "2025, 2026" }
  ],
  projects: [
    // assets/projects 폴더의 파일을 images 순서대로 왼쪽부터 표시합니다.
    {
      id: "dcc", year: "2026", role: "Team Leader", topic: "Speech & Language Processing",
      images: ["dcc-speech-errors.webp", "dcc-symptom-cooccurrence.webp"]
    },
    {
      id: "logistics", year: "2026", role: "Team Project", topic: "Data Analysis",
      images: ["logistics-overview.webp", "logistics-detail.webp"]
    },
    {
      id: "illustration", year: "2025–Present", role: "Personal Project", topic: "Digital Drawing",
      images: ["potato-finals.webp", "potato-todo.webp", "potato-poster.webp"],
      linkLabel: "Instagram", url: "https://www.instagram.com/potato.eng"
    }
  ],
  categories: ["Questions", "Readings", "Experiences", "Experiments", "Projects", "Creations"]
};
