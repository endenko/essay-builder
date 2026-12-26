// EssayBuilder — essay structure templates
export const ESSAY_TYPES = [
  {
    id: 'opinion',
    name: 'Opinion essay',
    emoji: '🗣️',
    desc: 'Văn bản nêu quan điểm và lập luận cá nhân',
    targetWords: 350,
    sections: [
      { id: 'hook', label: 'Intro (khởi đầu)', minWords: 30, tips: 'Mở bằng nhận xét gây hứng thú.' },
      { id: 'thesis', label: 'Thesis statement', minWords: 30, tips: 'Nêu rõ quan điểm bạn bảo vệ.' },
      { id: 'body1', label: 'Body 1', minWords: 60, tips: 'Lý do quan trọng nhất — nêu bằng chứng.' },
      { id: 'body2', label: 'Body 2', minWords: 60, tips: 'Lý do bổ sung — hỗ trợ quan điểm.' },
      { id: 'conclusion', label: 'Conclusion', minWords: 40, tips: 'Tóm tắt lập luận + khái quát.' },
    ],
  },
  {
    id: 'argument',
    name: 'Argument essay',
    emoji: '⚔️',
    desc: 'Tranh luận hai chiều với dẫn chứng',
    targetWords: 400,
    sections: [
      { id: 'hook', label: 'Intro', minWords: 30, tips: 'Bối cảnh + quan điểm sẽ tranh luận.' },
      { id: 'thesis', label: 'Thesis', minWords: 30, tips: 'Lý luận trung tâm.' },
      { id: 'body1', label: 'Support 1', minWords: 70, tips: 'Củng cố ý kiến chính.' },
      { id: 'body2', label: 'Counter-argument', minWords: 70, tips: 'Ý kiến ngược chiều + cách bác bỏ.' },
      { id: 'conclusion', label: 'Conclusion', minWords: 40, tips: 'Khẳng định lại lập luận.' },
    ],
  },
  {
    id: 'report',
    name: 'Report',
    emoji: '📊',
    desc: 'Báo cáo có mục đích và số liệu',
    targetWords: 300,
    sections: [
      { id: 'hook', label: 'Executive summary', minWords: 30, tips: 'Tóm tắt nhanh phát hiện.' },
      { id: 'thesis', label: 'Purpose & method', minWords: 30, tips: 'Mục đích + cách thức thu thập số liệu.' },
      { id: 'body1', label: 'Findings', minWords: 80, tips: 'Số liệu chính + ví dụ thực tế.' },
      { id: 'body2', label: 'Analysis', minWords: 70, tips: 'Phân tích nguyên nhân & hệ quả.' },
      { id: 'conclusion', label: 'Recommendations', minWords: 50, tips: 'Khuyến nghị hành động.' },
    ],
  },
  {
    id: 'summary',
    name: 'Summary',
    emoji: '📋',
    desc: 'Tóm tắt có cấu trúc',
    targetWords: 250,
    sections: [
      { id: 'hook', label: 'Introduction', minWords: 25, tips: 'Dẫn nhập đoạn nguồn.' },
      { id: 'thesis', label: 'Main ideas', minWords: 40, tips: 'Các ý chính của đoạn nguồn.' },
      { id: 'body1', label: 'Supporting points', minWords: 60, tips: 'Chi tiết + ví dụ minh họa.' },
      { id: 'body2', label: 'Important details', minWords: 50, tips: 'Các chi tiết cụ thể.' },
      { id: 'conclusion', label: 'Conclusion', minWords: 30, tips: 'Ký ức quan trọng nhất.' },
    ],
  },
];

export const SECTIONS_ORDER = ['hook', 'thesis', 'body1', 'body2', 'conclusion'];
