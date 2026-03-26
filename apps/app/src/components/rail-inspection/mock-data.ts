import { RailIssue, WorkAssignment } from "./types";

export const TRAINS = [
  { id: "SE1", name: "SE1 - Hà Nội → TP.HCM", coaches: 10 },
  { id: "SE3", name: "SE3 - Hà Nội → Đà Nẵng", coaches: 8 },
];

export const COACHES = [
  { id: "SE1-T1", trainId: "SE1", name: "Toa 1 - Hành lý", type: "cargo" },
  { id: "SE1-T2", trainId: "SE1", name: "Toa 2 - Hành khách", type: "passenger" },
  { id: "SE1-T3", trainId: "SE1", name: "Toa 3 - Hành khách VIP", type: "vip" },
  { id: "SE1-T4", trainId: "SE1", name: "Toa 4 - Nhà hàng", type: "dining" },
  { id: "SE1-T5", trainId: "SE1", name: "Toa 5 - Giường nằm", type: "sleeper" },
  { id: "SE3-T1", trainId: "SE3", name: "Toa 1 - Hành lý", type: "cargo" },
  { id: "SE3-T2", trainId: "SE3", name: "Toa 2 - Hành khách", type: "passenger" },
  { id: "SE3-T3", trainId: "SE3", name: "Toa 3 - Giường nằm", type: "sleeper" },
];

export const INITIAL_ISSUES: RailIssue[] = [
  // SE1 Train
  {
    id: "ISS-001",
    code: "WC-001",
    title: "Vòi nước phòng vệ sinh bị rò rỉ",
    description: "Vòi nước bồn rửa tay toa 2 bị rò rỉ, nước nhỏ liên tục gây ướt sàn",
    location: "Phòng vệ sinh toa 2 - cuối toa",
    severity: "high",
    status: "open",
    coachId: "SE1-T2",
    coachName: "Toa 2 - Hành khách",
    trainId: "SE1",
    reportedAt: "2026-03-26T08:30:00",
  },
  {
    id: "ISS-002",
    code: "WC-002",
    title: "Bồn cầu phòng vệ sinh kẹt nắp",
    description: "Nắp bồn cầu phòng vệ sinh bị gãy bản lề, không đóng được",
    location: "Phòng vệ sinh toa 2 - đầu toa",
    severity: "medium",
    status: "open",
    coachId: "SE1-T2",
    coachName: "Toa 2 - Hành khách",
    trainId: "SE1",
    reportedAt: "2026-03-26T09:00:00",
  },
  {
    id: "ISS-003",
    code: "EL-001",
    title: "Đèn chiếu sáng toa 3 chập chờn",
    description: "Hệ thống đèn LED cuối toa 3 bị chập điện, nhấp nháy liên tục gây khó chịu",
    location: "Cuối toa 3 - hàng ghế 18-20",
    severity: "high",
    status: "open",
    coachId: "SE1-T3",
    coachName: "Toa 3 - Hành khách VIP",
    trainId: "SE1",
    reportedAt: "2026-03-26T07:45:00",
  },
  {
    id: "ISS-004",
    code: "PA-001",
    title: "Sơn tróc tường toa 3",
    description: "Mảng sơn lớn bị tróc tại vách tường toa 3, mất thẩm mỹ và có thể gây trầy da",
    location: "Vách tường bên trái toa 3 - hàng 5-8",
    severity: "low",
    status: "open",
    coachId: "SE1-T3",
    coachName: "Toa 3 - Hành khách VIP",
    trainId: "SE1",
    reportedAt: "2026-03-26T10:00:00",
  },
  {
    id: "ISS-005",
    code: "WC-003",
    title: "Máy sấy tay phòng WC không hoạt động",
    description: "Máy sấy tay tại phòng vệ sinh toa 4 hoàn toàn không hoạt động",
    location: "Phòng vệ sinh toa 4",
    severity: "low",
    status: "open",
    coachId: "SE1-T4",
    coachName: "Toa 4 - Nhà hàng",
    trainId: "SE1",
    reportedAt: "2026-03-26T11:30:00",
  },
  {
    id: "ISS-006",
    code: "EL-002",
    title: "Ổ cắm điện toa 5 bị cháy",
    description: "2 ổ cắm điện tại giường số 12 và 13 bị cháy đầu cắm, tiềm ẩn nguy cơ chập điện",
    location: "Toa 5 - giường số 12, 13",
    severity: "high",
    status: "open",
    coachId: "SE1-T5",
    coachName: "Toa 5 - Giường nằm",
    trainId: "SE1",
    reportedAt: "2026-03-26T06:20:00",
  },
  {
    id: "ISS-007",
    code: "PA-002",
    title: "Ghế ngồi bị rách bọc da",
    description: "5 ghế ngồi tại hàng 10-12 bị rách bọc da, lộ bọt xốp bên trong",
    location: "Toa 2 - hàng ghế 10-12",
    severity: "medium",
    status: "open",
    coachId: "SE1-T2",
    coachName: "Toa 2 - Hành khách",
    trainId: "SE1",
    reportedAt: "2026-03-25T14:00:00",
  },
  // SE3 Train
  {
    id: "ISS-008",
    code: "WC-004",
    title: "Cửa phòng vệ sinh SE3 bị kẹt",
    description: "Cửa phòng vệ sinh toa 2 SE3 không khóa được từ bên trong",
    location: "Phòng vệ sinh toa 2 - SE3",
    severity: "high",
    status: "open",
    coachId: "SE3-T2",
    coachName: "Toa 2 - Hành khách",
    trainId: "SE3",
    reportedAt: "2026-03-26T08:00:00",
  },
  {
    id: "ISS-009",
    code: "DC-001",
    title: "Màn che cửa sổ bị hỏng",
    description: "Màn che cửa sổ toa 3 bị đứt dây kéo, không thể che nắng",
    location: "Toa 3 - SE3, cửa sổ hàng 4-7",
    severity: "low",
    status: "open",
    coachId: "SE3-T3",
    coachName: "Toa 3 - Giường nằm",
    trainId: "SE3",
    reportedAt: "2026-03-26T09:30:00",
  },
];

