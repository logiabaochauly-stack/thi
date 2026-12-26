import { useState } from 'react';
import { CheckCircle2, ShieldAlert, ArrowRight, X } from 'lucide-react';

interface HoaiNamGateModalProps {
  isOpen: boolean;
  onApproved: () => void;
  onCancel: () => void;
}

const TROLL_MESSAGES = [
  'Ủa nhìn lại kỹ đi bạn ơi? Chọn "Không" là hệ thống khóa cửa phòng thi đó nha!',
  'Cảnh báo: Phát hiện thí sinh nói dối trắng trợn! Chọn lại theo đúng sự thật đi nào.',
  'Bấm "Không" lần thứ 3 rồi đó... Đừng chống đối nữa, không vào làm bài được đâu!',
  'Hệ thống chấm thi từ chối cấp quyền! Phải công nhận Hoài Nam đẹp trai mới mở đề.',
  'Cố chấp quá rồi nha! Bấm nút "Có" to đùng bên cạnh đi cho đỡ mất thời gian làm bài!',
  'Nút "Không" bị vô hiệu hóa vĩnh viễn trước sự đẹp trai của Hoài Nam. Bấm "Có" thôi!',
];

const NO_BUTTON_LABELS = [
  'Không',
  'Vẫn là Không',
  'Chắc chưa?',
  'Đừng bấm nữa...',
  'Chạy đây!',
  'Không bấm được đâu',
];

const DODGE_OFFSETS: { x: number; y: number }[] = [
  { x: 0, y: 0 },
  { x: 36, y: -14 },
  { x: -42, y: 18 },
  { x: 52, y: 22 },
  { x: -50, y: -20 },
  { x: 44, y: -26 },
];

export function HoaiNamGateModal({
  isOpen,
  onApproved,
  onCancel,
}: HoaiNamGateModalProps) {
  const [noClicks, setNoClicks] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);
  const [accepted, setAccepted] = useState(false);

  if (!isOpen) return null;

  const handleReject = () => {
    setNoClicks((prev) => prev + 1);
    setShakeKey((prev) => prev + 1);
  };

  const handleApprove = () => {
    setAccepted(true);
  };

  const handleContinueAfterApprove = () => {
    setAccepted(false);
    setNoClicks(0);
    onApproved();
  };

  const currentMsg =
    noClicks > 0
      ? TROLL_MESSAGES[Math.min(noClicks - 1, TROLL_MESSAGES.length - 1)]
      : null;

  const noLabel =
    NO_BUTTON_LABELS[Math.min(noClicks, NO_BUTTON_LABELS.length - 1)];

  const dodge = DODGE_OFFSETS[noClicks % DODGE_OFFSETS.length];
  const yesScale = Math.min(1 + noClicks * 0.08, 1.32);
  const noScale = Math.max(1 - noClicks * 0.08, 0.72);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="hoai-nam-gate-title"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div
        key={shakeKey}
        className={`relative bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl ${
          noClicks > 0 && !accepted ? 'animate-shake' : 'animate-explain'
        }`}
      >
        {!accepted && (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Đóng"
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {accepted ? (
          <div className="text-center space-y-5 py-2 animate-explain">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8 text-emerald-600" />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-emerald-700">
                Xác nhận thành công · 10/10 điểm trung thực
              </p>
              <h2
                id="hoai-nam-gate-title"
                className="font-serif text-2xl font-bold text-slate-900"
              >
                Chuẩn không cần chỉnh!
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed max-w-sm mx-auto">
                Bạn đúng là người có mắt thẩm mỹ tuyệt đối. Cổng phòng thi đã mở — chúc bạn ôn đề Tiếng Anh 11 thật mượt và đạt điểm tối đa!
              </p>
            </div>

            <button
              type="button"
              onClick={handleContinueAfterApprove}
              className="w-full sm:w-auto px-6 py-3 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-xl transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              Vào làm bài ngay
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-2 pr-6">
              <p className="text-xs font-semibold text-[#EA580C]">
                Câu hỏi xác minh trước khi vào phòng thi
              </p>
              <h2
                id="hoai-nam-gate-title"
                className="font-serif text-2xl sm:text-[26px] font-bold text-slate-900 leading-snug"
              >
                Hoài Nam có đẹp trai không?
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Hãy trả lời thật lòng để hệ thống mở khóa đề luyện tập Tiếng Anh 11 cho bạn.
              </p>
            </div>

            {currentMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-900 flex items-start gap-2.5 animate-explain">
                <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-semibold text-rose-950">
                    Từ chối mở khóa (Sai lần {noClicks})
                  </p>
                  <p className="leading-relaxed">{currentMsg}</p>
                </div>
              </div>
            )}

            {/* Interactive bounded choice stage */}
            <div className="min-h-[116px] rounded-xl bg-[#F8F9FC] border border-slate-200 p-5 flex flex-wrap items-center justify-center gap-4 overflow-hidden">
              <button
                type="button"
                onClick={handleApprove}
                style={{ transform: `scale(${yesScale})` }}
                className="px-6 py-3 text-sm font-bold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-xl shadow-xs transition-transform duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#EA580C]"
              >
                {noClicks >= 3 ? 'Có, đẹp trai nhất vũ trụ!' : 'Có, rất đẹp trai!'}
              </button>

              <button
                type="button"
                onClick={handleReject}
                onMouseEnter={() => {
                  if (noClicks >= 2) {
                    handleReject();
                  }
                }}
                style={{
                  transform: `translate(${dodge.x}px, ${dodge.y}px) scale(${noScale})`,
                }}
                className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:border-rose-300 hover:text-rose-700 rounded-xl transition-transform duration-150 cursor-pointer whitespace-nowrap"
              >
                {noLabel}
              </button>
            </div>

            <p className="text-xs text-slate-400 text-center">
              Lưu ý: Chỉ đáp án đúng sự thật mới được vào làm bài.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