export const WC_ISSUES: RailIssue[] = INITIAL_ISSUES.filter(i => i.code.startsWith("WC"));

export const FORMATTED_REPORTS: Record<string, string> = {
  "ISS-001": `📋 BÁO CÁO LỖI #WC-001
━━━━━━━━━━━━━━━━━━━━━━━━
🔴 Mức độ: NGHIÊM TRỌNG (High)
📍 Vị trí: Phòng vệ sinh toa 2, cuối toa – Tàu SE1
🛑 Mô tả: Vòi nước bồn rửa tay bị rò rỉ, nước nhỏ liên tục
⚠️ Rủi ro: Sàn ướt trơn trượt → nguy cơ té ngã hành khách
🔧 Đề xuất: Thay thế vòi nước + gioăng cao su, thực hiện ngay trước chuyến.`,
  "ISS-002": `📋 BÁO CÁO LỖI #WC-002
━━━━━━━━━━━━━━━━━━━━━━━━
🟡 Mức độ: TRUNG BÌNH (Medium)
📍 Vị trí: Phòng vệ sinh toa 2, đầu toa – Tàu SE1
🛑 Mô tả: Nắp bồn cầu gãy bản lề, không đóng được
⚠️ Rủi ro: Mất vệ sinh, giảm trải nghiệm hành khách
🔧 Đề xuất: Thay nắp bồn cầu mới, hoàn thành trong 24h.`,
  "ISS-005": `📋 BÁO CÁO LỖI #WC-003
━━━━━━━━━━━━━━━━━━━━━━━━
🟢 Mức độ: NHẸ (Low)
📍 Vị trí: Phòng vệ sinh toa 4 – Tàu SE1
🛑 Mô tả: Máy sấy tay hoàn toàn không hoạt động
⚠️ Rủi ro: Bất tiện cho hành khách, mất vệ sinh
🔧 Đề xuất: Kiểm tra nguồn điện, thay thế máy sấy nếu cần.`,
  "ISS-008": `📋 BÁO CÁO LỖI #WC-004
━━━━━━━━━━━━━━━━━━━━━━━━
🔴 Mức độ: NGHIÊM TRỌNG (High)
📍 Vị trí: Phòng vệ sinh toa 2 – Tàu SE3
🛑 Mô tả: Cửa phòng vệ sinh không khóa được từ bên trong
⚠️ Rủi ro: Xâm phạm quyền riêng tư hành khách – BẮT BUỘC SỬA NGAY
🔧 Đề xuất: Thay ổ khóa mới, kiểm tra trước mỗi chuyến.`,
};

export const ASSIGNMENTS: WorkAssignment[] = [
  { issueId: "ISS-001", role: "electrician", workerName: "Nguyễn Văn A (Thơ điện)", estimatedHours: 2, notes: "Ưu tiên cao, sửa trước 6h sáng mai" },
  { issueId: "ISS-002", role: "decoration", workerName: "Lê Thị C (Trang trí/Nội thất)", estimatedHours: 1, notes: "Thay bản lề + nắp mới" },
  { issueId: "ISS-003", role: "electrician", workerName: "Nguyễn Văn A (Thơ điện)", estimatedHours: 3, notes: "Kiểm tra toàn bộ hệ thống đèn toa 3" },
  { issueId: "ISS-004", role: "painter", workerName: "Trần Văn B (Sơn)", estimatedHours: 4, notes: "Sơn lại vách tường, cần 2 lớp" },
  { issueId: "ISS-005", role: "electrician", workerName: "Nguyễn Văn A (Thơ điện)", estimatedHours: 1, notes: "Kiểm tra nguồn điện, thay máy sấy" },
  { issueId: "ISS-006", role: "electrician", workerName: "Nguyễn Văn A (Thơ điện)", estimatedHours: 2, notes: "KHẨN: ngừng ổ cắm ngay, thay mới" },
  { issueId: "ISS-007", role: "decoration", workerName: "Lê Thị C (Trang trí/Nội thất)", estimatedHours: 5, notes: "Bọc lại 5 ghế, đặt vật liệu sẵn" },
  { issueId: "ISS-008", role: "decoration", workerName: "Lê Thị C (Trang trí/Nội thất)", estimatedHours: 1, notes: "Thay ổ khóa cửa bathroom SE3" },
  { issueId: "ISS-009", role: "decoration", workerName: "Lê Thị C (Trang trí/Nội thất)", estimatedHours: 2, notes: "Thay dây kéo màn cửa sổ" },
];
